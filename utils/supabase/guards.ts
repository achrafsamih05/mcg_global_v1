import { createClient } from "./server";
import type { UserRole } from "./database.types";

export interface AuthedAdmin {
  userId: string;
  role: UserRole;
}

/**
 * Server-side admin assertion (defense in depth).
 *
 * The database `is_admin()` function + admin RLS policies are the authoritative
 * enforcement layer — a non-admin literally cannot read/write the admin data
 * even if this check were bypassed. This helper additionally short-circuits in
 * the app layer so we never run admin queries for non-admins and can surface a
 * clean error from Server Actions.
 *
 * Returns `{ admin, error }`: exactly one is non-null.
 */
export async function requireAdmin(): Promise<
  | { admin: AuthedAdmin; error: null }
  | { admin: null; error: string }
> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { admin: null, error: "You must be signed in." };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single<{ role: UserRole }>();

  if (!profile || profile.role !== "admin") {
    return { admin: null, error: "Admin privileges required." };
  }

  return { admin: { userId: user.id, role: profile.role }, error: null };
}
