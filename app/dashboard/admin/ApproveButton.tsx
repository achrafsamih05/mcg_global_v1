"use client";

import { useState, useTransition } from "react";

import { approveUserVerification } from "@/app/actions/admin";

/** [Approve Profile] button — fires the verification action and reflects state. */
export function ApproveButton({ profileId }: { profileId: string }) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function onApprove() {
    setError(null);
    startTransition(async () => {
      const result = await approveUserVerification(profileId);
      if (result.error) {
        setError(result.error);
      }
      // On success the row leaves the unverified list via revalidatePath.
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={onApprove}
        disabled={isPending}
        className="rounded-lg bg-brand-orange px-4 py-1.5 text-sm font-semibold text-brand-navy transition hover:bg-brand-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "Approving…" : "Approve Profile"}
      </button>
      {error ? (
        <span role="alert" className="text-xs text-red-400">
          {error}
        </span>
      ) : null}
    </div>
  );
}
