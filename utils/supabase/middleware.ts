/**
 * Middleware-scoped Supabase client + route protection.
 *
 * This runs on the Edge for every matched request. It:
 *   1. Refreshes the auth session (rotating tokens via cookies).
 *   2. Guards `/dashboard/*` — unauthenticated users go to `/login`.
 *   3. Enforces RBAC — users may only enter their own role's workspace.
 *   4. Bounces already-authenticated users away from `/login` and `/signup`.
 */
import {
  createServerClient,
  type CookieOptions,
} from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import type { Database, UserRole } from "./database.types";
import { dashboardHomeForRole, roleSegmentFromPath } from "../roles";

const AUTH_ROUTES = ["/login", "/signup"];

type CookieToSet = { name: string; value: string; options: CookieOptions };

/** Concrete type of the middleware Supabase client (schema-aware). */
type TypedSupabaseClient = ReturnType<typeof createServerClient<Database>>;

export async function updateSession(
  request: NextRequest,
): Promise<NextResponse> {
  let supabaseResponse = NextResponse.next({ request });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      "Missing Supabase env vars. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local.",
    );
  }

  const supabase = createServerClient<Database>(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: CookieToSet[]) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          supabaseResponse.cookies.set(name, value, options);
        });
      },
    },
  });

  // IMPORTANT: getUser() revalidates the token with the Supabase Auth server
  // and refreshes it if needed. Do not insert logic between client creation
  // and this call, or sessions may be terminated unexpectedly.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;
  const isDashboardRoute = pathname.startsWith("/dashboard");
  const isAuthRoute = AUTH_ROUTES.includes(pathname);

  // 1. Unauthenticated access to a protected dashboard route -> /login
  if (isDashboardRoute && !user) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/login";
    redirectUrl.searchParams.set("redirectedFrom", pathname);
    return NextResponse.redirect(redirectUrl);
  }

  // 2. RBAC: an authenticated user inside /dashboard/<role> must match.
  if (isDashboardRoute && user) {
    const role = await resolveRole(supabase, user.id);
    const home = dashboardHomeForRole(role);
    const targetSegment = roleSegmentFromPath(pathname);

    // The bare `/dashboard` index -> send to the user's own workspace.
    if (pathname === "/dashboard" || pathname === "/dashboard/") {
      return redirectTo(request, home);
    }

    // Trying to enter a different role's workspace -> bounce to own home.
    if (targetSegment && targetSegment !== role) {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = home;
      redirectUrl.searchParams.set("forbidden", "1");
      return NextResponse.redirect(redirectUrl);
    }
  }

  // 3. Authenticated users should not see /login or /signup.
  if (isAuthRoute && user) {
    const role = await resolveRole(supabase, user.id);
    return redirectTo(request, dashboardHomeForRole(role));
  }

  return supabaseResponse;
}

/**
 * Resolves a user's role from `public.profiles`. Falls back to 'importer'
 * (the schema default) when no row is found yet, so the middleware always
 * has a concrete destination.
 */
async function resolveRole(
  supabase: TypedSupabaseClient,
  userId: string,
): Promise<UserRole> {
  const { data } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .single<{ role: UserRole }>();

  return data?.role ?? "importer";
}

function redirectTo(request: NextRequest, pathname: string): NextResponse {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  url.search = "";
  return NextResponse.redirect(url);
}
