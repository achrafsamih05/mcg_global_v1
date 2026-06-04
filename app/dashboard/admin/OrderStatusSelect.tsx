"use client";

import { useState, useTransition } from "react";

import { updateOrderTrackingStatus } from "@/app/actions/admin";
import { TRACKING_LABELS, TRACKING_STEPS } from "@/utils/catalog";
import type { TrackingStatus } from "@/utils/supabase/database.types";

interface OrderStatusSelectProps {
  requestId: string;
  currentStatus: TrackingStatus;
}

/**
 * Tailwind-styled select containing the 7 tracking_status enum values. Firing
 * onChange dispatches the server action; the optimistic value reverts on error.
 */
export function OrderStatusSelect({
  requestId,
  currentStatus,
}: OrderStatusSelectProps) {
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<TrackingStatus>(currentStatus);
  const [error, setError] = useState<string | null>(null);

  function onChange(event: React.ChangeEvent<HTMLSelectElement>) {
    const next = event.target.value as TrackingStatus;
    const previous = status;
    setError(null);
    setStatus(next); // optimistic

    startTransition(async () => {
      const result = await updateOrderTrackingStatus(requestId, next);
      if (result.error) {
        setStatus(previous); // revert
        setError(result.error);
      }
    });
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <select
        value={status}
        onChange={onChange}
        disabled={isPending}
        aria-label="Update tracking status"
        className="rounded-lg border border-brand-navy-400 bg-brand-navy px-3 py-2 text-sm font-medium text-slate-100 outline-none transition focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/30 disabled:opacity-60"
      >
        {TRACKING_STEPS.map((step) => (
          <option key={step} value={step}>
            {TRACKING_LABELS[step]}
          </option>
        ))}
      </select>
      {error ? (
        <span role="alert" className="text-xs text-red-400">
          {error}
        </span>
      ) : null}
    </div>
  );
}
