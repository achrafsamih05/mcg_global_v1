import { StarRating } from "@/components/StarRating";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { VEHICLE_GLYPH } from "@/utils/vehicles";
import type { DriverWithProfile } from "@/utils/supabase/database.types";

/** Public-facing driver directory card (no PII beyond name + city). */
export function DriverPublicCard({ driver }: { driver: DriverWithProfile }) {
  const isVerified = driver.profile?.is_verified ?? false;
  const name = driver.profile?.full_name ?? "Driver";

  return (
    <article className="flex flex-col rounded-2xl border border-brand-navy-400 bg-brand-navy-600/50 p-5">
      <div className="flex items-start gap-4">
        <div className="grid h-14 w-14 shrink-0 place-items-center rounded-xl border border-brand-navy-400 bg-brand-navy text-2xl">
          {VEHICLE_GLYPH[driver.vehicle_type]}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate font-semibold text-white">{name}</h3>
            {isVerified ? <VerifiedBadge /> : null}
          </div>
          <p className="mt-0.5 text-sm text-slate-400">
            {driver.vehicle_type}
            {driver.city ? ` · ${driver.city}` : ""}
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-brand-navy-400/60 pt-4">
        <StarRating rating={driver.rating} />
        <span
          className={[
            "rounded-full px-3 py-1 text-xs font-semibold",
            driver.is_available
              ? "bg-emerald-500/15 text-emerald-300"
              : "bg-slate-500/15 text-slate-400",
          ].join(" ")}
        >
          {driver.is_available ? "Available" : "Offline"}
        </span>
      </div>
    </article>
  );
}
