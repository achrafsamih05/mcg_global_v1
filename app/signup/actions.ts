"use server";

import { redirect } from "next/navigation";

import { createClient } from "@/utils/supabase/server";
import { dashboardHomeForRole, isSignupRole } from "@/utils/roles";

export interface SignupState {
  error: string | null;
  message: string | null;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Server Action for the sign-up form.
 *
 * Critically, the role/full_name/phone collected from the form are passed in
 * `options.data`, which Supabase stores as `raw_user_meta_data`. The database
 * trigger (`handle_new_user`) reads that object to populate `public.profiles`.
 */
export async function signupAction(
  _prevState: SignupState,
  formData: FormData,
): Promise<SignupState> {
  const fullName = String(formData.get("fullName") ?? "").trim();
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");
  const phone = String(formData.get("phone") ?? "").trim();
  const role = String(formData.get("role") ?? "").trim();

  // --- Validation -----------------------------------------------------------
  if (!fullName || fullName.length < 2) {
    return { error: "Please enter your full name.", message: null };
  }
  if (!EMAIL_RE.test(email)) {
    return { error: "Please enter a valid email address.", message: null };
  }
  if (password.length < 8) {
    return {
      error: "Password must be at least 8 characters long.",
      message: null,
    };
  }
  if (!phone || phone.replace(/\D/g, "").length < 7) {
    return { error: "Please enter a valid phone number.", message: null };
  }
  if (!isSignupRole(role)) {
    return { error: "Please select a valid role.", message: null };
  }

  // --- Registration ---------------------------------------------------------
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      // These land in auth.users.raw_user_meta_data and are consumed by the
      // `handle_new_user` trigger to build the public.profiles row.
      data: {
        full_name: fullName,
        phone,
        role,
      },
    },
  });

  if (error) {
    return { error: error.message, message: null };
  }

  // When email confirmation is enabled, no session is returned yet.
  if (!data.session) {
    return {
      error: null,
      message:
        "Account created. Check your email to confirm your address before logging in.",
    };
  }

  // Session present (email confirmation disabled) -> straight to workspace.
  redirect(dashboardHomeForRole(role));
}
