import Link from "next/link";
import { redirect } from "next/navigation";

import { createClient } from "@/utils/supabase/server";
import type { ProductRequestRow } from "@/utils/supabase/database.types";

import { RequestCard } from "./RequestCard";

export const dynamic = "force-dynamic";

export default async function ImporterDashboard() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Defense in depth; middleware already guards this route.
  if (!user) {
    redirect("/login");
  }

  const { data: requests, error } = await supabase
    .from("product_requests")
    .select("*")
    .eq("importer_id", user.id)
    .order("created_at", { ascending: false })
    .returns<ProductRequestRow[]>();

  const activeRequests = requests ?? [];

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Your requests
          </h1>
          <p className="mt-2 text-sm text-slate-300">
            Track every sourcing request from intake to delivery.
          </p>
        </div>
        <Link
          href="/dashboard/importer/new-request"
          className="rounded-lg bg-brand-orange px-5 py-2.5 text-sm font-semibold text-brand-navy transition hover:bg-brand-orange-600"
        >
          + New request
        </Link>
      </div>

      {error ? (
        <p
          role="alert"
          className="mt-8 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300"
        >
          Could not load your requests: {error.message}
        </p>
      ) : activeRequests.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="mt-8 space-y-5">
          {activeRequests.map((request) => (
            <RequestCard key={request.id} request={request} />
          ))}
        </div>
      )}
    </section>
  );
}

function EmptyState() {
  return (
    <div className="mt-8 rounded-2xl border border-dashed border-brand-navy-400 bg-brand-navy-600/30 p-10 text-center">
      <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-full bg-brand-orange/15 text-2xl text-brand-orange">
        +
      </div>
      <h2 className="text-lg font-semibold text-white">No requests yet</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">
        Start sourcing by creating your first product request. We&apos;ll match
        you with a supplier and track it end to end.
      </p>
      <Link
        href="/dashboard/importer/new-request"
        className="mt-6 inline-block rounded-lg bg-brand-orange px-5 py-2.5 text-sm font-semibold text-brand-navy transition hover:bg-brand-orange-600"
      >
        Create your first request
      </Link>
    </div>
  );
}
