import type { UserRole } from "./supabase/database.types";

/**
 * The roles selectable at sign-up. `admin` is intentionally excluded here —
 * it is granted out-of-band (server/service context), not via the public form.
 */
export const SIGNUP_ROLES = [
  "importer",
  "supplier",
  "driver",
  "warehouse_owner",
] as const satisfies readonly UserRole[];

export type SignupRole = (typeof SIGNUP_ROLES)[number];

/** All roles known to the system, including privileged ones. */
export const ALL_ROLES = [
  ...SIGNUP_ROLES,
  "admin",
] as const satisfies readonly UserRole[];

/** Human-friendly labels for UI rendering. */
export const ROLE_LABELS: Record<UserRole, string> = {
  importer: "Importer",
  supplier: "Supplier",
  driver: "Driver",
  warehouse_owner: "Warehouse Owner",
  admin: "Administrator",
};

/** Maps each role to its dedicated dashboard workspace subfolder. */
export const ROLE_HOME: Record<UserRole, string> = {
  importer: "/dashboard/importer",
  supplier: "/dashboard/supplier",
  driver: "/dashboard/driver",
  warehouse_owner: "/dashboard/warehouse_owner",
  admin: "/dashboard/admin",
};

/** Type guard validating arbitrary input against the signup role set. */
export function isSignupRole(value: unknown): value is SignupRole {
  return (
    typeof value === "string" &&
    (SIGNUP_ROLES as readonly string[]).includes(value)
  );
}

/** Type guard validating arbitrary input against the full role set. */
export function isUserRole(value: unknown): value is UserRole {
  return (
    typeof value === "string" &&
    (ALL_ROLES as readonly string[]).includes(value)
  );
}

/** Resolves the home dashboard path for a given role. */
export function dashboardHomeForRole(role: UserRole): string {
  return ROLE_HOME[role];
}

/**
 * Extracts the role segment from a `/dashboard/<role>/...` pathname.
 * Returns null when the path is not a role-scoped dashboard route.
 */
export function roleSegmentFromPath(pathname: string): UserRole | null {
  const match = pathname.match(/^\/dashboard\/([^/]+)/);
  const segment = match?.[1];
  return isUserRole(segment) ? segment : null;
}
