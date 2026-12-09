import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth-helpers";
import { getCart, updateCart, mergeCart } from "@/lib/services/cartService";

export async function GET() {
  try {
    const user = await requireAuth();
    const cart = await getCart(user.id);

    return NextResponse.json({
      success: true,
      cart,
    });
  } catch (error) {
    const status = error.message === "UNAUTHORIZED" ? 401 : 500;

    return NextResponse.json(
      {
        success: false,
        message: status === 500 ? "Failed to fetch cart" : error.message,
      },
      { status }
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

    if (!Array.isArray(body.items)) {
      return NextResponse.json(
        { success: false, message: "Items must be an array" },
        { status: 400 }
      );
    }

    const cart = body.merge
      ? await mergeCart(user.id, body.items)
      : await updateCart(user.id, body.items);

    return NextResponse.json({
      success: true,
      message: "Cart updated successfully",
      cart,
    });
  } catch (error) {
    const status =
      error.message === "UNAUTHORIZED"
        ? 401
        : error.message === "PRODUCT_NOT_FOUND"
          ? 404
          : error.message === "INVALID_QUANTITY"
            ? 400
            : 500;

    return NextResponse.json(
      {
        success: false,
        message: status === 500 ? "Failed to update cart" : error.message,
      },
      { status }
    );
  }
}
