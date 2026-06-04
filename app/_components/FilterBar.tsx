"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useCallback } from "react";

export interface SelectFilter {
  kind: "select";
  name: string;
  label: string;
  options: readonly string[];
}

export interface TextFilter {
  kind: "text";
  name: string;
  label: string;
  placeholder?: string;
}

export type FilterConfig = SelectFilter | TextFilter;

interface FilterBarProps {
  filters: FilterConfig[];
}

const inputClass =
  "w-full rounded-lg border border-brand-navy-400 bg-brand-navy-600 px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none transition focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/30";

/**
 * Generic, URL-driven filter bar. Each control reads/writes a query-string
 * param; navigation re-runs the server component which performs the DB lookup.
 * Text inputs commit on submit (Enter), selects commit on change.
 */
export function FilterBar({ filters }: FilterBarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const apply = useCallback(
    (updates: Record<string, string>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (value) {
          params.set(key, value);
        } else {
          params.delete(key);
        }
      }
      router.push(`${pathname}?${params.toString()}`);
    },
    [router, pathname, searchParams],
  );

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const updates: Record<string, string> = {};
    for (const filter of filters) {
      updates[filter.name] = String(formData.get(filter.name) ?? "").trim();
    }
    apply(updates);
  }

  const hasActiveFilter = filters.some((f) => searchParams.get(f.name));

  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-wrap items-end gap-3 rounded-2xl border border-brand-navy-400 bg-brand-navy-600/40 p-4"
    >
      {filters.map((filter) => (
        <div key={filter.name} className="min-w-[150px] flex-1">
          <label
            htmlFor={`filter-${filter.name}`}
            className="mb-1.5 block text-xs font-medium text-slate-400"
          >
            {filter.label}
          </label>
          {filter.kind === "select" ? (
            <select
              id={`filter-${filter.name}`}
              name={filter.name}
              defaultValue={searchParams.get(filter.name) ?? ""}
              onChange={(e) => apply({ [filter.name]: e.target.value })}
              className={inputClass}
            >
              <option value="">All</option>
              {filter.options.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          ) : (
            <input
              id={`filter-${filter.name}`}
              name={filter.name}
              type="text"
              defaultValue={searchParams.get(filter.name) ?? ""}
              placeholder={filter.placeholder}
              className={inputClass}
            />
          )}
        </div>
      ))}

      <button
        type="submit"
        className="rounded-lg bg-brand-orange px-5 py-2.5 text-sm font-semibold text-brand-navy transition hover:bg-brand-orange-600"
      >
        Apply
      </button>

      {hasActiveFilter ? (
        <button
          type="button"
          onClick={() => apply(Object.fromEntries(filters.map((f) => [f.name, ""])))}
          className="rounded-lg border border-brand-navy-400 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-brand-navy-600"
        >
          Clear
        </button>
      ) : null}
    </form>
  );
}
