"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";

import { createClient } from "@/utils/supabase/server";
import { isProductCategory } from "@/utils/catalog";
import type { ProductRequestInsert } from "@/utils/supabase/database.types";

const BUCKET = "product-images";
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB — matches the bucket limit.
const ALLOWED_IMAGE_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
]);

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

function fail(error: string): SubmitRequestState {
  return { error, success: false, requestId: null };
}

/** Maps an image MIME type to a file extension for the storage object name. */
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

/**
 * Server Action: create a new importer product request.
 *
 * Flow:
 *   1. Authenticate the caller (importer_id = auth.uid()).
 *   2. Validate text inputs (product_name, category, quantity, budget).
 *   3. If an image was attached, upload it to the `product-images` bucket
 *      under `<uid>/<uuid>.<ext>` and resolve its public URL.
 *   4. Insert the complete record with status defaulting to 'request_received'.
 *
 * Designed to be used with `useActionState`, hence the (prevState, formData)
 * signature returning a serializable state object.
 */
export async function submitProductRequest(
  _prevState: SubmitRequestState,
  formData: FormData,
): Promise<SubmitRequestState> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return fail("You must be signed in to submit a request.");
  }

  // --- Extract & validate text inputs ---------------------------------------
  const productName = String(formData.get("product_name") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim();
  const quantity = String(formData.get("quantity") ?? "").trim();
  const budgetRaw = String(formData.get("budget") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();

  if (productName.length < 2) {
    return fail("Please enter a product name.");
  }
  if (!isProductCategory(category)) {
    return fail("Please select a valid category.");
  }
  if (quantity.length < 1) {
    return fail("Please specify a quantity.");
  }

  let budget: number | null = null;
  if (budgetRaw.length > 0) {
    // Tolerate currency symbols, commas, and spaces in the budget field.
    const normalized = budgetRaw.replace(/[^0-9.]/g, "");
    const parsed = Number.parseFloat(normalized);
    if (!Number.isFinite(parsed) || parsed < 0) {
      return fail("Please enter a valid budget amount.");
    }
    budget = Math.round(parsed * 100) / 100;
  }

  // --- Handle optional image upload -----------------------------------------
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

    // Namespace by user id so storage RLS (first folder = auth.uid()) passes.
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

  // --- Persist the request ---------------------------------------------------
  const payload: ProductRequestInsert = {
    importer_id: user.id,
    product_name: productName,
    category,
    quantity,
    budget,
    description: description.length > 0 ? description : null,
    image_url: imageUrl,
    status: "request_received",
  };

  const { data: inserted, error: insertError } = await supabase
    .from("product_requests")
    .insert(payload)
    .select("id")
    .single<{ id: string }>();

  if (insertError) {
    return fail(`Could not save your request: ${insertError.message}`);
  }

  // Refresh the importer dashboard so the new request appears immediately.
  revalidatePath("/dashboard/importer");

  return { error: null, success: true, requestId: inserted.id };
}
