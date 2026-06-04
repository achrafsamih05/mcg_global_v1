"use client";

import { useFormStatus } from "react-dom";

interface SubmitButtonProps {
  idleLabel: string;
  pendingLabel: string;
}

/**
 * Submit button that reflects the parent <form> action's pending state via
 * useFormStatus. Must be rendered as a descendant of the <form>.
 */
export function SubmitButton({ idleLabel, pendingLabel }: SubmitButtonProps) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="mt-2 flex w-full items-center justify-center rounded-lg bg-brand-orange px-4 py-3 text-sm font-semibold text-brand-navy transition hover:bg-brand-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? pendingLabel : idleLabel}
    </button>
  );
}
