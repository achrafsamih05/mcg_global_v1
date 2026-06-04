import { redirect } from "next/navigation";

import { createClient } from "@/utils/supabase/server";
import { dashboardHomeForRole } from "@/utils/roles";
import type { UserRole } from "@/utils/supabase/database.types";

/**
 * Bare `/dashboard` index. Resolves the user's role and forwards to their
 * workspace. Middleware also handles this, but this keeps direct hits correct.
 */
export default async function DashboardIndex() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single<{ role: UserRole }>();

  redirect(dashboardHomeForRole(profile?.role ?? "importer"));
}
