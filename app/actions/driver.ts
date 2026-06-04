"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/utils/supabase/server";
import type { DriverRow } from "@/utils/supabase/database.types";

export interface ToggleAvailabilityResult {
  error: string | null;
  isAvailable: boolean;
}

/**
 * Server Action: flip the signed-in driver's `is_available` flag.
 *
 * Reads the current value, writes its negation, and returns the new state so
 * the client can confirm/settle its optimistic UI. RLS guarantees a driver can
 * only mutate their own row.
 */
export async function toggleDriverAvailability(): Promise<ToggleAvailabilityResult> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be signed in.", isAvailable: false };
  }

  const { data: current, error: readError } = await supabase
    .from("drivers")
    .select("is_available")
    .eq("id", user.id)
    .single<Pick<DriverRow, "is_available">>();

  if (readError || !current) {
    return {
      error: "Could not load your driver profile.",
      isAvailable: false,
    };
  }

  const next = !current.is_available;

  const { data: updated, error: updateError } = await supabase
    .from("drivers")
    .update({ is_available: next })
    .eq("id", user.id)
    .select("is_available")
    .single<Pick<DriverRow, "is_available">>();

  if (updateError || !updated) {
    return {
      error: "Could not update availability. Please try again.",
      isAvailable: current.is_available,
    };
  }

  revalidatePath("/dashboard/driver");

  return { error: null, isAvailable: updated.is_available };
}
