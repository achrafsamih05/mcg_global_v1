import type { Metadata } from "next";

import { createClient } from "@/utils/supabase/server";
import { PublicHeader } from "@/app/_components/PublicHeader";
import { FilterBar, type FilterConfig } from "@/app/_components/FilterBar";
import { PRODUCT_CATEGORIES, isProductCategory } from "@/utils/catalog";
import type { SupplierWithProfile } from "@/utils/supabase/database.types";

import { SupplierCard } from "./SupplierCard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Suppliers — MCG Global",
  description: "Browse verified suppliers across categories and regions.",
};

const FILTERS: FilterConfig[] = [
  {
    kind: "select",
    name: "category",
    label: "Category",
    options: PRODUCT_CATEGORIES,
  },
  { kind: "text", name: "country", label: "Country", placeholder: "e.g. China" },
  { kind: "text", name: "city", label: "City", placeholder: "e.g. Shenzhen" },
  { kind: "text", name: "q", label: "Search", placeholder: "Company name" },
];

interface SuppliersPageProps {
  searchParams: Promise<{
    category?: string;
    country?: string;
    city?: string;
    q?: string;
  }>;
}

export default async function SuppliersPage({
  searchParams,
}: SuppliersPageProps) {
  const { category, country, city, q } = await searchParams;
  const supabase = await createClient();

  let queryBuilder = supabase
    .from("suppliers")
    .select(
      "*, profile:profiles!suppliers_id_fkey ( full_name, avatar_url, is_verified )",
    )
    .order("rating", { ascending: false });

  if (category && isProductCategory(category)) {
    queryBuilder = queryBuilder.eq("category", category);
  }
  if (country) {
    queryBuilder = queryBuilder.ilike("country", `%${country}%`);
  }
  if (city) {
    queryBuilder = queryBuilder.ilike("city", `%${city}%`);
  }
  if (q) {
    queryBuilder = queryBuilder.ilike("company_name", `%${q}%`);
  }

  const { data, error } = await queryBuilder
    .limit(60)
    .returns<SupplierWithProfile[]>();

  const suppliers = data ?? [];

  return (
    <div className="min-h-screen">
      <PublicHeader />
      <main className="mx-auto max-w-6xl px-6 py-10">
        <header className="mb-6">
          <h1 className="text-3xl font-bold tracking-tight text-white">
            Supplier explorer
          </h1>
          <p className="mt-2 text-sm text-slate-300">
            Discover and connect with suppliers worldwide. Verified partners are
            badged for trust.
          </p>
        </header>

        <FilterBar filters={FILTERS} />

        {error ? (
          <p
            role="alert"
            className="mt-8 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300"
          >
            Could not load suppliers: {error.message}
          </p>
        ) : suppliers.length === 0 ? (
          <p className="mt-10 rounded-2xl border border-dashed border-brand-navy-400 bg-brand-navy-600/30 p-10 text-center text-sm text-slate-400">
            No suppliers match your filters. Try broadening your search.
          </p>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {suppliers.map((supplier) => (
              <SupplierCard key={supplier.id} supplier={supplier} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
