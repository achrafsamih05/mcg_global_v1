/**
 * Hand-authored Supabase types mirroring `supabase/schema.sql`.
 *
 * NOTE: Row/Insert/Update shapes are declared as `type` aliases (not
 * `interface`). postgrest-js constrains table types to `Record<string,
 * unknown>`, and object-literal `type` aliases satisfy that implicit index
 * signature whereas `interface` declarations do not. This is also what the
 * Supabase CLI emits. Keep them as `type`.
 *
 * Keep this in sync with the schema. Once your project is linked you can
 * regenerate it with:
 *   supabase gen types typescript --linked > utils/supabase/database.types.ts
 */

/** Recursive JSON type, matching the Supabase CLI output. */
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type UserRole =
  | "importer"
  | "supplier"
  | "driver"
  | "warehouse_owner"
  | "admin";

/**
 * Ordered lifecycle for a product request. The order of this union is
 * meaningful and mirrors the `tracking_status` enum in the database; the
 * TrackingStepper component relies on it.
 */
export type TrackingStatus =
  | "request_received"
  | "supplier_found"
  | "negotiation"
  | "production"
  | "shipping"
  | "arrived"
  | "delivered";

export type ProductCategory =
  | "Cars"
  | "Heavy Equipment"
  | "Industrial Machines"
  | "Clothing"
  | "Furniture"
  | "Electronics"
  | "General Products";

export type VehicleType = "Truck" | "Van" | "Car" | "Motorcycle";

export type ProfileRow = {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  avatar_url: string | null;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
};

export type ProfileInsert = {
  id: string;
  full_name: string;
  email: string;
  phone?: string | null;
  role?: UserRole;
  avatar_url?: string | null;
  is_verified?: boolean;
  created_at?: string;
  updated_at?: string;
};

export type ProfileUpdate = {
  id?: string;
  full_name?: string;
  email?: string;
  phone?: string | null;
  role?: UserRole;
  avatar_url?: string | null;
  is_verified?: boolean;
  created_at?: string;
  updated_at?: string;
};

export type ProductRequestRow = {
  id: string;
  importer_id: string;
  product_name: string;
  category: ProductCategory;
  quantity: string;
  budget: number | null;
  description: string | null;
  image_url: string | null;
  destination_city: string | null;
  status: TrackingStatus;
  created_at: string;
  updated_at: string;
};

export type ProductRequestInsert = {
  id?: string;
  importer_id: string;
  product_name: string;
  category: ProductCategory;
  quantity: string;
  budget?: number | null;
  description?: string | null;
  image_url?: string | null;
  destination_city?: string | null;
  status?: TrackingStatus;
  created_at?: string;
  updated_at?: string;
};

export type ProductRequestUpdate = {
  id?: string;
  importer_id?: string;
  product_name?: string;
  category?: ProductCategory;
  quantity?: string;
  budget?: number | null;
  description?: string | null;
  image_url?: string | null;
  destination_city?: string | null;
  status?: TrackingStatus;
  created_at?: string;
  updated_at?: string;
};

export type DriverRow = {
  id: string;
  vehicle_type: VehicleType;
  vehicle_plate: string | null;
  city: string | null;
  rating: number;
  is_available: boolean;
  created_at: string;
  updated_at: string;
};

export type DriverInsert = {
  id: string;
  vehicle_type?: VehicleType;
  vehicle_plate?: string | null;
  city?: string | null;
  rating?: number;
  is_available?: boolean;
  created_at?: string;
  updated_at?: string;
};

export type DriverUpdate = {
  id?: string;
  vehicle_type?: VehicleType;
  vehicle_plate?: string | null;
  city?: string | null;
  rating?: number;
  is_available?: boolean;
  created_at?: string;
  updated_at?: string;
};

export type WarehouseRow = {
  id: string;
  owner_id: string;
  name: string;
  city: string;
  total_space_sqm: number;
  price_per_sqm: number;
  image_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type WarehouseInsert = {
  id?: string;
  owner_id: string;
  name: string;
  city: string;
  total_space_sqm: number;
  price_per_sqm: number;
  image_url?: string | null;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
};

export type WarehouseUpdate = {
  id?: string;
  owner_id?: string;
  name?: string;
  city?: string;
  total_space_sqm?: number;
  price_per_sqm?: number;
  image_url?: string | null;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
};

export type SupplierRow = {
  id: string;
  company_name: string;
  category: ProductCategory;
  country: string | null;
  city: string | null;
  rating: number;
  years_experience: number;
  whatsapp_number: string | null;
  bio: string | null;
  logo_url: string | null;
  created_at: string;
  updated_at: string;
};

export type SupplierInsert = {
  id: string;
  company_name: string;
  category?: ProductCategory;
  country?: string | null;
  city?: string | null;
  rating?: number;
  years_experience?: number;
  whatsapp_number?: string | null;
  bio?: string | null;
  logo_url?: string | null;
  created_at?: string;
  updated_at?: string;
};

export type SupplierUpdate = {
  id?: string;
  company_name?: string;
  category?: ProductCategory;
  country?: string | null;
  city?: string | null;
  rating?: number;
  years_experience?: number;
  whatsapp_number?: string | null;
  bio?: string | null;
  logo_url?: string | null;
  created_at?: string;
  updated_at?: string;
};

/**
 * Supplier row joined with the public-readable subset of its profile.
 * Used by the supplier explorer grid and profile page.
 */
export type SupplierWithProfile = SupplierRow & {
  profile: Pick<ProfileRow, "full_name" | "avatar_url" | "is_verified"> | null;
};

/** Driver row joined with the public-readable subset of its profile. */
export type DriverWithProfile = DriverRow & {
  profile: Pick<ProfileRow, "full_name" | "is_verified"> | null;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow;
        Insert: ProfileInsert;
        Update: ProfileUpdate;
        Relationships: [
          {
            foreignKeyName: "profiles_id_fkey";
            columns: ["id"];
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      product_requests: {
        Row: ProductRequestRow;
        Insert: ProductRequestInsert;
        Update: ProductRequestUpdate;
        Relationships: [
          {
            foreignKeyName: "product_requests_importer_id_fkey";
            columns: ["importer_id"];
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      drivers: {
        Row: DriverRow;
        Insert: DriverInsert;
        Update: DriverUpdate;
        Relationships: [
          {
            foreignKeyName: "drivers_id_fkey";
            columns: ["id"];
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      warehouses: {
        Row: WarehouseRow;
        Insert: WarehouseInsert;
        Update: WarehouseUpdate;
        Relationships: [
          {
            foreignKeyName: "warehouses_owner_id_fkey";
            columns: ["owner_id"];
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      suppliers: {
        Row: SupplierRow;
        Insert: SupplierInsert;
        Update: SupplierUpdate;
        Relationships: [
          {
            foreignKeyName: "suppliers_id_fkey";
            columns: ["id"];
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_admin: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      admin_platform_stats: {
        Args: Record<string, never>;
        Returns: Json;
      };
    };
    Enums: {
      user_role: UserRole;
      tracking_status: TrackingStatus;
      product_category: ProductCategory;
      vehicle_type: VehicleType;
    };
    CompositeTypes: Record<string, never>;
  };
};
