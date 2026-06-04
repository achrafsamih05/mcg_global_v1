-- =============================================================================
-- MCG Global — Supabase Schema (Authentication & Multi-Role Layer)
-- =============================================================================
-- This file is the source of truth for the backend auth infrastructure.
-- Run it in the Supabase SQL editor (or via `supabase db push`).
--
-- It establishes:
--   1. A `user_role` enum (importer | supplier | driver | warehouse_owner | admin)
--   2. A `public.profiles` table linked 1:1 to `auth.users`
--   3. A trigger that mirrors `raw_user_meta_data` from sign-up into `profiles`
--   4. Row Level Security so users can only read/update their own profile
-- =============================================================================

-- Required for gen_random_uuid() on older projects (no-op if already present).
create extension if not exists "pgcrypto";

-- =============================================================================
-- 0. ENUM TYPE REGISTRATION (must run first, independently)
-- =============================================================================
-- All custom enum types are created here, explicitly and outside any
-- conditional DO block, BEFORE any table references them. Creating a type and
-- using it as a column DEFAULT in the same DO/transaction can fail with
-- "invalid input value for enum ..." because the new type/labels may not yet
-- be visible to the planner. Declaring them up front, top-level, avoids that.
--
-- NOTE: `drop type ... cascade` makes this script clean-rerunnable. CASCADE
-- will drop any columns currently using these types, so on an existing
-- database with data, re-running this section is destructive. It is intended
-- to establish a clean schema on deploy.

drop type if exists public.user_role cascade;
create type public.user_role as enum (
  'importer',
  'supplier',
  'driver',
  'warehouse_owner',
  'admin'
);

drop type if exists public.tracking_status cascade;
create type public.tracking_status as enum (
  'request_received',
  'supplier_found',
  'negotiation',
  'production',
  'shipping',
  'arrived',
  'delivered'
);

drop type if exists public.product_category cascade;
create type public.product_category as enum (
  'Cars',
  'Heavy Equipment',
  'Industrial Machines',
  'Clothing',
  'Furniture',
  'Electronics',
  'General Products'
);

drop type if exists public.vehicle_type cascade;
create type public.vehicle_type as enum (
  'Truck',
  'Van',
  'Car',
  'Motorcycle'
);

-- -----------------------------------------------------------------------------
-- 2. Profiles table
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  full_name    text        not null,
  email        text        not null unique,
  phone        text,
  role         public.user_role not null default 'importer',
  avatar_url   text,
  is_verified  boolean     not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

comment on table public.profiles is
  'Public profile mirror of auth.users, populated on sign-up from raw_user_meta_data.';

-- Backfill for databases created before is_verified existed.
alter table public.profiles
  add column if not exists is_verified boolean not null default false;

-- Fast lookups by role (used by dashboards/admin filtering).
create index if not exists profiles_role_idx on public.profiles (role);

-- -----------------------------------------------------------------------------
-- 3. updated_at maintenance trigger
-- -----------------------------------------------------------------------------
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
  before update on public.profiles
  for each row
  execute function public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 4. Sign-up trigger: copy auth metadata -> public.profiles
-- -----------------------------------------------------------------------------
-- The client calls supabase.auth.signUp({ options: { data: { ... } } }).
-- Supabase stores that object in auth.users.raw_user_meta_data. This trigger
-- reads it and inserts a matching profile row. SECURITY DEFINER lets the
-- trigger write to public.profiles regardless of the caller's RLS context.
--
-- A safe fallback is applied for the role: if the provided value is not a
-- valid user_role, we default to 'importer' instead of failing the sign-up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  meta_role text;
  resolved_role public.user_role;
begin
  meta_role := nullif(new.raw_user_meta_data ->> 'role', '');

  begin
    resolved_role := coalesce(meta_role, 'importer')::public.user_role;
  exception
    when invalid_text_representation then
      resolved_role := 'importer';
  end;

  insert into public.profiles (id, full_name, email, phone, role)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'full_name', ''), split_part(new.email, '@', 1)),
    new.email,
    nullif(new.raw_user_meta_data ->> 'phone', ''),
    resolved_role
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- -----------------------------------------------------------------------------
-- 5. Row Level Security
-- -----------------------------------------------------------------------------
alter table public.profiles enable row level security;

