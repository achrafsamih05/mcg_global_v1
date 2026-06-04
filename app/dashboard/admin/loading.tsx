import { Skeleton } from "@/app/_components/Skeleton";

export default function AdminPanelLoading() {
  return (
    <div className="space-y-12">
      <div>
        <Skeleton className="h-8 w-72" />
        <Skeleton className="mt-3 h-4 w-96" />
      </div>

      {/* Metrics */}
      <div>
        <Skeleton className="mb-4 h-6 w-44" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="rounded-2xl border border-brand-navy-400 bg-brand-navy-600/50 p-5"
            >
              <Skeleton className="h-3 w-24" />
              <Skeleton className="mt-3 h-8 w-16" />
              <Skeleton className="mt-2 h-3 w-20" />
            </div>
          ))}
        </div>
      </div>

      {/* Tables */}
      {Array.from({ length: 2 }).map((_, i) => (
        <div key={i}>
          <Skeleton className="mb-4 h-6 w-60" />
          <div className="space-y-px overflow-hidden rounded-2xl border border-brand-navy-400">
            {Array.from({ length: 4 }).map((_, r) => (
              <div
                key={r}
                className="flex items-center justify-between bg-brand-navy-600/30 px-4 py-4"
              >
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-8 w-32 rounded-lg" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
