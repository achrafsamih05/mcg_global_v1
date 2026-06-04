"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/utils/supabase/server";
import { requireAdmin } from "@/utils/supabase/guards";
import { isTrackingStatus } from "@/utils/catalog";

export interface AdminActionResult {
  error: string | null;
  success: boolean;
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Server Action: mark a profile as verified.
 *
 * Security: gated by `requireAdmin()` in the app layer AND by the
 * "Admins can update all profiles" RLS policy (backed by `is_admin()`) in the
 * database. A non-admin caller is rejected at both layers.
 */
export async function approveUserVerification(
  profileId: string,
): Promise<AdminActionResult> {
  const { error: guardError } = await requireAdmin();
  if (guardError) {
    return { error: guardError, success: false };
  }

  if (!UUID_RE.test(profileId)) {
    return { error: "Invalid profile id.", success: false };
  }

  const supabase = await createClient();

  const { error } = await supabase
    .from("profiles")
    .update({ is_verified: true })
    .eq("id", profileId);

  if (error) {
    return { error: `Could not verify user: ${error.message}`, success: false };
  }

  // Refresh the admin panel; also refresh public surfaces that show the badge.
  revalidatePath("/dashboard/admin");
  revalidatePath("/suppliers");
  revalidatePath(`/suppliers/${profileId}`);

  return { error: null, success: true };
}

/**
 * Server Action: advance/alter the tracking status of a product request.
 *
 * The importer's TrackingStepper reads `product_requests.status`, so updating
 * it here and revalidating the importer dashboard makes their progress bar
 * reflect the change on next load.
 *
 * Security: same dual-layer enforcement as above via the
 * "Admins can update all requests" RLS policy.
 */
export async function updateOrderTrackingStatus(
  requestId: string,
  nextStatus: string,
): Promise<AdminActionResult> {
  const { error: guardError } = await requireAdmin();
  if (guardError) {
    return { error: guardError, success: false };
  }

  if (!UUID_RE.test(requestId)) {
    return { error: "Invalid request id.", success: false };
  }
  if (!isTrackingStatus(nextStatus)) {
    return { error: "Invalid tracking status.", success: false };
  }

  const supabase = await createClient();

  const { error } = await supabase
    .from("product_requests")
    .update({ status: nextStatus })
    .eq("id", requestId);

  if (error) {
    return {
      error: `Could not update status: ${error.message}`,
      success: false,
    };
  }

  revalidatePath("/dashboard/admin");
  // The importer's stepper lives here; revalidate so it reflects the change.
  revalidatePath("/dashboard/importer");

  return { error: null, success: true };
}
