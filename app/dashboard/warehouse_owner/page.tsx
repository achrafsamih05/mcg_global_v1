import { redirect } from "next/navigation";

import { createClient } from "@/utils/supabase/server";
import type { WarehouseRow } from "@/utils/supabase/database.types";

import { AddWarehouseForm } from "./AddWarehouseForm";
import { WarehouseCard } from "./WarehouseCard";

export const dynamic = "force-dynamic";

export default async function WarehouseOwnerDashboard() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: warehouses, error } = await supabase
    .from("warehouses")
    .select("*")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false })
    .returns<WarehouseRow[]>();

  const list = warehouses ?? [];

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Your warehouses
          </h1>
          <p className="mt-2 text-sm text-slate-300">
            List and manage the storage facilities you offer on MCG Global.
          </p>
        </div>
        <AddWarehouseForm />
      </header>

      {error ? (
        <p
          role="alert"
          className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300"
        >
          Could not load your warehouses: {error.message}
        </p>
      ) : list.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((warehouse) => (
            <WarehouseCard key={warehouse.id} warehouse={warehouse} />
          ))}
        </div>
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-2xl border border-dashed border-brand-navy-400 bg-brand-navy-600/30 p-10 text-center">
      <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-full bg-brand-orange/15 text-2xl text-brand-orange">
        +
      </div>
      <h2 className="text-lg font-semibold text-white">No warehouses yet</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">
        Add your first storage facility to start receiving booking requests from
        importers and suppliers.
      </p>
    </div>
  );
}
