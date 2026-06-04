"use server";

import { redirect } from "next/navigation";

import { createClient } from "@/utils/supabase/server";
import { dashboardHomeForRole } from "@/utils/roles";
import type { UserRole } from "@/utils/supabase/database.types";

export interface LoginState {
  error: string | null;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Server Action for the login form. On success it queries the authenticated
 * user's role from `public.profiles` and redirects to that role's workspace.
 */
export async function loginAction(
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");
  const redirectedFrom = String(formData.get("redirectedFrom") ?? "").trim();

  if (!EMAIL_RE.test(email)) {
    return { error: "Please enter a valid email address." };
  }
  if (!password) {
    return { error: "Please enter your password." };
  }

  const supabase = await createClient();

  const { data: authData, error: authError } =
    await supabase.auth.signInWithPassword({ email, password });

  if (authError || !authData.user) {
    return { error: "Invalid email or password." };
  }

  // Resolve the role server-side to pick the destination workspace.
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", authData.user.id)
    .single<{ role: UserRole }>();

  const role: UserRole = profile?.role ?? "importer";
  const home = dashboardHomeForRole(role);

  // Honor a safe internal `redirectedFrom` only when it targets this user's
  // own workspace; otherwise fall back to their role home.
  const destination =
    redirectedFrom.startsWith(home) ? redirectedFrom : home;

  redirect(destination);
}
