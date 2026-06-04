import Link from "next/link";

import { PublicHeader } from "./_components/PublicHeader";
import { EcosystemSearch } from "./_components/EcosystemSearch";

const DISCOVERY_LINKS = [
  {
    href: "/suppliers",
    title: "Suppliers",
    description: "Verified manufacturers and trading companies worldwide.",
  },
  {
    href: "/warehouses",
    title: "Warehouses",
    description: "Storage capacity near your destination, priced per m².",
  },
  {
    href: "/drivers",
    title: "Drivers",
    description: "Last-mile and regional delivery, by vehicle and city.",
  },
];

export default function HomePage() {
  return (
    <div className="relative flex min-h-screen flex-col">
      <PublicHeader />

      <main className="flex flex-1 flex-col">
        <section className="flex flex-col items-center px-6 py-16 text-center sm:py-24">
          <p className="mb-4 inline-flex items-center rounded-full border border-brand-navy-400 bg-brand-navy-600 px-3 py-1 text-xs font-medium text-brand-orange-100">
            Global logistics & trading, unified
          </p>
          <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-6xl">
            Move goods across borders with{" "}
            <span className="text-brand-orange">MCG Global</span>
          </h1>
          <p className="mt-6 max-w-2xl text-base text-slate-300 sm:text-lg">
            Search the entire ecosystem — products, suppliers, warehouses, and
            drivers — from one place.
          </p>

          <div className="mt-10 flex w-full justify-center">
            <EcosystemSearch />
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-6 pb-20">
          <div className="grid gap-5 sm:grid-cols-3">
            {DISCOVERY_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="group rounded-2xl border border-brand-navy-400 bg-brand-navy-600/50 p-6 transition hover:border-brand-orange/60 hover:bg-brand-navy-600"
              >
                <h2 className="text-lg font-semibold text-white group-hover:text-brand-orange">
                  {link.title}
                </h2>
                <p className="mt-2 text-sm text-slate-400">
                  {link.description}
                </p>
                <span className="mt-4 inline-block text-sm font-medium text-brand-orange">
                  Browse {link.title.toLowerCase()} →
                </span>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-brand-navy-400 px-6 py-8 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} MCG Global. All rights reserved.
      </footer>
    </div>
  );
}
