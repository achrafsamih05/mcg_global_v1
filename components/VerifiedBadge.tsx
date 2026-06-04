interface VerifiedBadgeProps {
  size?: "sm" | "md";
  className?: string;
}

/** Trust marker shown next to verified supplier/driver identities. */
export function VerifiedBadge({ size = "sm", className = "" }: VerifiedBadgeProps) {
  const dims = size === "md" ? "px-2.5 py-1 text-xs" : "px-2 py-0.5 text-[11px]";
  const icon = size === "md" ? "h-3.5 w-3.5" : "h-3 w-3";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full bg-sky-500/15 font-semibold text-sky-300 ${dims} ${className}`}
      title="Verified by MCG Global"
    >
      <svg viewBox="0 0 20 20" fill="currentColor" className={icon} aria-hidden="true">
        <path
          fillRule="evenodd"
          d="M10 1.5l2.39 1.74 2.95-.02 .9 2.8 2.39 1.76-.92 2.8.92 2.8-2.39 1.76-.9 2.8-2.95-.02L10 18.5l-2.39-1.74-2.95.02-.9-2.8L1.37 12.2l.92-2.8-.92-2.8 2.39-1.76.9-2.8 2.95.02L10 1.5zm3.7 6.16a.75.75 0 00-1.16-.95l-3.05 3.7-1.32-1.32a.75.75 0 10-1.06 1.06l1.9 1.9a.75.75 0 001.11-.06l3.58-4.33z"
          clipRule="evenodd"
        />
      </svg>
      Verified
    </span>
  );
}
