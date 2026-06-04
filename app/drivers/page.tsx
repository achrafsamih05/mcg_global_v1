import type { Metadata } from "next";

import { createClient } from "@/utils/supabase/server";
import { PublicHeader } from "@/app/_components/PublicHeader";
import { FilterBar, type FilterConfig } from "@/app/_components/FilterBar";
import { VEHICLE_TYPES, isVehicleType } from "@/utils/vehicles";
import type { DriverWithProfile } from "@/utils/supabase/database.types";

import { DriverPublicCard } from "./DriverPublicCard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Drivers — MCG Global",
  description: "Browse available drivers by vehicle type and city.",
};

const FILTERS: FilterConfig[] = [
  {
    kind: "select",
    name: "vehicle",
    label: "Vehicle type",
    options: VEHICLE_TYPES,
  },
  { kind: "text", name: "city", label: "City", placeholder: "e.g. Dubai" },
  {
    kind: "select",
    name: "availability",
    label: "Availability",
    options: ["Available only"],
  },
];

interface DriversPageProps {
  searchParams: Promise<{
    vehicle?: string;
    city?: string;
    availability?: string;
  }>;
}

export default async function DriversPage({ searchParams }: DriversPageProps) {
  const { vehicle, city, availability } = await searchParams;
  const supabase = await createClient();

  let queryBuilder = supabase
    .from("drivers")
    .select(
      "*, profile:profiles!drivers_id_fkey ( full_name, is_verified )",
    )
    .order("rating", { ascending: false });

  if (vehicle && isVehicleType(vehicle)) {
    queryBuilder = queryBuilder.eq("vehicle_type", vehicle);
  }
  if (city) {
    queryBuilder = queryBuilder.ilike("city", `%${city}%`);
  }
  if (availability === "Available only") {
    queryBuilder = queryBuilder.eq("is_available", true);
  }

  const { data, error } = await queryBuilder
    .limit(60)
    .returns<DriverWithProfile[]>();

  const drivers = data ?? [];

  return (
    <div className="min-h-screen">
      <PublicHeader />
      <main className="mx-auto max-w-6xl px-6 py-10">
        <header className="mb-6">
          <h1 className="text-3xl font-bold tracking-tight text-white">
            Driver directory
          </h1>
          <p className="mt-2 text-sm text-slate-300">
            Find drivers for last-mile and regional delivery. Filter by vehicle
            type and city.
          </p>
        </header>

        <FilterBar filters={FILTERS} />

        {error ? (
          <p
            role="alert"
            className="mt-8 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300"
          >
            Could not load drivers: {error.message}
          </p>
        ) : drivers.length === 0 ? (
          <p className="mt-10 rounded-2xl border border-dashed border-brand-navy-400 bg-brand-navy-600/30 p-10 text-center text-sm text-slate-400">
            No drivers match your filters. Try a different vehicle type or city.
          </p>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {drivers.map((driver) => (
              <DriverPublicCard key={driver.id} driver={driver} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
