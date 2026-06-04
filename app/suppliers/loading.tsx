import { Skeleton } from "@/app/_components/Skeleton";
import { PublicHeader } from "@/app/_components/PublicHeader";

export default function SuppliersLoading() {
  return (
    <div className="min-h-screen">
      <PublicHeader />
      <main className="mx-auto max-w-6xl px-6 py-10">
        <Skeleton className="h-9 w-72" />
        <Skeleton className="mt-3 h-4 w-96" />
        <Skeleton className="mt-6 h-20 w-full rounded-2xl" />

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="rounded-2xl border border-brand-navy-400 bg-brand-navy-600/50 p-5"
            >
              <div className="flex items-start gap-4">
                <Skeleton className="h-14 w-14 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-36" />
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-3 w-20" />
                </div>
              </div>
              <div className="mt-4 flex justify-between border-t border-brand-navy-400/60 pt-4">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-16" />
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
