import { TrackingStepper } from "@/components/TrackingStepper";
import { TRACKING_LABELS } from "@/utils/catalog";
import type { ProductRequestRow } from "@/utils/supabase/database.types";

const DATE_FMT = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
});

const CURRENCY_FMT = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export function RequestCard({ request }: { request: ProductRequestRow }) {
  const isDelivered = request.status === "delivered";

  return (
    <article className="rounded-2xl border border-brand-navy-400 bg-brand-navy-600/50 p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          {request.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={request.image_url}
              alt={request.product_name}
              className="h-16 w-16 shrink-0 rounded-lg border border-brand-navy-400 object-cover"
            />
          ) : (
            <div className="grid h-16 w-16 shrink-0 place-items-center rounded-lg border border-brand-navy-400 bg-brand-navy text-xs text-slate-500">
              No image
            </div>
          )}
          <div>
            <h3 className="text-lg font-semibold text-white">
              {request.product_name}
            </h3>
            <p className="mt-0.5 text-sm text-slate-400">
              {request.category} · Qty {request.quantity}
              {request.budget != null
                ? ` · ${CURRENCY_FMT.format(request.budget)}`
                : ""}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              Requested {DATE_FMT.format(new Date(request.created_at))}
            </p>
          </div>
        </div>

        <span
          className={[
            "rounded-full px-3 py-1 text-xs font-semibold",
            isDelivered
              ? "bg-emerald-500/15 text-emerald-300"
              : "bg-brand-orange/15 text-brand-orange",
          ].join(" ")}
        >
          {TRACKING_LABELS[request.status]}
        </span>
      </div>

      {request.description ? (
        <p className="mt-4 line-clamp-2 text-sm text-slate-300">
          {request.description}
        </p>
      ) : null}

      <div className="mt-6 border-t border-brand-navy-400/60 pt-6">
        <TrackingStepper status={request.status} />
      </div>
    </article>
  );
}
