"use client";

import { useActionState } from "react";
import Link from "next/link";

import { SubmitButton } from "@/app/_components/SubmitButton";
import { ROLE_LABELS, SIGNUP_ROLES } from "@/utils/roles";

import { signupAction } from "./actions";
import type { SignupState } from "@/types/actions";

const initialState: SignupState = { error: null, message: null };

const fieldClass =
  "w-full rounded-lg border border-brand-navy-400 bg-brand-navy-600 px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none transition focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/30";

const labelClass = "mb-1.5 block text-sm font-medium text-slate-200";

export function SignupForm() {
  const [state, formAction] = useActionState(signupAction, initialState);

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <div>
        <label htmlFor="fullName" className={labelClass}>
          Full name
        </label>
        <input
          id="fullName"
          name="fullName"
          type="text"
          autoComplete="name"
          required
          placeholder="Jane Trader"
          className={fieldClass}
        />
      </div>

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
          autoComplete="new-password"
          required
          minLength={8}
          placeholder="At least 8 characters"
          className={fieldClass}
        />
      </div>

      <div>
        <label htmlFor="phone" className={labelClass}>
          Phone number
        </label>
        <input
          id="phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          required
          placeholder="+1 555 123 4567"
          className={fieldClass}
        />
      </div>

      <div>
        <label htmlFor="role" className={labelClass}>
          I am a
        </label>
        <select
          id="role"
          name="role"
          required
          defaultValue=""
          className={fieldClass}
        >
          <option value="" disabled>
            Select your role
          </option>
          {SIGNUP_ROLES.map((role) => (
            <option key={role} value={role}>
              {ROLE_LABELS[role]}
            </option>
          ))}
        </select>
      </div>

      {state.error ? (
        <p
          role="alert"
          className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300"
        >
          {state.error}
        </p>
      ) : null}

      {state.message ? (
        <p
          role="status"
          className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-300"
        >
          {state.message}
        </p>
      ) : null}

      <SubmitButton idleLabel="Create account" pendingLabel="Creating account…" />

      <p className="pt-2 text-center text-sm text-slate-400">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-medium text-brand-orange hover:underline"
        >
          Log in
        </Link>
      </p>
    </form>
  );
}
