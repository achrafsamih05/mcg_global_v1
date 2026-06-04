"use client";

import { useOptimistic, useState, useTransition } from "react";

import { toggleDriverAvailability } from "@/app/actions/driver";

interface AvailabilityToggleProps {
  initialAvailable: boolean;
}

/**
 * High-fidelity availability switch. Uses an optimistic value so the toggle
 * flips instantly, then reconciles with the server result (rolling back on
 * error). The underlying server action persists `is_available` in the DB.
 */
export function AvailabilityToggle({
  initialAvailable,
}: AvailabilityToggleProps) {
  const [isPending, startTransition] = useTransition();
  // `available` is the confirmed server state; `optimistic` is what we render.
  const [available, setAvailable] = useState(initialAvailable);
  const [optimistic, setOptimistic] = useOptimistic(available);
  const [error, setError] = useState<string | null>(null);

  function onToggle() {
    setError(null);
    startTransition(async () => {
      setOptimistic(!optimistic);
      const result = await toggleDriverAvailability();
      if (result.error) {
        setError(result.error);
        // optimistic auto-reverts to `available` when the transition ends.
        return;
      }
      setAvailable(result.isAvailable);
    });
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <div className="flex items-center gap-3">
        <button
          type="button"
          role="switch"
          aria-checked={optimistic}
          aria-label="Toggle availability"
          onClick={onToggle}
          disabled={isPending}
          className={[
            "relative inline-flex h-8 w-14 shrink-0 items-center rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-brand-orange/50",
            optimistic ? "bg-brand-orange" : "bg-brand-navy-400",
            isPending ? "opacity-70" : "",
          ].join(" ")}
        >
          <span
            className={[
              "inline-block h-6 w-6 transform rounded-full bg-white shadow transition-transform duration-200",
              optimistic ? "translate-x-7" : "translate-x-1",
            ].join(" ")}
          />
        </button>
        <span
          className={[
            "text-sm font-semibold",
            optimistic ? "text-brand-orange" : "text-slate-400",
          ].join(" ")}
        >
          {optimistic ? "Available for deliveries" : "Offline"}
        </span>
      </div>
      {error ? (
        <p role="alert" className="text-xs text-red-400">
          {error}
        </p>
      ) : null}
    </div>
  );
}
