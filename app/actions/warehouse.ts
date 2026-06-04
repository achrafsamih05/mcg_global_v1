"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";

import { createClient } from "@/utils/supabase/server";
import type { WarehouseInsert } from "@/utils/supabase/database.types";

const BUCKET = "warehouse-images";
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB — matches the bucket limit.
const ALLOWED_IMAGE_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
]);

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

function fail(error: string): AddWarehouseState {
  return { error, success: false, warehouseId: null };
}

function extensionFor(mime: string): string {
  switch (mime) {
    case "image/png":
      return "png";
    case "image/jpeg":
      return "jpg";
    case "image/webp":
      return "webp";
    case "image/gif":
      return "gif";
    default:
      return "bin";
  }
}

/** Parses a positive numeric form value, tolerating commas/spaces. */
function parsePositive(raw: string): number | null {
  const normalized = raw.replace(/[^0-9.]/g, "");
  if (normalized.length === 0) return null;
  const value = Number.parseFloat(normalized);
  if (!Number.isFinite(value) || value < 0) return null;
  return Math.round(value * 100) / 100;
}

/**
 * Server Action: insert a new warehouse owned by the signed-in user.
 *
 * Fields: name, city, total_space_sqm, price_per_sqm, and an optional image
 * uploaded to the `warehouse-images` bucket (namespaced under `<uid>/`).
 * Refreshes the warehouse dashboard grid via revalidatePath on success.
 */
export async function addWarehouse(
  _prevState: AddWarehouseState,
  formData: FormData,
): Promise<AddWarehouseState> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return fail("You must be signed in to add a warehouse.");
  }

  // --- Extract & validate ----------------------------------------------------
  const name = String(formData.get("name") ?? "").trim();
  const city = String(formData.get("city") ?? "").trim();
  const totalSpaceRaw = String(formData.get("total_space_sqm") ?? "").trim();
  const pricePerSqmRaw = String(formData.get("price_per_sqm") ?? "").trim();

  if (name.length < 2) {
    return fail("Please enter a warehouse name.");
  }
  if (city.length < 2) {
    return fail("Please enter a city.");
  }

  const totalSpace = parsePositive(totalSpaceRaw);
  if (totalSpace === null || totalSpace <= 0) {
    return fail("Please enter a valid total space (SQM).");
  }

  const pricePerSqm = parsePositive(pricePerSqmRaw);
  if (pricePerSqm === null) {
    return fail("Please enter a valid price per SQM.");
  }

  // --- Optional image upload -------------------------------------------------
  let imageUrl: string | null = null;
  const imageEntry = formData.get("image");
  const hasImage =
    imageEntry instanceof File &&
    imageEntry.size > 0 &&
    imageEntry.name !== "undefined";

  if (hasImage) {
    const file = imageEntry as File;

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      return fail("Image must be a PNG, JPEG, WEBP, or GIF file.");
    }
    if (file.size > MAX_IMAGE_BYTES) {
      return fail("Image must be 5 MB or smaller.");
    }

    const objectPath = `${user.id}/${randomUUID()}.${extensionFor(file.type)}`;

    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(objectPath, file, {
        cacheControl: "3600",
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      return fail(`Image upload failed: ${uploadError.message}`);
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from(BUCKET).getPublicUrl(objectPath);

    imageUrl = publicUrl;
  }

  // --- Persist ---------------------------------------------------------------
  const payload: WarehouseInsert = {
    owner_id: user.id,
    name,
    city,
    total_space_sqm: totalSpace,
    price_per_sqm: pricePerSqm,
    image_url: imageUrl,
    is_active: true,
  };

  const { data: inserted, error: insertError } = await supabase
    .from("warehouses")
    .insert(payload)
    .select("id")
    .single<{ id: string }>();

  if (insertError) {
    return fail(`Could not save the warehouse: ${insertError.message}`);
  }

  // Refresh the owner's grid immediately.
  revalidatePath("/dashboard/warehouse_owner");

  return { error: null, success: true, warehouseId: inserted.id };
}
