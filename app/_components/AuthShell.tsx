import Link from "next/link";
import type { ReactNode } from "react";

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

/** Centered branded card used by the /login and /signup screens. */
export function AuthShell({ title, subtitle, children }: AuthShellProps) {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-center gap-2">
          <Link href="/" className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand-orange font-black text-brand-navy">
              M
            </span>
            <span className="text-lg font-semibold tracking-tight text-slate-100">
              MCG Global
            </span>
          </Link>
        </div>

        <div className="rounded-2xl border border-brand-navy-400 bg-brand-navy-600/60 p-6 shadow-xl shadow-black/30 sm:p-8">
          <h1 className="text-2xl font-bold tracking-tight text-white">
            {title}
          </h1>
          <p className="mt-1.5 mb-6 text-sm text-slate-400">{subtitle}</p>
          {children}
        </div>
      </div>
    </main>
  );
}
