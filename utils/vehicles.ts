import type { VehicleType } from "./supabase/database.types";

/** Canonical vehicle types, mirroring the `vehicle_type` DB enum. */
export const VEHICLE_TYPES = [
  "Truck",
  "Van",
  "Car",
  "Motorcycle",
] as const satisfies readonly VehicleType[];

export function isVehicleType(value: unknown): value is VehicleType {
  return (
    typeof value === "string" &&
    (VEHICLE_TYPES as readonly string[]).includes(value)
  );
}

/** Emoji glyphs for quick visual identification in the UI. */
export const VEHICLE_GLYPH: Record<VehicleType, string> = {
  Truck: "🚚",
  Van: "🚐",
  Car: "🚗",
  Motorcycle: "🏍️",
};
