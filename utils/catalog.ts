import type {
  ProductCategory,
  TrackingStatus,
} from "./supabase/database.types";

/**
 * Canonical product categories, mirroring the `product_category` DB enum.
 * Used by the importer request form's category filter.
 */
export const PRODUCT_CATEGORIES = [
  "Cars",
  "Heavy Equipment",
  "Industrial Machines",
  "Clothing",
  "Furniture",
  "Electronics",
  "General Products",
] as const satisfies readonly ProductCategory[];

export function isProductCategory(value: unknown): value is ProductCategory {
  return (
    typeof value === "string" &&
    (PRODUCT_CATEGORIES as readonly string[]).includes(value)
  );
}

/**
 * Ordered tracking lifecycle, mirroring the `tracking_status` DB enum.
 * Order is significant — the stepper derives progress from array index.
 */
export const TRACKING_STEPS = [
  "request_received",
  "supplier_found",
  "negotiation",
  "production",
  "shipping",
  "arrived",
  "delivered",
] as const satisfies readonly TrackingStatus[];

/** Short, human-friendly labels for each tracking stage. */
export const TRACKING_LABELS: Record<TrackingStatus, string> = {
  request_received: "Request Received",
  supplier_found: "Supplier Found",
  negotiation: "Negotiation",
  production: "Production",
  shipping: "Shipping",
  arrived: "Arrived",
  delivered: "Delivered",
};

/** One-line descriptions shown beneath each stage in the stepper. */
export const TRACKING_DESCRIPTIONS: Record<TrackingStatus, string> = {
  request_received: "We received your sourcing request.",
  supplier_found: "A matching supplier has been identified.",
  negotiation: "Pricing and terms are being agreed.",
  production: "Your order is being manufactured.",
  shipping: "Goods are in transit to destination.",
  arrived: "Shipment has arrived at the port/hub.",
  delivered: "Order delivered. All done.",
};

export function isTrackingStatus(value: unknown): value is TrackingStatus {
  return (
    typeof value === "string" &&
    (TRACKING_STEPS as readonly string[]).includes(value)
  );
}

/** Zero-based position of a status within the lifecycle. */
export function trackingStepIndex(status: TrackingStatus): number {
  return TRACKING_STEPS.indexOf(status);
}
