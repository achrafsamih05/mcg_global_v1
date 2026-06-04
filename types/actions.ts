/**
 * Shared types and initial-state constants for Server Actions.
 *
 * IMPORTANT: This file deliberately has NO `"use server"` directive. A
 * `"use server"` module may only export async functions, so any interface,
 * type, enum, or config object used by our actions must live here (or another
 * plain module) and be imported into the action files.
 */
import type { SearchType } from "@/utils/marketplace";

/* -------------------------------------------------------------------------- */
/* Auth actions (signup / login)                                              */
/* -------------------------------------------------------------------------- */

export interface SignupState {
  error: string | null;
  message: string | null;
}

export interface LoginState {
  error: string | null;
}

/* -------------------------------------------------------------------------- */
/* Product request action                                                     */
/* -------------------------------------------------------------------------- */

export interface SubmitRequestState {
  error: string | null;
  success: boolean;
  requestId: string | null;
}

export const initialRequestState: SubmitRequestState = {
  error: null,
  success: false,
  requestId: null,
};

/* -------------------------------------------------------------------------- */
/* Warehouse action                                                           */
/* -------------------------------------------------------------------------- */

export interface AddWarehouseState {
  error: string | null;
  success: boolean;
  warehouseId: string | null;
}

export const initialWarehouseState: AddWarehouseState = {
  error: null,
  success: false,
  warehouseId: null,
};

/* -------------------------------------------------------------------------- */
/* Search action                                                              */
/* -------------------------------------------------------------------------- */

/** A normalized, UI-friendly search hit shared across all entity types. */
export interface SearchResultItem {
  id: string;
  type: SearchType;
  title: string;
  subtitle: string;
  href: string;
  imageUrl: string | null;
  isVerified: boolean;
}

export interface SearchEcosystemResult {
  type: SearchType;
  query: string;
  items: SearchResultItem[];
  error: string | null;
}

/* -------------------------------------------------------------------------- */
/* Driver action                                                              */
/* -------------------------------------------------------------------------- */

export interface ToggleAvailabilityResult {
  error: string | null;
  isAvailable: boolean;
}

/* -------------------------------------------------------------------------- */
/* Admin actions                                                              */
/* -------------------------------------------------------------------------- */

export interface AdminActionResult {
  error: string | null;
  success: boolean;
}
