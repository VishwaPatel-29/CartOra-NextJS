import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

import { getSupabaseAdmin, isValidUuid } from "@/lib/supabase";
import { mapReview } from "@/lib/mappers";
import { getVerifiedSessionUser, requireAuth } from "@/lib/auth-helpers";
import { reviewSchema } from "@/lib/validations/checkoutValidation";

async function findDeliveredOrderForProduct(supabase, userId, productId) {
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

export async function GET(request, { params }) {
  try {
    const { id } = await params;

    if (!isValidUuid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid product ID" },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    const { data: rows, error } = await supabase
      .from("reviews")
      .select("*, profiles(id, name, image)")
      .eq("product_id", id)
      .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);

    const reviews = (rows || []).map(mapReview);
    const user = await getVerifiedSessionUser();

    let canReview = false;
    let myReview = null;

    if (user) {
      myReview = reviews.find((r) => r.user?._id === user.id) || null;
      if (!myReview) {
        const deliveredOrderId = await findDeliveredOrderForProduct(
          supabase,
          user.id,
          id
        );
        canReview = Boolean(deliveredOrderId);
      }
    }

    return NextResponse.json({
      success: true,
      reviews,
      canReview,
      myReview,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Failed to fetch reviews" },
      { status: 500 }
    );
  }
}

export async function POST(request, { params }) {
  try {
    const user = await requireAuth();
    const { id } = await params;

    if (!isValidUuid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid product ID" },
        { status: 400 }
      );
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Malformed JSON request body" },
        { status: 400 }
      );
    }

    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: parsed.error.issues[0]?.message || "Invalid review details",
        },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();

    const { data: product, error: prodError } = await supabase
      .from("products")
      .select("id, is_active")
      .eq("id", id)
      .maybeSingle();

    if (prodError) throw new Error(prodError.message);
    if (!product || !product.is_active) {
      return NextResponse.json(
        { success: false, message: "Product not found" },
        { status: 404 }
      );
    }

    const deliveredOrderId = await findDeliveredOrderForProduct(
      supabase,
      user.id,
      id
    );

    if (!deliveredOrderId) {
      return NextResponse.json(
        {
          success: false,
          message: "Only customers with a delivered order can review this product",
        },
        { status: 403 }
      );
    }

    const { data: existingReview } = await supabase
      .from("reviews")
      .select("id")
      .eq("user_id", user.id)
      .eq("product_id", id)
      .maybeSingle();

    if (existingReview) {
      return NextResponse.json(
        { success: false, message: "You have already reviewed this product" },
        { status: 409 }
      );
    }

    const { data: created, error: insertError } = await supabase
      .from("reviews")
      .insert({
        user_id: user.id,
        product_id: id,
        order_id: deliveredOrderId,
        rating: parsed.data.rating,
        comment: parsed.data.comment,
      })
      .select("*, profiles(id, name, image)")
      .single();

    if (insertError) {
      if (insertError.code === "23505") {
        return NextResponse.json(
          { success: false, message: "You have already reviewed this product" },
          { status: 409 }
        );
      }
      throw new Error(insertError.message);
    }

    const { error: rpcError } = await supabase.rpc("recalculate_product_rating", {
      p_product_id: id,
    });
    if (rpcError) throw new Error(rpcError.message);

    revalidatePath(`/products/${id}`);
    revalidatePath("/products");
    revalidatePath("/");

    return NextResponse.json(
      {
        success: true,
        message: "Review submitted successfully",
        review: mapReview(created),
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message:
          error.message === "UNAUTHORIZED"
            ? "Please login first"
            : "Failed to submit review",
      },
      { status: error.message === "UNAUTHORIZED" ? 401 : 500 }
    );
  }
}

export async function PUT(request, { params }) {
  try {
    const user = await requireAuth();
    const { id } = await params;

    if (!isValidUuid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid product ID" },
        { status: 400 }
      );
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Malformed JSON request body" },
        { status: 400 }
      );
    }

    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: parsed.error.issues[0]?.message || "Invalid review details",
        },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();

    const { data: updated, error: updateError } = await supabase
      .from("reviews")
      .update({
        rating: parsed.data.rating,
        comment: parsed.data.comment,
      })
      .eq("product_id", id)
      .eq("user_id", user.id)
      .select("*, profiles(id, name, image)")
      .maybeSingle();

    if (updateError) throw new Error(updateError.message);
    if (!updated) {
      return NextResponse.json(
        { success: false, message: "Your review was not found" },
        { status: 404 }
      );
    }

    const { error: rpcError } = await supabase.rpc("recalculate_product_rating", {
      p_product_id: id,
    });
    if (rpcError) throw new Error(rpcError.message);

    revalidatePath(`/products/${id}`);
    revalidatePath("/products");
    revalidatePath("/");

    return NextResponse.json({
      success: true,
      message: "Review updated successfully",
      review: mapReview(updated),
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message:
          error.message === "UNAUTHORIZED"
            ? "Please login first"
            : "Failed to update review",
      },
      { status: error.message === "UNAUTHORIZED" ? 401 : 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    const user = await requireAuth();
    const { id } = await params;

    if (!isValidUuid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid product ID" },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();

    const { data: deleted, error: deleteError } = await supabase
      .from("reviews")
      .delete()
      .eq("product_id", id)
      .eq("user_id", user.id)
      .select("id")
      .maybeSingle();

    if (deleteError) throw new Error(deleteError.message);
    if (!deleted) {
      return NextResponse.json(
        { success: false, message: "Your review was not found" },
        { status: 404 }
      );
    }

    const { error: rpcError } = await supabase.rpc("recalculate_product_rating", {
      p_product_id: id,
    });
    if (rpcError) throw new Error(rpcError.message);

    revalidatePath(`/products/${id}`);
    revalidatePath("/products");
    revalidatePath("/");

    return NextResponse.json({
      success: true,
      message: "Review deleted successfully",
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message:
          error.message === "UNAUTHORIZED"
            ? "Please login first"
            : "Failed to delete review",
      },
      { status: error.message === "UNAUTHORIZED" ? 401 : 500 }
    );
  }
}
