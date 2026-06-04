import { redirect } from "next/navigation";

import { createClient } from "@/utils/supabase/server";
import { ROLE_LABELS } from "@/utils/roles";
import type { ProfileRow } from "@/utils/supabase/database.types";

import { logoutAction } from "../auth/actions";

// Authenticated, per-user pages — never prerender or cache the dashboard tree.
export const dynamic = "force-dynamic";

/**
 * Server-rendered shell for every dashboard workspace. The middleware already
 * guards auth + RBAC; this layout additionally loads the profile so child
 * pages receive consistent header context.
 */
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Defense in depth: middleware should have redirected already.
  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single<ProfileRow>();

  const displayName = profile?.full_name ?? user.email ?? "Account";
  const roleLabel = profile ? ROLE_LABELS[profile.role] : "Member";

  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between border-b border-brand-navy-400 bg-brand-navy-600/60 px-6 py-4">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-orange font-black text-brand-navy">
            M
          </span>
          <div className="leading-tight">
            <p className="text-sm font-semibold text-white">MCG Global</p>
            <p className="text-xs text-brand-orange-100">{roleLabel} workspace</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <span className="hidden text-sm text-slate-300 sm:inline">
            {displayName}
          </span>
          <form action={logoutAction}>
            <button
              type="submit"
              className="rounded-lg border border-brand-navy-400 px-3 py-1.5 text-sm font-medium text-slate-200 transition hover:bg-brand-navy"
            >
              Log out
            </button>
          </form>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-10">{children}</main>
    </div>
  );
}
