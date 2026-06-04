interface MetricCardProps {
  label: string;
  value: number;
  accent?: boolean;
  hint?: string;
}

/** Single headline metric tile for the admin analytics dashboard. */
export function MetricCard({ label, value, accent, hint }: MetricCardProps) {
  return (
    <div
      className={[
        "rounded-2xl border p-5",
        accent
          ? "border-brand-orange/40 bg-brand-orange/10"
          : "border-brand-navy-400 bg-brand-navy-600/50",
      ].join(" ")}
    >
      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
        {label}
      </p>
      <p
        className={[
          "mt-2 text-3xl font-bold",
          accent ? "text-brand-orange" : "text-white",
        ].join(" ")}
      >
        {value.toLocaleString("en-US")}
      </p>
      {hint ? <p className="mt-1 text-xs text-slate-500">{hint}</p> : null}
    </div>
  );
}
