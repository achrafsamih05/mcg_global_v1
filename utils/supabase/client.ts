/**
 * Browser-side Supabase client.
 *
 * Use this inside Client Components ("use client"). It reads the public env
 * vars and manages the session via cookies through the SSR helpers so that
 * the server and browser stay in sync.
 */
import { createBrowserClient } from "@supabase/ssr";

import type { Database } from "./database.types";

export function createClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      "Missing Supabase env vars. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local.",
    );
  }

  return createBrowserClient<Database>(supabaseUrl, supabaseAnonKey);
}
