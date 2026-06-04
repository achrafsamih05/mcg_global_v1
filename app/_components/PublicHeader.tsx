import Link from "next/link";

const NAV_LINKS = [
  { href: "/suppliers", label: "Suppliers" },
  { href: "/warehouses", label: "Warehouses" },
  { href: "/drivers", label: "Drivers" },
];

/** Shared top navigation for the public marketplace pages. */
export function PublicHeader() {
  return (
    <header className="border-b border-brand-navy-400 bg-brand-navy-600/40">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-orange font-black text-brand-navy">
            M
          </span>
          <span className="text-lg font-semibold tracking-tight text-white">
            MCG Global
          </span>
        </Link>

        <nav className="hidden items-center gap-1 sm:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-300 transition hover:text-white"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/login"
            className="rounded-lg px-3 py-2 text-sm font-medium text-slate-200 transition hover:text-white"
          >
            Log in
          </Link>
          <Link
            href="/signup"
            className="rounded-lg bg-brand-orange px-4 py-2 text-sm font-semibold text-brand-navy transition hover:bg-brand-orange-600"
          >
            Get started
          </Link>
        </div>
      </div>
    </header>
  );
}