-- Users can read their own profile.
drop policy if exists "Profiles are viewable by owner" on public.profiles;
create policy "Profiles are viewable by owner"
  on public.profiles
  for select
  using (auth.uid() = id);

-- Users can update their own profile, but NOT escalate their role.
-- Role changes are restricted to privileged/service contexts.
drop policy if exists "Profiles are updatable by owner" on public.profiles;
create policy "Profiles are updatable by owner"
  on public.profiles
  for update
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = (select p.role from public.profiles p where p.id = auth.uid())
  );

-- Inserts happen via the SECURITY DEFINER trigger only; no direct client insert.
drop policy if exists "No direct profile inserts" on public.profiles;
create policy "No direct profile inserts"
  on public.profiles
  for insert
  with check (false);

-- =============================================================================
-- IMPORTER / BUYER SUB-SYSTEM (Step 2)
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 6. Tracking status & product category enums
-- -----------------------------------------------------------------------------
-- Both `tracking_status` and `product_category` are registered up front in
-- section 0 (ENUM TYPE REGISTRATION). They are referenced by the tables below.

-- -----------------------------------------------------------------------------
-- 8. Product requests table
-- -----------------------------------------------------------------------------
create table if not exists public.product_requests (
  id           uuid primary key default gen_random_uuid(),
  importer_id  uuid not null references public.profiles (id) on delete cascade,
  product_name text not null,
  category     public.product_category not null,
  quantity     text not null,
  budget       numeric(14, 2),
  description  text,
  image_url    text,
  destination_city text,
  status       public.tracking_status not null default 'request_received',
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

comment on table public.product_requests is
  'Sourcing requests created by importers; tracked through the fulfillment lifecycle.';

-- Backfill column for databases created before destination_city existed.
alter table public.product_requests
  add column if not exists destination_city text;

create index if not exists product_requests_importer_idx
  on public.product_requests (importer_id);
create index if not exists product_requests_status_idx
  on public.product_requests (status);
create index if not exists product_requests_created_idx
  on public.product_requests (created_at desc);
create index if not exists product_requests_city_idx
  on public.product_requests (lower(destination_city));

-- Keep updated_at fresh (reuses the shared trigger function from section 3).
drop trigger if exists set_product_requests_updated_at on public.product_requests;
create trigger set_product_requests_updated_at
  before update on public.product_requests
  for each row
  execute function public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 9. Row Level Security for product_requests
-- -----------------------------------------------------------------------------
alter table public.product_requests enable row level security;

-- Importers can read their own requests.
drop policy if exists "Requests are viewable by owner" on public.product_requests;
create policy "Requests are viewable by owner"
  on public.product_requests
  for select
  using (auth.uid() = importer_id);

-- Importers can create requests for themselves only.
drop policy if exists "Requests are insertable by owner" on public.product_requests;
create policy "Requests are insertable by owner"
  on public.product_requests
  for insert
  with check (auth.uid() = importer_id);

-- Importers can update their own requests (e.g. edit description) but the
-- status column is intended to be advanced by privileged/service contexts.
drop policy if exists "Requests are updatable by owner" on public.product_requests;
create policy "Requests are updatable by owner"
  on public.product_requests
  for update
  using (auth.uid() = importer_id)
  with check (auth.uid() = importer_id);

-- Importers can delete their own requests.
drop policy if exists "Requests are deletable by owner" on public.product_requests;
create policy "Requests are deletable by owner"
  on public.product_requests
  for delete
  using (auth.uid() = importer_id);

-- -----------------------------------------------------------------------------
-- 10. Storage bucket: product-images
-- -----------------------------------------------------------------------------
-- Public-read bucket for product reference photos. Files are namespaced by the
-- uploader's user id (path: `<auth.uid()>/<filename>`) so write policies can
-- scope ownership to the first path segment.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  5242880, -- 5 MB
  array['image/png', 'image/jpeg', 'image/webp', 'image/gif']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Anyone can read (bucket is public; this makes the intent explicit).
drop policy if exists "Product images are publicly readable" on storage.objects;
create policy "Product images are publicly readable"
  on storage.objects
  for select
  using (bucket_id = 'product-images');

-- Authenticated users may upload only within their own `<uid>/` folder.
drop policy if exists "Users can upload their own product images" on storage.objects;
create policy "Users can upload their own product images"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'product-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Authenticated users may overwrite/delete only their own product images.
drop policy if exists "Users can update their own product images" on storage.objects;
create policy "Users can update their own product images"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'product-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can delete their own product images" on storage.objects;
create policy "Users can delete their own product images"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'product-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- =============================================================================
-- LOGISTICS SUB-SYSTEM (Step 3): Drivers & Warehouses
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 11. Vehicle type enumeration
-- -----------------------------------------------------------------------------
-- `vehicle_type` is registered up front in section 0 (ENUM TYPE REGISTRATION).

-- -----------------------------------------------------------------------------
-- 12. Drivers table (1:1 extension of a 'driver' profile)
-- -----------------------------------------------------------------------------
create table if not exists public.drivers (
  id            uuid primary key references public.profiles (id) on delete cascade,
  vehicle_type  public.vehicle_type not null default 'Car',
  vehicle_plate text,
  city          text,
  rating        numeric(2, 1) not null default 5.0
                  check (rating >= 0 and rating <= 5),
  is_available  boolean not null default false,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

comment on table public.drivers is
  'Driver-specific profile extension: vehicle, service city, rating, availability.';

create index if not exists drivers_city_idx on public.drivers (lower(city));
create index if not exists drivers_available_idx on public.drivers (is_available);

drop trigger if exists set_drivers_updated_at on public.drivers;
create trigger set_drivers_updated_at
  before update on public.drivers
  for each row
  execute function public.handle_updated_at();

-- RLS: a driver row is owned by the matching profile id.
alter table public.drivers enable row level security;

drop policy if exists "Drivers can view their own record" on public.drivers;
create policy "Drivers can view their own record"
  on public.drivers
  for select
  using (auth.uid() = id);

drop policy if exists "Drivers can insert their own record" on public.drivers;
create policy "Drivers can insert their own record"
  on public.drivers
  for insert
  with check (auth.uid() = id);

drop policy if exists "Drivers can update their own record" on public.drivers;
create policy "Drivers can update their own record"
  on public.drivers
  for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- -----------------------------------------------------------------------------
-- 13. Delivery feed access: drivers may read shipping-phase requests in
--     their own city. This is an additive SELECT policy on product_requests
--     (RLS policies are OR-combined), so importers keep full access to their
--     own rows while drivers gain read access to matching available loads.
-- -----------------------------------------------------------------------------
drop policy if exists "Drivers can view shipping requests in their city"
  on public.product_requests;
create policy "Drivers can view shipping requests in their city"
  on public.product_requests
  for select
  using (
    status = 'shipping'
    and exists (
      select 1
      from public.drivers d
      where d.id = auth.uid()
        and d.city is not null
        and lower(d.city) = lower(product_requests.destination_city)
    )
  );

-- -----------------------------------------------------------------------------
-- 14. Warehouses table
-- -----------------------------------------------------------------------------
create table if not exists public.warehouses (
  id            uuid primary key default gen_random_uuid(),
  owner_id      uuid not null references public.profiles (id) on delete cascade,
  name          text not null,
  city          text not null,
  total_space_sqm numeric(12, 2) not null check (total_space_sqm > 0),
  price_per_sqm numeric(12, 2) not null check (price_per_sqm >= 0),
  image_url     text,
  is_active     boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

comment on table public.warehouses is
  'Storage facilities listed by warehouse owners.';

create index if not exists warehouses_owner_idx on public.warehouses (owner_id);
create index if not exists warehouses_city_idx on public.warehouses (lower(city));

drop trigger if exists set_warehouses_updated_at on public.warehouses;
create trigger set_warehouses_updated_at
  before update on public.warehouses
  for each row
  execute function public.handle_updated_at();

alter table public.warehouses enable row level security;

-- Owners manage their own warehouses.
drop policy if exists "Warehouses are viewable by owner" on public.warehouses;
create policy "Warehouses are viewable by owner"
  on public.warehouses
  for select
  using (auth.uid() = owner_id);

drop policy if exists "Warehouses are insertable by owner" on public.warehouses;
create policy "Warehouses are insertable by owner"
  on public.warehouses
  for insert
  with check (auth.uid() = owner_id);

drop policy if exists "Warehouses are updatable by owner" on public.warehouses;
create policy "Warehouses are updatable by owner"
  on public.warehouses
  for update
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

drop policy if exists "Warehouses are deletable by owner" on public.warehouses;
create policy "Warehouses are deletable by owner"
  on public.warehouses
  for delete
  using (auth.uid() = owner_id);

-- -----------------------------------------------------------------------------
-- 15. Storage bucket: warehouse-images
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'warehouse-images',
  'warehouse-images',
  true,
  5242880, -- 5 MB
  array['image/png', 'image/jpeg', 'image/webp', 'image/gif']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Warehouse images are publicly readable" on storage.objects;
create policy "Warehouse images are publicly readable"
  on storage.objects
  for select
  using (bucket_id = 'warehouse-images');

drop policy if exists "Owners can upload their own warehouse images" on storage.objects;
create policy "Owners can upload their own warehouse images"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'warehouse-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Owners can update their own warehouse images" on storage.objects;
create policy "Owners can update their own warehouse images"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'warehouse-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Owners can delete their own warehouse images" on storage.objects;
create policy "Owners can delete their own warehouse images"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'warehouse-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- -----------------------------------------------------------------------------
-- 16. Auto-provision a drivers row when a 'driver' profile is created
-- -----------------------------------------------------------------------------
-- Mirrors the auth->profiles pattern: when a profile with role 'driver' is
-- inserted, create its drivers extension row so the dashboard always has data.
create or replace function public.handle_new_driver_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role = 'driver' then
    insert into public.drivers (id)
    values (new.id)
    on conflict (id) do nothing;
  end if;
  return new;
end;
$$;

drop trigger if exists on_profile_created_create_driver on public.profiles;
create trigger on_profile_created_create_driver
  after insert on public.profiles
  for each row
  execute function public.handle_new_driver_profile();

-- =============================================================================
-- MARKETPLACE SUB-SYSTEM (Step 4): Suppliers, Discovery & Verification
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 17. Suppliers table (1:1 extension of a 'supplier' profile)
-- -----------------------------------------------------------------------------
create table if not exists public.suppliers (
  id              uuid primary key references public.profiles (id) on delete cascade,
  company_name    text not null,
  category        public.product_category not null default 'General Products',
  country         text,
  city            text,
  rating          numeric(2, 1) not null default 5.0
                    check (rating >= 0 and rating <= 5),
  years_experience integer not null default 0 check (years_experience >= 0),
  whatsapp_number text,
  bio             text,
  logo_url        text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

comment on table public.suppliers is
  'Supplier-specific profile extension: company, category, location, rating, contact.';

create index if not exists suppliers_category_idx on public.suppliers (category);
create index if not exists suppliers_city_idx on public.suppliers (lower(city));
create index if not exists suppliers_country_idx on public.suppliers (lower(country));

drop trigger if exists set_suppliers_updated_at on public.suppliers;
create trigger set_suppliers_updated_at
  before update on public.suppliers
  for each row
  execute function public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 18. Public-read RLS for the marketplace
-- -----------------------------------------------------------------------------
-- The marketplace (supplier explorer, warehouse/driver directories) is browsed
-- by importers and anonymous visitors. The following SELECT policies expose the
-- discovery surface publicly while all WRITE policies remain owner-scoped.
--
-- NOTE (privacy): exposing these tables publicly is an explicit product
-- decision. The profiles policy below restricts public reads to supplier and
-- driver rows only (importers/admins stay private), and the app never selects
-- the `email`/`phone` columns into public views.

alter table public.suppliers enable row level security;

-- Suppliers are publicly browsable.
drop policy if exists "Suppliers are publicly viewable" on public.suppliers;
create policy "Suppliers are publicly viewable"
  on public.suppliers
  for select
  using (true);

-- Owner-scoped writes for suppliers.
drop policy if exists "Suppliers can insert their own record" on public.suppliers;
create policy "Suppliers can insert their own record"
  on public.suppliers
  for insert
  with check (auth.uid() = id);

drop policy if exists "Suppliers can update their own record" on public.suppliers;
create policy "Suppliers can update their own record"
  on public.suppliers
  for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Public read of supplier & driver PROFILES (for company/person name, avatar,
-- and the verified badge). Importer/admin profiles remain private. This is an
-- additive policy (OR-combined with the owner policy from section 5).
drop policy if exists "Supplier and driver profiles are public"
  on public.profiles;
create policy "Supplier and driver profiles are public"
  on public.profiles
  for select
  using (role in ('supplier', 'driver', 'warehouse_owner'));

-- Public read of drivers (for the driver discovery grid).
drop policy if exists "Drivers are publicly viewable" on public.drivers;
create policy "Drivers are publicly viewable"
  on public.drivers
  for select
  using (true);

-- Public read of active warehouses (for the warehouse discovery grid). The
-- owner policy from section 14 still grants owners access to inactive rows.
drop policy if exists "Active warehouses are publicly viewable" on public.warehouses;
create policy "Active warehouses are publicly viewable"
  on public.warehouses
  for select
  using (is_active = true);

-- -----------------------------------------------------------------------------
-- 19. Auto-provision a suppliers row when a 'supplier' profile is created
-- -----------------------------------------------------------------------------
create or replace function public.handle_new_supplier_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role = 'supplier' then
    insert into public.suppliers (id, company_name)
    values (new.id, new.full_name)
    on conflict (id) do nothing;
  end if;
  return new;
end;
$$;

drop trigger if exists on_profile_created_create_supplier on public.profiles;
create trigger on_profile_created_create_supplier
  after insert on public.profiles
  for each row
  execute function public.handle_new_supplier_profile();

-- =============================================================================
-- ADMIN MASTER CONTROL PANEL (Step 5)
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 20. is_admin(): authoritative admin check
-- -----------------------------------------------------------------------------
-- SECURITY DEFINER + a fixed search_path means this runs with the function
-- owner's privileges and therefore bypasses RLS when it reads `profiles`. That
-- is essential: it prevents infinite recursion when the function is referenced
-- from inside a `profiles` RLS policy (a normal query would re-trigger the
-- policy). `stable` allows the planner to cache it within a statement.
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

comment on function public.is_admin() is
  'True when the current authenticated user has the admin role. Used by admin RLS policies and RPCs.';

-- -----------------------------------------------------------------------------
-- 21. Admin-bypass RLS policies (additive; OR-combined with owner policies)
-- -----------------------------------------------------------------------------

-- Admins may read every profile (verification manager needs unverified rows of
-- all roles, including importers which are otherwise private).
drop policy if exists "Admins can view all profiles" on public.profiles;
create policy "Admins can view all profiles"
  on public.profiles
  for select
  using (public.is_admin());

-- Admins may update any profile (e.g. flip is_verified). The owner update
-- policy from section 5 still applies to non-admins.
drop policy if exists "Admins can update all profiles" on public.profiles;
create policy "Admins can update all profiles"
  on public.profiles
  for update
  using (public.is_admin())
  with check (public.is_admin());

-- Admins may read every product request (master order pipeline).
drop policy if exists "Admins can view all requests" on public.product_requests;
create policy "Admins can view all requests"
  on public.product_requests
  for select
  using (public.is_admin());

-- Admins may update any product request (advance tracking_status).
drop policy if exists "Admins can update all requests" on public.product_requests;
create policy "Admins can update all requests"
  on public.product_requests
  for update
  using (public.is_admin())
  with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- 22. admin_platform_stats(): single-round-trip analytics aggregation
-- -----------------------------------------------------------------------------
-- Returns the four headline metrics in one call. Guards access internally so
-- the function cannot leak counts to non-admin callers even if EXECUTE is
-- broadly granted.
create or replace function public.admin_platform_stats()
returns json
language plpgsql
security definer
set search_path = public
stable
as $$
declare
  result json;
begin
  if not public.is_admin() then
    raise exception 'Access denied: admin privileges required'
      using errcode = '42501';
  end if;

  select json_build_object(
    'active_orders',
      (select count(*) from public.product_requests where status <> 'delivered'),
    'pending_verifications',
      (select count(*) from public.profiles where is_verified = false),
    'total_drivers',
      (select count(*) from public.drivers),
    'active_warehouses',
      (select count(*) from public.warehouses where is_active = true)
  ) into result;

  return result;
end;
$$;

comment on function public.admin_platform_stats() is
  'Admin-only aggregation of headline platform metrics. Raises if caller is not an admin.';

-- =============================================================================
-- End of schema
-- =============================================================================
