"use client";

import { useActionState, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { PRODUCT_CATEGORIES } from "@/utils/catalog";
import { submitProductRequest } from "@/app/actions/requests";
import { initialRequestState } from "@/types/actions";

const fieldClass =
  "w-full rounded-lg border border-brand-navy-400 bg-brand-navy-600 px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none transition focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/30";
const labelClass = "mb-1.5 block text-sm font-medium text-slate-200";

const STEPS = ["Product", "Details", "Image & Review"] as const;

export function NewRequestForm() {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, isPending] = useActionState(
    submitProductRequest,
    initialRequestState,
  );

  // Wizard navigation is purely client-side; the real <form> spans all steps
  // and submits once. Hidden steps stay mounted so their inputs are included.
  const [step, setStep] = useState(0);

  // Controlled values used only for client-side step validation + preview.
  const [productName, setProductName] = useState("");
  const [category, setCategory] = useState("");
  const [quantity, setQuantity] = useState("");
  const [budget, setBudget] = useState("");
  const [description, setDescription] = useState("");
  const [imageName, setImageName] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [stepError, setStepError] = useState<string | null>(null);

  if (state.success) {
    return (
      <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-8 text-center">
        <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-full bg-emerald-500/20 text-2xl">
          ✓
        </div>
        <h2 className="text-xl font-bold text-white">Request submitted</h2>
        <p className="mt-2 text-sm text-slate-300">
          Your sourcing request is now being processed. You can track its
          progress from your dashboard.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/dashboard/importer"
            className="rounded-lg bg-brand-orange px-5 py-2.5 text-sm font-semibold text-brand-navy transition hover:bg-brand-orange-600"
          >
            Go to dashboard
          </Link>
          <button
            type="button"
            onClick={() => router.refresh()}
            className="rounded-lg border border-brand-navy-400 px-5 py-2.5 text-sm font-semibold text-slate-100 transition hover:bg-brand-navy-600"
          >
            Submit another
          </button>
        </div>
      </div>
    );
  }

  function validateStep(current: number): boolean {
    setStepError(null);
    if (current === 0) {
      if (productName.trim().length < 2) {
        setStepError("Please enter a product name.");
        return false;
      }
      if (!category) {
        setStepError("Please select a category.");
        return false;
      }
    }
    if (current === 1) {
      if (quantity.trim().length < 1) {
        setStepError("Please specify a quantity.");
        return false;
      }
    }
    return true;
  }

  function next() {
    if (validateStep(step)) {
      setStep((s) => Math.min(s + 1, STEPS.length - 1));
    }
  }

  function back() {
    setStepError(null);
    setStep((s) => Math.max(s - 1, 0));
  }

  function onImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }
    if (file) {
      setImageName(file.name);
      setImagePreview(URL.createObjectURL(file));
    } else {
      setImageName(null);
      setImagePreview(null);
    }
  }

  return (
    <div>
      {/* Step indicator */}
      <ol className="mb-8 flex items-center gap-2">
        {STEPS.map((label, index) => {
          const isActive = index === step;
          const isDone = index < step;
          return (
            <li key={label} className="flex flex-1 items-center gap-2">
              <span
                className={[
                  "grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-semibold transition-colors",
                  isDone
                    ? "bg-brand-orange text-brand-navy"
                    : isActive
                      ? "border-2 border-brand-orange text-brand-orange"
                      : "border-2 border-brand-navy-400 text-slate-500",
                ].join(" ")}
              >
                {isDone ? "✓" : index + 1}
              </span>
              <span
                className={[
                  "hidden text-xs font-medium sm:inline",
                  isActive ? "text-white" : "text-slate-500",
                ].join(" ")}
              >
                {label}
              </span>
              {index < STEPS.length - 1 ? (
                <span
                  className={[
                    "ml-1 h-0.5 flex-1",
                    isDone ? "bg-brand-orange" : "bg-brand-navy-400",
                  ].join(" ")}
                />
              ) : null}
            </li>
          );
        })}
      </ol>

      <form ref={formRef} action={formAction} className="space-y-5">
        {/* -------------------- Step 1: Product -------------------- */}
        <div className={step === 0 ? "space-y-5" : "hidden"}>
          <div>
            <label htmlFor="product_name" className={labelClass}>
              Product name
            </label>
            <input
              id="product_name"
              name="product_name"
              type="text"
              required
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              placeholder="e.g. Toyota Land Cruiser 2022"
              className={fieldClass}
            />
          </div>

          <div>
            <label htmlFor="category" className={labelClass}>
              Category
            </label>
            <select
              id="category"
              name="category"
              required
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={fieldClass}
            >
              <option value="" disabled>
                Select a category
              </option>
              {PRODUCT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* -------------------- Step 2: Details -------------------- */}
        <div className={step === 1 ? "space-y-5" : "hidden"}>
          <div>
            <label htmlFor="quantity" className={labelClass}>
              Quantity
            </label>
            <input
              id="quantity"
              name="quantity"
              type="text"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="e.g. 2 units, 500 kg, 1 container"
              className={fieldClass}
            />
          </div>

          <div>
            <label htmlFor="budget" className={labelClass}>
              Budget <span className="text-slate-500">(optional, USD)</span>
            </label>
            <input
              id="budget"
              name="budget"
              type="text"
              inputMode="decimal"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder="e.g. 50000"
              className={fieldClass}
            />
          </div>

          <div>
            <label htmlFor="description" className={labelClass}>
              Description <span className="text-slate-500">(optional)</span>
            </label>
            <textarea
              id="description"
              name="description"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Specs, condition, target delivery date, certifications…"
              className={`${fieldClass} resize-y`}
            />
          </div>
        </div>

        {/* -------------------- Step 3: Image & Review -------------------- */}
        <div className={step === 2 ? "space-y-5" : "hidden"}>
          <div>
            <label htmlFor="image" className={labelClass}>
              Reference image{" "}
              <span className="text-slate-500">(optional, max 5 MB)</span>
            </label>
            <input
              id="image"
              name="image"
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={onImageChange}
              className="block w-full text-sm text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-brand-orange file:px-4 file:py-2 file:text-sm file:font-semibold file:text-brand-navy hover:file:bg-brand-orange-600"
            />
            {imagePreview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={imagePreview}
                alt="Selected reference preview"
                className="mt-3 h-40 w-full rounded-lg border border-brand-navy-400 object-cover"
              />
            ) : null}
          </div>

          <dl className="rounded-xl border border-brand-navy-400 bg-brand-navy-600/50 p-4 text-sm">
            <h3 className="mb-3 text-sm font-semibold text-white">Review</h3>
            <ReviewRow label="Product" value={productName || "—"} />
            <ReviewRow label="Category" value={category || "—"} />
            <ReviewRow label="Quantity" value={quantity || "—"} />
            <ReviewRow label="Budget" value={budget ? `$${budget}` : "—"} />
            <ReviewRow label="Image" value={imageName ?? "None"} />
            {description ? (
              <ReviewRow label="Description" value={description} />
            ) : null}
          </dl>
        </div>

        {/* -------------------- Errors -------------------- */}
        {(stepError || state.error) && (
          <p
            role="alert"
            className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300"
          >
            {stepError ?? state.error}
          </p>
        )}

        {/* -------------------- Navigation -------------------- */}
        <div className="flex items-center justify-between pt-2">
          {step > 0 ? (
            <button
              type="button"
              onClick={back}
              disabled={isPending}
              className="rounded-lg border border-brand-navy-400 px-5 py-2.5 text-sm font-semibold text-slate-100 transition hover:bg-brand-navy-600 disabled:opacity-60"
            >
              Back
            </button>
          ) : (
            <Link
              href="/dashboard/importer"
              className="rounded-lg border border-brand-navy-400 px-5 py-2.5 text-sm font-semibold text-slate-100 transition hover:bg-brand-navy-600"
            >
              Cancel
            </Link>
          )}

          {step < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={next}
              className="rounded-lg bg-brand-orange px-6 py-2.5 text-sm font-semibold text-brand-navy transition hover:bg-brand-orange-600"
            >
              Continue
            </button>
          ) : (
            <button
              type="submit"
              disabled={isPending}
              className="rounded-lg bg-brand-orange px-6 py-2.5 text-sm font-semibold text-brand-navy transition hover:bg-brand-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isPending ? "Submitting…" : "Submit request"}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 border-t border-brand-navy-400/50 py-1.5 first:border-t-0">
      <dt className="text-slate-400">{label}</dt>
      <dd className="max-w-[60%] truncate text-right font-medium text-slate-100">
        {value}
      </dd>
    </div>
  );
}
