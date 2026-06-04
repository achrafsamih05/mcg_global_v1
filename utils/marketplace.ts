/**
 * Marketplace shared helpers: search types and contact-link builders.
 */

/** The four searchable entity domains in the ecosystem. */
export const SEARCH_TYPES = [
  "products",
  "suppliers",
  "warehouses",
  "drivers",
] as const;

export type SearchType = (typeof SEARCH_TYPES)[number];

export function isSearchType(value: unknown): value is SearchType {
  return (
    typeof value === "string" &&
    (SEARCH_TYPES as readonly string[]).includes(value)
  );
}

/** Human labels for the search-type tabs. */
export const SEARCH_TYPE_LABELS: Record<SearchType, string> = {
  products: "Products",
  suppliers: "Suppliers",
  warehouses: "Warehouses",
  drivers: "Drivers",
};

/**
 * Builds a wa.me deep link from a raw phone/WhatsApp number.
 *
 * Strips all non-digit characters (wa.me expects digits only, no '+', spaces,
 * or dashes). Returns null when no usable number is present so callers can
 * conditionally render the contact button.
 */
export function buildWhatsAppLink(
  rawNumber: string | null | undefined,
  prefilledMessage?: string,
): string | null {
  if (!rawNumber) return null;

  const digits = rawNumber.replace(/\D/g, "");
  if (digits.length < 7) return null;

  const base = `https://wa.me/${digits}`;
  if (prefilledMessage && prefilledMessage.trim().length > 0) {
    return `${base}?text=${encodeURIComponent(prefilledMessage)}`;
  }
  return base;
}
