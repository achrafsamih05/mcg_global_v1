"use client";

import { useState, useTransition } from "react";
import Link from "next/link";

import { searchEcosystem } from "@/app/actions/search";
import type { SearchResultItem } from "@/types/actions";
import {
  SEARCH_TYPES,
  SEARCH_TYPE_LABELS,
  type SearchType,
} from "@/utils/marketplace";
import { VerifiedBadge } from "@/components/VerifiedBadge";

/**
 * Home-page global search. Lets visitors pick an entity domain and query it
 * live via the `searchEcosystem` server action (ilike-based).
 */
export function EcosystemSearch() {
  const [type, setType] = useState<SearchType>("suppliers");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);
  const [isPending, startTransition] = useTransition();

  function runSearch(nextType: SearchType, nextQuery: string) {
    if (nextQuery.trim().length === 0) {
      setResults([]);
      setSearched(false);
      setError(null);
      return;
    }
    startTransition(async () => {
      const res = await searchEcosystem(nextQuery, nextType);
      setResults(res.items);
      setError(res.error);
      setSearched(true);
    });
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    runSearch(type, query);
  }

  function onTypeChange(nextType: SearchType) {
    setType(nextType);
    runSearch(nextType, query);
  }

  return (
    <div className="w-full max-w-2xl">
      {/* Type tabs */}
      <div className="mb-3 flex flex-wrap justify-center gap-2">
        {SEARCH_TYPES.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => onTypeChange(t)}
            className={[
              "rounded-full px-4 py-1.5 text-sm font-medium transition",
              t === type
                ? "bg-brand-orange text-brand-navy"
                : "border border-brand-navy-400 text-slate-300 hover:text-white",
            ].join(" ")}
          >
            {SEARCH_TYPE_LABELS[t]}
          </button>
        ))}
      </div>

      <form onSubmit={onSubmit} className="flex gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Search ${SEARCH_TYPE_LABELS[type].toLowerCase()}…`}
          className="w-full rounded-lg border border-brand-navy-400 bg-brand-navy-600 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 outline-none transition focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/30"
        />
        <button
          type="submit"
          disabled={isPending}
          className="shrink-0 rounded-lg bg-brand-orange px-6 py-3 text-sm font-semibold text-brand-navy transition hover:bg-brand-orange-600 disabled:opacity-60"
        >
          {isPending ? "Searching…" : "Search"}
        </button>
      </form>

      {/* Results */}
      {error ? (
        <p className="mt-4 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-left text-sm text-red-300">
          {error}
        </p>
      ) : null}

      {searched && !error ? (
        results.length === 0 ? (
          <p className="mt-4 text-sm text-slate-400">
            No {SEARCH_TYPE_LABELS[type].toLowerCase()} found for “{query}”.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-brand-navy-400/60 overflow-hidden rounded-xl border border-brand-navy-400 bg-brand-navy-600/60 text-left">
            {results.map((item) => (
              <li key={`${item.type}-${item.id}`}>
                <Link
                  href={item.href}
                  className="flex items-center gap-3 px-4 py-3 transition hover:bg-brand-navy-600"
                >
                  <div className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-lg border border-brand-navy-400 bg-brand-navy text-xs text-slate-500">
                    {item.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      item.title.charAt(0).toUpperCase()
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-semibold text-white">
                        {item.title}
                      </p>
                      {item.isVerified ? <VerifiedBadge /> : null}
                    </div>
                    <p className="truncate text-xs text-slate-400">
                      {item.subtitle}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )
      ) : null}
    </div>
  );
}
