"use server";

import { redirect } from "next/navigation";

import { createClient } from "@/utils/supabase/server";

/** Signs the current user out and returns them to the login screen. */
export async function logoutAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
