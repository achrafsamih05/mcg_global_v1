import type { Metadata } from "next";
import Link from "next/link";

import { NewRequestForm } from "./NewRequestForm";

export const metadata: Metadata = {
  title: "New product request — MCG Global",
  description: "Submit a new sourcing request to MCG Global.",
};

export default function NewRequestPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <nav className="mb-6 text-sm text-slate-400">
        <Link href="/dashboard/importer" className="hover:text-slate-200">
          Importer
        </Link>
        <span className="px-2">/</span>
        <span className="text-slate-200">New request</span>
      </nav>

      <header className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
          New product request
        </h1>
        <p className="mt-2 text-sm text-slate-300">
          Tell us what you need to source. We&apos;ll find a supplier and keep
          you posted at every stage.
        </p>
      </header>

      <NewRequestForm />
    </div>
  );
}
