import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth-helpers";
import {
  getWishlist,
  updateWishlist,
} from "@/lib/services/wishlistService";

export async function GET() {
  try {
    const user = await requireAuth();
    const wishlist = await getWishlist(user.id);

    return NextResponse.json({
      success: true,
      wishlist,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message:
          error.message === "UNAUTHORIZED"
            ? "UNAUTHORIZED"
            : "Failed to load wishlist",
      },
      { status: error.message === "UNAUTHORIZED" ? 401 : 500 }
    );
  }
}

export async function PUT(request) {
  try {
    const user = await requireAuth();

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Malformed JSON request body" },
        { status: 400 }
      );
    }

    const { productId, action } = body;

    if (!productId || !["add", "remove"].includes(action)) {
      return NextResponse.json(
        { success: false, message: "Invalid wishlist request" },
        { status: 400 }
      );
    }

    const wishlist = await updateWishlist(user.id, productId, action);

    return NextResponse.json({
      success: true,
      message: "Wishlist updated",
      wishlist,
    });
  } catch (error) {
    const status =
      error.message === "UNAUTHORIZED"
        ? 401
        : error.message === "INVALID_PRODUCT_ID"
          ? 400
          : error.message === "PRODUCT_NOT_FOUND"
            ? 404
            : 500;

    return NextResponse.json(
      {
        success: false,
        message: status === 500 ? "Failed to update wishlist" : error.message,
      },
      { status }
    );
  }
}
