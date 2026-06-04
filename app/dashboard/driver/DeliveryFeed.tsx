import type { ProductRequestRow } from "@/utils/supabase/database.types";

const DATE_FMT = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
});

interface DeliveryFeedProps {
  city: string | null;
  deliveries: ProductRequestRow[];
}

/**
 * "Available Delivery Feed": product requests in the `shipping` phase whose
 * destination matches the driver's registered city. Data is fetched server-
 * side and passed in; this component is purely presentational.
 */
export function DeliveryFeed({ city, deliveries }: DeliveryFeedProps) {
  return (
    <section>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white">
          Available delivery feed
        </h2>
        {city ? (
          <span className="rounded-full bg-brand-navy-600 px-3 py-1 text-xs font-medium text-brand-orange-100">
            {city}
          </span>
        ) : null}
      </div>

      {!city ? (
        <p className="rounded-xl border border-dashed border-brand-navy-400 bg-brand-navy-600/30 p-6 text-sm text-slate-400">
          Set your service city to see matching deliveries in your area.
        </p>
      ) : deliveries.length === 0 ? (
        <p className="rounded-xl border border-dashed border-brand-navy-400 bg-brand-navy-600/30 p-6 text-sm text-slate-400">
          No deliveries available in {city} right now. Check back soon.
        </p>
      ) : (
        <ul className="space-y-3">
          {deliveries.map((delivery) => (
            <li
              key={delivery.id}
              className="flex items-center gap-4 rounded-xl border border-brand-navy-400 bg-brand-navy-600/50 p-4"
            >
              {delivery.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={delivery.image_url}
                  alt={delivery.product_name}
                  className="h-14 w-14 shrink-0 rounded-lg border border-brand-navy-400 object-cover"
                />
              ) : (
                <div className="grid h-14 w-14 shrink-0 place-items-center rounded-lg border border-brand-navy-400 bg-brand-navy text-[10px] text-slate-500">
                  No image
                </div>
              )}

              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-white">
                  {delivery.product_name}
                </p>
                <p className="mt-0.5 text-sm text-slate-400">
                  {delivery.category} · Qty {delivery.quantity}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  To {delivery.destination_city} · Listed{" "}
                  {DATE_FMT.format(new Date(delivery.created_at))}
                </p>
              </div>

              <span className="shrink-0 rounded-full bg-brand-orange/15 px-3 py-1 text-xs font-semibold text-brand-orange">
                Shipping
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
