import { VEHICLE_GLYPH } from "@/utils/vehicles";
import type { DriverRow, ProfileRow } from "@/utils/supabase/database.types";

import { AvailabilityToggle } from "./AvailabilityToggle";

interface DriverSpecsCardProps {
  driver: DriverRow;
  profile: Pick<ProfileRow, "full_name" | "phone">;
}

/** Displays the driver's vehicle specs, contact, rating, and availability. */
export function DriverSpecsCard({ driver, profile }: DriverSpecsCardProps) {
  return (
    <section className="rounded-2xl border border-brand-navy-400 bg-brand-navy-600/50 p-6">
      <div className="flex flex-wrap items-start justify-between gap-6">
        <div className="flex items-start gap-4">
          <div className="grid h-16 w-16 shrink-0 place-items-center rounded-xl border border-brand-navy-400 bg-brand-navy text-3xl">
            {VEHICLE_GLYPH[driver.vehicle_type]}
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">
              {profile.full_name}
            </h2>
            <p className="mt-0.5 text-sm text-slate-400">
              {driver.vehicle_type}
              {driver.vehicle_plate ? ` · ${driver.vehicle_plate}` : ""}
            </p>
            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <Spec label="Phone" value={profile.phone ?? "Not set"} />
              <Spec
                label="City"
                value={driver.city ?? "Not set"}
              />
              <Spec
                label="Rating"
                value={
                  <span className="inline-flex items-center gap-1 text-brand-orange">
                    ★ {driver.rating.toFixed(1)}
                  </span>
                }
              />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-brand-navy-400 bg-brand-navy p-4">
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">
            Availability
          </p>
          <AvailabilityToggle initialAvailable={driver.is_available} />
        </div>
      </div>
    </section>
  );
}

function Spec({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div>
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className="font-medium text-slate-100">{value}</dd>
    </div>
  );
}
