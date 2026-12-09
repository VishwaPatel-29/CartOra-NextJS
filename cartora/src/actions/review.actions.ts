"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/auth-helpers";
import { getSupabaseAdmin, isValidUuid } from "@/lib/supabase";
import { mapReview } from "@/lib/mappers";
import { reviewSchema } from "@/lib/validations/checkoutValidation";

export type ReviewActionResult<T = unknown> = {
  success: boolean;
  message: string;
  fieldErrors?: Record<string, string[]>;
  data?: T;
};

async function findDeliveredOrderId(userId: string, productId: string) {
  const supabase = getSupabaseAdmin();
  const { data: orderItems, error } = await supabase
    .from("order_items")
    .select("order_id, orders!inner(id, user_id, status)")
    .eq("product_id", productId)
    .eq("orders.user_id", userId)
    .eq("orders.status", "DELIVERED")
    .limit(1);

  if (error) throw new Error(error.message);
  return orderItems?.[0]?.order_id || null;
}

export async function submitReviewAction(
  productId: string,
  input: unknown
): Promise<ReviewActionResult> {
  try {
    const user = await requireAuth();

    if (!isValidUuid(productId)) {
      return { success: false, message: "Invalid product ID" };
    }

    const parsed = reviewSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        message: parsed.error.issues[0]?.message || "Invalid review details",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    const supabase = getSupabaseAdmin();
    const { data: product } = await supabase
      .from("products")
      .select("id, is_active")
      .eq("id", productId)
      .maybeSingle();

    if (!product || !product.is_active) {
      return { success: false, message: "Product not found" };
    }

    const deliveredOrderId = await findDeliveredOrderId(user.id, productId);
    if (!deliveredOrderId) {
      return {
        success: false,
        message: "Only customers with a delivered order can review this product",
      };
    }

    const { data: existingReview } = await supabase
      .from("reviews")
      .select("id")
      .eq("user_id", user.id)
      .eq("product_id", productId)
      .maybeSingle();

    if (existingReview) {
      return {
        success: false,
        message: "You have already reviewed this product",
      };
    }

    const { data: created, error: insertError } = await supabase
      .from("reviews")
      .insert({
        user_id: user.id,
        product_id: productId,
        order_id: deliveredOrderId,
        rating: parsed.data.rating,
        comment: parsed.data.comment,
      })
      .select("*, profiles(id, name, image)")
      .single();

    if (insertError) {
      if (insertError.code === "23505") {
        return {
          success: false,
          message: "You have already reviewed this product",
        };
      }
      throw new Error(insertError.message);
    }

    const { error: rpcError } = await supabase.rpc(
      "recalculate_product_rating",
      { p_product_id: productId }
    );
    if (rpcError) throw new Error(rpcError.message);

    revalidatePath(`/products/${productId}`);
    revalidatePath("/products");
    revalidatePath("/");

    return {
      success: true,
      message: "Review submitted successfully",
      data: mapReview(created),
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : "";
    if (msg === "UNAUTHORIZED") {
      return { success: false, message: "Please login first" };
    }
    return { success: false, message: "Unable to submit review" };
  }
}

export async function updateReviewAction(
  productId: string,
  input: unknown
): Promise<ReviewActionResult> {
  try {
    const user = await requireAuth();

    if (!isValidUuid(productId)) {
      return { success: false, message: "Invalid product ID" };
    }

    const parsed = reviewSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        message: parsed.error.issues[0]?.message || "Invalid review details",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    const supabase = getSupabaseAdmin();
    const { data: updated, error: updateError } = await supabase
      .from("reviews")
      .update({
        rating: parsed.data.rating,
        comment: parsed.data.comment,
      })
      .eq("product_id", productId)
      .eq("user_id", user.id)
      .select("*, profiles(id, name, image)")
      .maybeSingle();

    if (updateError) throw new Error(updateError.message);
    if (!updated) {
      return { success: false, message: "Your review was not found" };
    }

    const { error: rpcError } = await supabase.rpc(
      "recalculate_product_rating",
      { p_product_id: productId }
    );
    if (rpcError) throw new Error(rpcError.message);

    revalidatePath(`/products/${productId}`);
    revalidatePath("/products");
    revalidatePath("/");

    return {
      success: true,
      message: "Review updated successfully",
      data: mapReview(updated),
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : "";
    if (msg === "UNAUTHORIZED") {
      return { success: false, message: "Please login first" };
    }
    return { success: false, message: "Unable to update review" };
  }
}

export async function deleteReviewAction(
  productId: string
): Promise<ReviewActionResult> {
  try {
    const user = await requireAuth();

    if (!isValidUuid(productId)) {
      return { success: false, message: "Invalid product ID" };
    }

    const supabase = getSupabaseAdmin();
    const { data: deleted, error: deleteError } = await supabase
      .from("reviews")
      .delete()
      .eq("product_id", productId)
      .eq("user_id", user.id)
      .select("id")
      .maybeSingle();

    if (deleteError) throw new Error(deleteError.message);
    if (!deleted) {
      return { success: false, message: "Your review was not found" };
    }

    const { error: rpcError } = await supabase.rpc(
      "recalculate_product_rating",
      { p_product_id: productId }
    );
    if (rpcError) throw new Error(rpcError.message);

    revalidatePath(`/products/${productId}`);
    revalidatePath("/products");
    revalidatePath("/");

    return {
      success: true,
      message: "Review deleted successfully",
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : "";
    if (msg === "UNAUTHORIZED") {
      return { success: false, message: "Please login first" };
    }
    return { success: false, message: "Unable to delete review" };
  }
}
