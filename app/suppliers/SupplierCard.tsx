import Link from "next/link";

import { StarRating } from "@/components/StarRating";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import type { SupplierWithProfile } from "@/utils/supabase/database.types";

/**
 * Supplier listing card. Renders company name, category, country/city, rating,
 * years of experience, and a Verified badge when the linked profile is
 * verified. Links through to the detailed profile page.
 */
export function SupplierCard({ supplier }: { supplier: SupplierWithProfile }) {
  const isVerified = supplier.profile?.is_verified ?? false;
  const location = [supplier.city, supplier.country].filter(Boolean).join(", ");

  return (
    <Link
      href={`/suppliers/${supplier.id}`}
      className="group flex flex-col rounded-2xl border border-brand-navy-400 bg-brand-navy-600/50 p-5 transition hover:border-brand-orange/60 hover:bg-brand-navy-600"
    >
      <div className="flex items-start gap-4">
        <div className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-xl border border-brand-navy-400 bg-brand-navy text-lg font-bold text-brand-orange">
          {supplier.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={supplier.logo_url}
              alt={supplier.company_name}
              className="h-full w-full object-cover"
            />
          ) : (
            supplier.company_name.charAt(0).toUpperCase()
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate font-semibold text-white group-hover:text-brand-orange">
              {supplier.company_name}
            </h3>
            {isVerified ? <VerifiedBadge /> : null}
          </div>
          <p className="mt-0.5 truncate text-sm text-slate-400">
            {supplier.category}
          </p>
          {location ? (
            <p className="mt-0.5 truncate text-xs text-slate-500">{location}</p>
          ) : null}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-brand-navy-400/60 pt-4">
        <StarRating rating={supplier.rating} />
        <span className="text-xs text-slate-400">
          {supplier.years_experience}{" "}
          {supplier.years_experience === 1 ? "year" : "years"} exp.
        </span>
      </div>
    </Link>
  );
}
