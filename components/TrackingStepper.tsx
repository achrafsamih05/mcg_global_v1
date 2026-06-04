import {
  TRACKING_DESCRIPTIONS,
  TRACKING_LABELS,
  TRACKING_STEPS,
  trackingStepIndex,
} from "@/utils/catalog";
import type { TrackingStatus } from "@/utils/supabase/database.types";

interface TrackingStepperProps {
  /** Current lifecycle status. Steps up to and including this are "complete". */
  status: TrackingStatus;
  /** Layout orientation. Defaults to responsive (vertical on mobile). */
  orientation?: "horizontal" | "vertical";
  /** Render the per-step descriptions. Defaults to true. */
  showDescriptions?: boolean;
}

type StepState = "complete" | "current" | "upcoming";

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path
        fillRule="evenodd"
        d="M16.704 5.29a1 1 0 010 1.42l-7.5 7.5a1 1 0 01-1.42 0l-3.5-3.5a1 1 0 111.42-1.42l2.79 2.79 6.79-6.79a1 1 0 011.42 0z"
        clipRule="evenodd"
      />
    </svg>
  );
}

/**
 * Professional lifecycle stepper for product requests.
 *
 * Completed and current stages use the brand orange (#FF7A00); upcoming
 * stages are gray. Renders as a horizontal timeline on large screens and a
 * vertical timeline on small screens (unless an orientation is forced).
 */
export function TrackingStepper({
  status,
  orientation,
  showDescriptions = true,
}: TrackingStepperProps) {
  const activeIndex = trackingStepIndex(status);

  const stateFor = (index: number): StepState => {
    if (index < activeIndex) return "complete";
    if (index === activeIndex) return "current";
    return "upcoming";
  };

  // Class hooks let us force orientation while defaulting to responsive.
  const horizontalOnly = orientation === "horizontal";
  const verticalOnly = orientation === "vertical";

  return (
    <div
      className="w-full"
      role="group"
      aria-label={`Tracking status: ${TRACKING_LABELS[status]}`}
    >
      {/* ---------- Vertical timeline (mobile / forced vertical) ---------- */}
      {!horizontalOnly ? (
        <ol className={verticalOnly ? "flex flex-col" : "flex flex-col lg:hidden"}>
          {TRACKING_STEPS.map((step, index) => {
            const state = stateFor(index);
            const isLast = index === TRACKING_STEPS.length - 1;
            return (
              <li key={step} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <StepDot state={state} index={index} />
                  {!isLast ? (
                    <span
                      className={[
                        "w-0.5 flex-1 min-h-8",
                        index < activeIndex
                          ? "bg-brand-orange"
                          : "bg-brand-navy-400",
                      ].join(" ")}
                    />
                  ) : null}
                </div>
                <div className={isLast ? "pb-0 pt-1" : "pb-6 pt-1"}>
                  <StepLabel step={step} state={state} />
                  {showDescriptions ? <StepDescription step={step} /> : null}
                </div>
              </li>
            );
          })}
        </ol>
      ) : null}

      {/* ---------- Horizontal timeline (desktop / forced horizontal) ------ */}
      {!verticalOnly ? (
        <ol className={horizontalOnly ? "flex" : "hidden lg:flex"}>
          {TRACKING_STEPS.map((step, index) => {
            const state = stateFor(index);
            const isLast = index === TRACKING_STEPS.length - 1;
            return (
              <li
                key={step}
                className={["flex flex-col", isLast ? "flex-none" : "flex-1"].join(
                  " ",
                )}
              >
                <div className="flex items-center">
                  <StepDot state={state} index={index} />
                  {!isLast ? (
                    <span
                      className={[
                        "mx-2 h-0.5 flex-1",
                        index < activeIndex
                          ? "bg-brand-orange"
                          : "bg-brand-navy-400",
                      ].join(" ")}
                    />
                  ) : null}
                </div>
                <div className="mt-3 pr-4">
                  <StepLabel step={step} state={state} />
                  {showDescriptions ? <StepDescription step={step} /> : null}
                </div>
              </li>
            );
          })}
        </ol>
      ) : null}
    </div>
  );
}

function StepDot({ state, index }: { state: StepState; index: number }) {
  const base =
    "grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 text-sm font-semibold transition-colors";

  if (state === "complete") {
    return (
      <span
        className={`${base} border-brand-orange bg-brand-orange text-brand-navy`}
        aria-current={false}
      >
        <CheckIcon className="h-5 w-5" />
      </span>
    );
  }

  if (state === "current") {
    return (
      <span
        className={`${base} border-brand-orange bg-brand-navy text-brand-orange ring-4 ring-brand-orange/20`}
        aria-current="step"
      >
        {index + 1}
      </span>
    );
  }

  return (
    <span
      className={`${base} border-brand-navy-400 bg-brand-navy text-slate-500`}
    >
      {index + 1}
    </span>
  );
}

function StepLabel({ step, state }: { step: TrackingStatus; state: StepState }) {
  const color =
    state === "upcoming" ? "text-slate-500" : "text-white";
  return (
    <p className={`text-sm font-semibold leading-tight ${color}`}>
      {TRACKING_LABELS[step]}
    </p>
  );
}

function StepDescription({ step }: { step: TrackingStatus }) {
  return (
    <p className="mt-0.5 text-xs text-slate-400">
      {TRACKING_DESCRIPTIONS[step]}
    </p>
  );
}
