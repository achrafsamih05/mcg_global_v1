import type { WarehouseRow } from "@/utils/supabase/database.types";

const CURRENCY_FMT = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

const NUMBER_FMT = new Intl.NumberFormat("en-US");

export function WarehouseCard({ warehouse }: { warehouse: WarehouseRow }) {
  return (
    <article className="overflow-hidden rounded-2xl border border-brand-navy-400 bg-brand-navy-600/50">
      <div className="relative h-40 w-full bg-brand-navy">
        {warehouse.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={warehouse.image_url}
            alt={warehouse.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="grid h-full w-full place-items-center text-sm text-slate-500">
            No image
          </div>
        )}
        <span
          className={[
            "absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-semibold",
            warehouse.is_active
              ? "bg-emerald-500/20 text-emerald-300"
              : "bg-slate-500/20 text-slate-300",
          ].join(" ")}
        >
          {warehouse.is_active ? "Active" : "Inactive"}
        </span>
      </div>

      <div className="p-5">
        <h3 className="text-lg font-semibold text-white">{warehouse.name}</h3>
        <p className="mt-0.5 text-sm text-slate-400">{warehouse.city}</p>

        <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-lg border border-brand-navy-400 bg-brand-navy p-3">
            <dt className="text-xs text-slate-500">Total space</dt>
            <dd className="mt-0.5 font-semibold text-slate-100">
              {NUMBER_FMT.format(warehouse.total_space_sqm)} m²
            </dd>
          </div>
          <div className="rounded-lg border border-brand-navy-400 bg-brand-navy p-3">
            <dt className="text-xs text-slate-500">Price / m²</dt>
            <dd className="mt-0.5 font-semibold text-brand-orange">
              {CURRENCY_FMT.format(warehouse.price_per_sqm)}
            </dd>
          </div>
        </dl>
      </div>
    </article>
  );
}
