import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getSupabaseAdmin, isValidUuid } from "@/lib/supabase";
import { requireAdmin } from "@/lib/auth-helpers";

export async function GET() {
  try {
    await requireAdmin();
    const supabase = getSupabaseAdmin();

    const { data: rows, error } = await supabase
      .from("reviews")
      .select(
        "id, rating, comment, created_at, product_id, profiles(id, name, email), products(id, name, images, category)"
      )
      .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);

    const reviews = (rows || []).map((row) => ({
      _id: row.id,
      id: row.id,
      rating: Number(row.rating),
      comment: row.comment || "",
      createdAt: row.created_at,
      user: row.profiles
        ? {
            _id: row.profiles.id,
            name: row.profiles.name,
            email: row.profiles.email,
          }
        : undefined,
      product: row.products
        ? {
            _id: row.products.id,
            name: row.products.name,
            images: row.products.images || [],
            category: row.products.category,
          }
        : undefined,
    }));

    return NextResponse.json({ success: true, reviews });
  } catch (error) {
    const status =
      error.message === "UNAUTHORIZED"
        ? 401
        : error.message === "FORBIDDEN"
          ? 403
          : 500;

    return NextResponse.json(
      {
        success: false,
        message: status === 500 ? "Failed to load reviews" : error.message,
      },
      { status }
    );
  }
}

export async function DELETE(request) {
  try {
    await requireAdmin();
    const supabase = getSupabaseAdmin();

    const { searchParams } = new URL(request.url);
    const reviewId = searchParams.get("reviewId");

    if (!reviewId || !isValidUuid(reviewId)) {
      return NextResponse.json(
        { success: false, message: "Invalid review ID" },
        { status: 400 }
      );
    }

    const { data: deleted, error: deleteError } = await supabase
      .from("reviews")
      .delete()
      .eq("id", reviewId)
      .select("id, product_id")
      .maybeSingle();

    if (deleteError) throw new Error(deleteError.message);
    if (!deleted) {
      return NextResponse.json(
        { success: false, message: "Review not found" },
        { status: 404 }
      );
    }

    const { error: rpcError } = await supabase.rpc("recalculate_product_rating", {
      p_product_id: deleted.product_id,
    });
    if (rpcError) throw new Error(rpcError.message);

    revalidatePath(`/products/${deleted.product_id}`);
    revalidatePath("/products");

    return NextResponse.json({
      success: true,
      message: "Review deleted",
    });
  } catch (error) {
    const status =
      error.message === "UNAUTHORIZED"
        ? 401
        : error.message === "FORBIDDEN"
          ? 403
          : 500;

    return NextResponse.json(
      {
        success: false,
        message: status === 500 ? "Failed to delete review" : error.message,
      },
      { status }
    );
  }
}
