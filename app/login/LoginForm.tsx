"use client";

import { useActionState } from "react";
import Link from "next/link";

import { SubmitButton } from "@/app/_components/SubmitButton";

import { loginAction } from "./actions";
import type { LoginState } from "@/types/actions";

const initialState: LoginState = { error: null };

const fieldClass =
  "w-full rounded-lg border border-brand-navy-400 bg-brand-navy-600 px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none transition focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/30";

const labelClass = "mb-1.5 block text-sm font-medium text-slate-200";

interface LoginFormProps {
  redirectedFrom?: string;
  notice?: string;
}

export function LoginForm({ redirectedFrom, notice }: LoginFormProps) {
  const [state, formAction] = useActionState(loginAction, initialState);

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <input type="hidden" name="redirectedFrom" value={redirectedFrom ?? ""} />

      <div>
        <label htmlFor="email" className={labelClass}>
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="jane@company.com"
          className={fieldClass}
        />
      </div>

      <div>
        <label htmlFor="password" className={labelClass}>
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          placeholder="Your password"
          className={fieldClass}
        />
      </div>

      {notice ? (
        <p
          role="status"
          className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-sm text-amber-200"
        >
          {notice}
        </p>
      ) : null}

      {state.error ? (
        <p
          role="alert"
          className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300"
        >
          {state.error}
        </p>
      ) : null}

      <SubmitButton idleLabel="Log in" pendingLabel="Logging in…" />

      <p className="pt-2 text-center text-sm text-slate-400">
        Need an account?{" "}
        <Link
          href="/signup"
          className="font-medium text-brand-orange hover:underline"
        >
          Sign up
        </Link>
      </p>
    </form>
  );
}
