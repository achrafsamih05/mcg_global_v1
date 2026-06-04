interface WorkspacePanelProps {
  heading: string;
  description: string;
  features: string[];
}

/** Simple placeholder panel for each role's landing workspace. */
export function WorkspacePanel({
  heading,
  description,
  features,
}: WorkspacePanelProps) {
  return (
    <section>
      <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
        {heading}
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-slate-300">{description}</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((feature) => (
          <div
            key={feature}
            className="rounded-xl border border-brand-navy-400 bg-brand-navy-600/50 p-4"
          >
            <span className="mb-2 inline-block h-2 w-2 rounded-full bg-brand-orange" />
            <p className="text-sm font-medium text-slate-100">{feature}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
