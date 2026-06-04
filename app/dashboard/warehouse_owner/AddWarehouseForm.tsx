"use client";

import { useActionState, useEffect, useRef, useState } from "react";

import { addWarehouse } from "@/app/actions/warehouse";
import { initialWarehouseState } from "@/types/actions";

const fieldClass =
  "w-full rounded-lg border border-brand-navy-400 bg-brand-navy-600 px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none transition focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/30";
const labelClass = "mb-1.5 block text-sm font-medium text-slate-200";

export function AddWarehouseForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [open, setOpen] = useState(false);
  const [state, formAction, isPending] = useActionState(
    addWarehouse,
    initialWarehouseState,
  );

  // Reset and collapse the form once a submission succeeds.
  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
      setOpen(false);
    }
  }, [state.success]);

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-lg bg-brand-orange px-5 py-2.5 text-sm font-semibold text-brand-navy transition hover:bg-brand-orange-600"
      >
        + Add warehouse
      </button>
    );
  }

  return (
    <form
      ref={formRef}
      action={formAction}
      className="rounded-2xl border border-brand-navy-400 bg-brand-navy-600/50 p-6"
    >
      <h2 className="mb-5 text-lg font-semibold text-white">New warehouse</h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="name" className={labelClass}>
            Warehouse name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            placeholder="e.g. Jebel Ali Logistics Hub"
            className={fieldClass}
          />
        </div>

        <div>
          <label htmlFor="city" className={labelClass}>
            City
          </label>
          <input
            id="city"
            name="city"
            type="text"
            required
            placeholder="e.g. Dubai"
            className={fieldClass}
          />
        </div>

        <div>
          <label htmlFor="total_space_sqm" className={labelClass}>
            Total space (SQM)
          </label>
          <input
            id="total_space_sqm"
            name="total_space_sqm"
            type="text"
            inputMode="decimal"
            required
            placeholder="e.g. 5000"
            className={fieldClass}
          />
        </div>

        <div>
          <label htmlFor="price_per_sqm" className={labelClass}>
            Price per SQM (USD)
          </label>
          <input
            id="price_per_sqm"
            name="price_per_sqm"
            type="text"
            inputMode="decimal"
            required
            placeholder="e.g. 12.50"
            className={fieldClass}
          />
        </div>

        <div>
          <label htmlFor="image" className={labelClass}>
            Image <span className="text-slate-500">(optional, max 5 MB)</span>
          </label>
          <input
            id="image"
            name="image"
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="block w-full text-sm text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-brand-orange file:px-4 file:py-2 file:text-sm file:font-semibold file:text-brand-navy hover:file:bg-brand-orange-600"
          />
        </div>
      </div>

      {state.error ? (
        <p
          role="alert"
          className="mt-4 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300"
        >
          {state.error}
        </p>
      ) : null}

      <div className="mt-5 flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={() => setOpen(false)}
          disabled={isPending}
          className="rounded-lg border border-brand-navy-400 px-5 py-2.5 text-sm font-semibold text-slate-100 transition hover:bg-brand-navy-600 disabled:opacity-60"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-brand-orange px-6 py-2.5 text-sm font-semibold text-brand-navy transition hover:bg-brand-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Saving…" : "Save warehouse"}
        </button>
      </div>
    </form>
  );
}
