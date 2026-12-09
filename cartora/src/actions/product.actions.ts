"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth-helpers";
import { isValidUuid } from "@/lib/supabase";
import {
  createProduct,
  deleteProduct,
  updateProduct,
} from "@/lib/services/productService";
import { productSchema } from "@/lib/validations/productValidation";

export type ActionResult<T = unknown> = {
  success: boolean;
  message: string;
  fieldErrors?: Record<string, string[]>;
  data?: T;
};

export async function createProductAction(
  input: unknown
): Promise<ActionResult> {
  try {
    await requireAdmin();

    const parsed = productSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        message: parsed.error.issues[0]?.message || "Invalid product details",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    const product = await createProduct(parsed.data);

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath("/categories");
    revalidatePath("/admin/products");

    return {
      success: true,
      message: "Product created successfully",
      data: product,
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : "";
    if (msg === "UNAUTHORIZED" || msg === "FORBIDDEN") {
      return { success: false, message: "Admin authorization required" };
    }
    return { success: false, message: "Unable to create product" };
  }
}

export async function updateProductAction(
  id: string,
  input: unknown
): Promise<ActionResult> {
  try {
    await requireAdmin();

    if (!isValidUuid(id)) {
      return { success: false, message: "Invalid product ID" };
    }

    const parsed = productSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        message: parsed.error.issues[0]?.message || "Invalid product details",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    const updated = await updateProduct(id, parsed.data);
    if (!updated) {
      return { success: false, message: "Product not found" };
    }

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);
    revalidatePath("/categories");
    revalidatePath("/admin/products");

    return {
      success: true,
      message: "Product updated successfully",
      data: updated,
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : "";
    if (msg === "UNAUTHORIZED" || msg === "FORBIDDEN") {
      return { success: false, message: "Admin authorization required" };
    }
    return { success: false, message: "Unable to update product" };
  }
}

export async function deleteProductAction(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();

    if (!isValidUuid(id)) {
      return { success: false, message: "Invalid product ID" };
    }

    const deleted = await deleteProduct(id);
    if (!deleted) {
      return { success: false, message: "Product not found" };
    }

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);
    revalidatePath("/categories");
    revalidatePath("/admin/products");

    return {
      success: true,
      message: "Product deactivated successfully",
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : "";
    if (msg === "UNAUTHORIZED" || msg === "FORBIDDEN") {
      return { success: false, message: "Admin authorization required" };
    }
    return { success: false, message: "Unable to deactivate product" };
  }
}
