import type { Metadata } from "next";

import { createClient } from "@/utils/supabase/server";
import { PublicHeader } from "@/app/_components/PublicHeader";
import { FilterBar, type FilterConfig } from "@/app/_components/FilterBar";
import { WarehouseCard } from "@/app/dashboard/warehouse_owner/WarehouseCard";
import type { WarehouseRow } from "@/utils/supabase/database.types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Warehouses — MCG Global",
  description: "Browse available storage facilities by city and price.",
};

const FILTERS: FilterConfig[] = [
  { kind: "text", name: "city", label: "City", placeholder: "e.g. Dubai" },
  {
    kind: "select",
    name: "sort",
    label: "Sort by price",
    options: ["Lowest first", "Highest first"],
  },
  {
    kind: "text",
    name: "max_price",
    label: "Max price / m² (USD)",
    placeholder: "e.g. 20",
  },
];

interface WarehousesPageProps {
  searchParams: Promise<{
    city?: string;
    sort?: string;
    max_price?: string;
  }>;
}

export default async function WarehousesPage({
  searchParams,
}: WarehousesPageProps) {
  const { city, sort, max_price } = await searchParams;
  const supabase = await createClient();

  let queryBuilder = supabase
    .from("warehouses")
    .select("*")
    .eq("is_active", true);

  if (city) {
    queryBuilder = queryBuilder.ilike("city", `%${city}%`);
  }

  const maxPrice = max_price ? Number.parseFloat(max_price) : NaN;
  if (Number.isFinite(maxPrice)) {
    queryBuilder = queryBuilder.lte("price_per_sqm", maxPrice);
  }

  const ascending = sort !== "Highest first";
  queryBuilder = queryBuilder.order("price_per_sqm", { ascending });

  const { data, error } = await queryBuilder
    .limit(60)
    .returns<WarehouseRow[]>();

  const warehouses = data ?? [];

  return (
    <div className="min-h-screen">
      <PublicHeader />
      <main className="mx-auto max-w-6xl px-6 py-10">
        <header className="mb-6">
          <h1 className="text-3xl font-bold tracking-tight text-white">
            Warehouse directory
          </h1>
          <p className="mt-2 text-sm text-slate-300">
            Find storage capacity near your destination. Filter by city and
            price per square meter.
          </p>
        </header>

        <FilterBar filters={FILTERS} />

        {error ? (
          <p
            role="alert"
            className="mt-8 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300"
          >
            Could not load warehouses: {error.message}
          </p>
        ) : warehouses.length === 0 ? (
          <p className="mt-10 rounded-2xl border border-dashed border-brand-navy-400 bg-brand-navy-600/30 p-10 text-center text-sm text-slate-400">
            No warehouses match your filters. Try a different city or raise the
            price ceiling.
          </p>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {warehouses.map((warehouse) => (
              <WarehouseCard key={warehouse.id} warehouse={warehouse} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
