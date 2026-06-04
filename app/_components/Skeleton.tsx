/** Animated placeholder block used to build loading skeletons. */
export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-md bg-brand-navy-400/40 ${className}`}
    />
  );
}
