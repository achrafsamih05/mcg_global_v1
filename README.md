# MCG Global

Global logistics & trading platform built on Next.js (App Router) + Supabase.

This stage delivers the **backend infrastructure and authentication layer**:
Supabase SSR clients, multi-role sign-up/login, token-refreshing middleware,
and role-based access control (RBAC) for the dashboard workspaces.

## Stack

- Next.js 15 (App Router, Server Actions)
- React 19
- TypeScript (strict)
- Tailwind CSS v4
- Supabase (`@supabase/ssr`, `@supabase/supabase-js`)

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a Supabase project, then copy env vars:

   ```bash
   cp .env.local.example .env.local
   ```

   Fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   (Project Settings → API).

3. Apply the database schema. Open the Supabase SQL editor and run the
   contents of [`supabase/schema.sql`](./supabase/schema.sql). This creates:

   - the `user_role` enum,
   - the `public.profiles` table,
   - the `handle_new_user` trigger that copies sign-up metadata
     (`raw_user_meta_data`) into `profiles`,
   - Row Level Security policies.

4. (Optional) For instant login after sign-up during development, disable
   "Confirm email" under Authentication → Providers → Email in Supabase.

5. Run the dev server:

   ```bash
   npm run dev
   ```

## How auth flows

- **Sign-up** (`/signup`): collects full name, email, password, phone, and
  role. The role/name/phone are passed in `supabase.auth.signUp({ options: {
  data } })`, which Supabase stores as `raw_user_meta_data`. The
  `handle_new_user` DB trigger reads it and inserts the `profiles` row.
- **Login** (`/login`): authenticates, then queries the profile role
  server-side and redirects to `/dashboard/<role>`.
- **Middleware** (`middleware.ts`): refreshes the session on every request,
  redirects unauthenticated users away from `/dashboard/*`, and enforces RBAC
  so a user can only enter their own role's workspace.

## Roles

`importer`, `supplier`, `driver`, `warehouse_owner` are self-selectable at
sign-up. `admin` is privileged and granted out-of-band (e.g. via the Supabase
dashboard or a service-role script) — never through the public form.

To promote a user to admin, run in the SQL editor:

```sql
update public.profiles set role = 'admin' where email = 'you@example.com';
```

## Project structure

```
app/
  _components/        Shared UI (AuthShell, SubmitButton)
  auth/actions.ts     Logout server action
  dashboard/          Role workspaces + RBAC-guarded layout
  login/              Login page, form, server action
  signup/             Signup page, form, server action
utils/
  roles.ts            Role <-> route mapping + type guards
  supabase/           Browser/server/middleware clients + DB types
middleware.ts         Session refresh + auth guard + RBAC
supabase/schema.sql   Source-of-truth database schema
```
