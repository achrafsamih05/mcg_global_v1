"use server";

import { createClient } from "@/utils/supabase/server";
import { isSearchType, type SearchType } from "@/utils/marketplace";
import type {
  ProductRequestRow,
  WarehouseRow,
  SupplierWithProfile,
  DriverWithProfile,
} from "@/utils/supabase/database.types";

/** A normalized, UI-friendly search hit shared across all entity types. */
export interface SearchResultItem {
  id: string;
  type: SearchType;
  title: string;
  subtitle: string;
  href: string;
  imageUrl: string | null;
  isVerified: boolean;
}

export interface SearchEcosystemResult {
  type: SearchType;
  query: string;
  items: SearchResultItem[];
  error: string | null;
}

const MAX_RESULTS = 24;

/** Escapes PostgREST `ilike` wildcards in user input. */
function sanitize(query: string): string {
  return query.trim().replace(/[%_]/g, "");
}

/**
 * Server Action: full-text-ish search across the marketplace.
 *
 * Queries the table matching `type` using case-insensitive `ilike` operators
 * and returns a normalized result set. Public read RLS policies make this
 * usable by anonymous visitors and importers alike.
 */
export async function searchEcosystem(
  query: string,
  type: SearchType,
): Promise<SearchEcosystemResult> {
  const safeType: SearchType = isSearchType(type) ? type : "products";
  const term = sanitize(query);

  // An empty query returns an empty set rather than the whole table.
  if (term.length === 0) {
    return { type: safeType, query: "", items: [], error: null };
  }

  const supabase = await createClient();
  const pattern = `%${term}%`;

  try {
    switch (safeType) {
      case "products": {
        const { data, error } = await supabase
          .from("product_requests")
          .select("id, product_name, category, image_url, destination_city")
          .or(`product_name.ilike.${pattern},description.ilike.${pattern}`)
          .limit(MAX_RESULTS)
          .returns<
            Pick<
              ProductRequestRow,
              "id" | "product_name" | "category" | "image_url" | "destination_city"
            >[]
          >();

        if (error) throw error;

        return {
          type: safeType,
          query: term,
          error: null,
          items: (data ?? []).map((row) => ({
            id: row.id,
            type: safeType,
            title: row.product_name,
            subtitle: row.destination_city
              ? `${row.category} · ${row.destination_city}`
              : row.category,
            href: "/dashboard/importer",
            imageUrl: row.image_url,
            isVerified: false,
          })),
        };
      }

      case "suppliers": {
        const { data, error } = await supabase
          .from("suppliers")
          .select(
            "*, profile:profiles!suppliers_id_fkey ( full_name, is_verified )",
          )
          .or(
            `company_name.ilike.${pattern},city.ilike.${pattern},country.ilike.${pattern}`,
          )
          .limit(MAX_RESULTS)
          .returns<SupplierWithProfile[]>();

        if (error) throw error;

        return {
          type: safeType,
          query: term,
          error: null,
          items: (data ?? []).map((row) => ({
            id: row.id,
            type: safeType,
            title: row.company_name,
            subtitle: [row.category, row.city, row.country]
              .filter(Boolean)
              .join(" · "),
            href: `/suppliers/${row.id}`,
            imageUrl: row.logo_url,
            isVerified: row.profile?.is_verified ?? false,
          })),
        };
      }

      case "warehouses": {
        const { data, error } = await supabase
          .from("warehouses")
          .select("*")
          .eq("is_active", true)
          .or(`name.ilike.${pattern},city.ilike.${pattern}`)
          .limit(MAX_RESULTS)
          .returns<WarehouseRow[]>();

        if (error) throw error;

        return {
          type: safeType,
          query: term,
          error: null,
          items: (data ?? []).map((row) => ({
            id: row.id,
            type: safeType,
            title: row.name,
            subtitle: `${row.city} · ${row.total_space_sqm} m²`,
            href: "/warehouses",
            imageUrl: row.image_url,
            isVerified: false,
          })),
        };
      }

      case "drivers": {
        const { data, error } = await supabase
          .from("drivers")
          .select(
            "*, profile:profiles!drivers_id_fkey ( full_name, is_verified )",
          )
          .or(`city.ilike.${pattern},vehicle_plate.ilike.${pattern}`)
          .limit(MAX_RESULTS)
          .returns<DriverWithProfile[]>();

        if (error) throw error;

        return {
          type: safeType,
          query: term,
          error: null,
          items: (data ?? []).map((row) => ({
            id: row.id,
            type: safeType,
            title: row.profile?.full_name ?? "Driver",
            subtitle: [row.vehicle_type, row.city].filter(Boolean).join(" · "),
            href: "/drivers",
            imageUrl: null,
            isVerified: row.profile?.is_verified ?? false,
          })),
        };
      }

      default:
        return { type: safeType, query: term, items: [], error: null };
    }
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Search failed. Please try again.";
    return { type: safeType, query: term, items: [], error: message };
  }
}
