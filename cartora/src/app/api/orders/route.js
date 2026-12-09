import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/auth-helpers";
import { createOrder, getOrders } from "@/lib/services/orderService";
import { shippingAddressSchema } from "@/lib/validations/checkoutValidation";

export async function POST(request) {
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

    const parsed = shippingAddressSchema.safeParse(body.shippingAddress || {});
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message:
            parsed.error.issues[0]?.message ||
            "Complete shipping address is required",
        },
        { status: 400 }
      );
    }

    const order = await createOrder(user.id, parsed.data);

    revalidatePath("/orders");
    revalidatePath("/products");
    revalidatePath("/admin");
    revalidatePath("/admin/orders");

    return NextResponse.json(
      {
        success: true,
        message: "Order placed successfully",
        order,
      },
      { status: 201 }
    );
  } catch (error) {
    const status =
      error.message === "UNAUTHORIZED"
        ? 401
        : error.message === "CART_EMPTY"
          ? 400
          : error.message === "PRODUCT_NOT_FOUND"
            ? 404
            : error.message === "INSUFFICIENT_STOCK"
              ? 400
              : 500;

    return NextResponse.json(
      {
        success: false,
        message: status === 500 ? "Failed to place order" : error.message,
      },
      { status }
    );
  }
}

export async function GET(request) {
  try {
    const user = await requireAuth();
    const { searchParams } = new URL(request.url);

    const statusFilter = searchParams.get("status") || "ALL";
    const search = searchParams.get("search")?.trim() || "";
    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const limitParam = searchParams.get("limit");
    const limit = limitParam ? Math.max(1, Number(limitParam)) : 0;

    const result = await getOrders({
      user,
      statusFilter,
      search,
      page,
      limit,
    });

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (error) {
    console.error("Get orders error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error.message === "UNAUTHORIZED"
            ? "UNAUTHORIZED"
            : "Unable to fetch orders",
      },
      {
        status: error.message === "UNAUTHORIZED" ? 401 : 500,
      }
    );
  }
}
