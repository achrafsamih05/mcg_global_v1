interface StarRatingProps {
  rating: number;
  showValue?: boolean;
  className?: string;
}

/** Compact star rating display (rounded to nearest half is not needed here). */
export function StarRating({
  rating,
  showValue = true,
  className = "",
}: StarRatingProps) {
  const clamped = Math.max(0, Math.min(5, rating));
  const full = Math.round(clamped);

  return (
    <span className={`inline-flex items-center gap-1 ${className}`}>
      <span className="text-brand-orange" aria-hidden="true">
        {"★".repeat(full)}
        <span className="text-brand-navy-400">{"★".repeat(5 - full)}</span>
      </span>
      {showValue ? (
        <span className="text-sm font-medium text-slate-300">
          {clamped.toFixed(1)}
        </span>
      ) : null}
      <span className="sr-only">{clamped.toFixed(1)} out of 5</span>
    </span>
  );
}
