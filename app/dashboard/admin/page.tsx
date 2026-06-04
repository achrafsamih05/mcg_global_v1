import { redirect } from "next/navigation";

import { createClient } from "@/utils/supabase/server";
import { requireAdmin } from "@/utils/supabase/guards";
import { ROLE_LABELS } from "@/utils/roles";
import { TRACKING_LABELS } from "@/utils/catalog";
import type {
  ProductRequestRow,
  ProfileRow,
} from "@/utils/supabase/database.types";

import { MetricCard } from "./MetricCard";
import { ApproveButton } from "./ApproveButton";
import { OrderStatusSelect } from "./OrderStatusSelect";

export const dynamic = "force-dynamic";

interface PlatformStats {
  active_orders: number;
  pending_verifications: number;
  total_drivers: number;
  active_warehouses: number;
}

type UnverifiedProfile = Pick<
  ProfileRow,
  "id" | "full_name" | "email" | "role" | "created_at"
>;

type OrderWithImporter = ProductRequestRow & {
  importer: Pick<ProfileRow, "full_name" | "email"> | null;
};

const DATE_FMT = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
});

export default async function AdminControlPanel() {
  // Defense in depth on top of middleware RBAC + database RLS.
  const { error: guardError } = await requireAdmin();
  if (guardError) {
    redirect("/dashboard");
  }

  const supabase = await createClient();

  // 1. Aggregated platform stats via the admin-only RPC (single round trip).
  const { data: statsData } = await supabase.rpc("admin_platform_stats");
  const stats = (statsData as PlatformStats | null) ?? {
    active_orders: 0,
    pending_verifications: 0,
    total_drivers: 0,
    active_warehouses: 0,
  };

  // 2. Pending verifications.
  const { data: unverified } = await supabase
    .from("profiles")
    .select("id, full_name, email, role, created_at")
    .eq("is_verified", false)
    .order("created_at", { ascending: true })
    .returns<UnverifiedProfile[]>();

  // 3. Master order pipeline — all requests joined with the importer's name.
  const { data: orders } = await supabase
    .from("product_requests")
    .select(
      "*, importer:profiles!product_requests_importer_id_fkey ( full_name, email )",
    )
    .order("created_at", { ascending: false })
    .returns<OrderWithImporter[]>();

  const pendingList = unverified ?? [];
  const orderList = orders ?? [];

  return (
    <div className="space-y-12">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Master control panel
        </h1>
        <p className="mt-2 text-sm text-slate-300">
          Platform-wide analytics, verification, and order orchestration.
        </p>
      </header>

      {/* ---------------- 1. Global analytics ---------------- */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-white">
          Global analytics
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard
            label="Active orders"
            value={stats.active_orders}
            hint="Not yet delivered"
          />
          <MetricCard
            label="Pending verifications"
            value={stats.pending_verifications}
            accent
            hint="Awaiting approval"
          />
          <MetricCard label="Registered drivers" value={stats.total_drivers} />
          <MetricCard
            label="Active warehouses"
            value={stats.active_warehouses}
          />
        </div>
      </section>

      {/* ---------------- 2. Verification manager ---------------- */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-white">
          Trust &amp; account verification
        </h2>
        {pendingList.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-brand-navy-400 bg-brand-navy-600/30 p-8 text-center text-sm text-slate-400">
            No pending verifications. Everyone&apos;s approved. 🎉
          </p>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-brand-navy-400">
            <table className="w-full text-left text-sm">
              <thead className="bg-brand-navy-600/70 text-xs uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Email</th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">Joined</th>
                  <th className="px-4 py-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-navy-400/60">
                {pendingList.map((profile) => (
                  <tr key={profile.id} className="bg-brand-navy-600/30">
                    <td className="px-4 py-3 font-medium text-white">
                      {profile.full_name}
                    </td>
                    <td className="px-4 py-3 text-slate-300">
                      {profile.email}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-brand-navy px-2.5 py-1 text-xs font-medium text-slate-200">
                        {ROLE_LABELS[profile.role]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-400">
                      {DATE_FMT.format(new Date(profile.created_at))}
                    </td>
                    <td className="px-4 py-3">
                      <ApproveButton profileId={profile.id} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* ---------------- 3. Master order pipeline ---------------- */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-white">
          Master order pipeline
        </h2>
        {orderList.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-brand-navy-400 bg-brand-navy-600/30 p-8 text-center text-sm text-slate-400">
            No orders have been submitted yet.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-brand-navy-400">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-brand-navy-600/70 text-xs uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-medium">Product</th>
                  <th className="px-4 py-3 font-medium">Importer</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Current</th>
                  <th className="px-4 py-3 font-medium">Set status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-navy-400/60">
                {orderList.map((order) => (
                  <tr key={order.id} className="bg-brand-navy-600/30">
                    <td className="px-4 py-3">
                      <p className="font-medium text-white">
                        {order.product_name}
                      </p>
                      <p className="text-xs text-slate-500">
                        Qty {order.quantity}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-slate-300">
                      {order.importer?.full_name ?? "Unknown"}
                    </td>
                    <td className="px-4 py-3 text-slate-400">
                      {order.category}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-brand-orange/15 px-2.5 py-1 text-xs font-semibold text-brand-orange">
                        {TRACKING_LABELS[order.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <OrderStatusSelect
                        requestId={order.id}
                        currentStatus={order.status}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
