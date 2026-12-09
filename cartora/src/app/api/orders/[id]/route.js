import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

import { requireAuth } from "@/lib/auth-helpers";
import { isValidUuid } from "@/lib/supabase";
import { getOrderById, updateOrderStatus } from "@/lib/services/orderService";

export async function GET(request, { params }) {
  try {
    const user = await requireAuth();
    const { id } = await params;

    if (!isValidUuid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid order ID" },
        { status: 400 }
      );
    }

    const order = await getOrderById(id, user);

    if (!order) {
      return NextResponse.json(
        { success: false, message: "Order not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      order,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message:
          error.message === "UNAUTHORIZED"
            ? "UNAUTHORIZED"
            : "Unable to fetch order",
      },
      { status: error.message === "UNAUTHORIZED" ? 401 : 500 }
    );
  }
}

export async function PATCH(request, { params }) {
  try {
    const user = await requireAuth();
    const { id } = await params;

    if (!isValidUuid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid order ID" },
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

    if (typeof body.status !== "string" || !body.status.trim()) {
      return NextResponse.json(
        { success: false, message: "Order status is required" },
        { status: 400 }
      );
    }

    const note = (body.note || body.reason || "").toString();
    const order = await updateOrderStatus(id, body.status.trim(), user, note);

    revalidatePath("/orders");
    revalidatePath(`/orders/${id}`);
    revalidatePath("/products");
    revalidatePath("/admin");
    revalidatePath("/admin/orders");

    return NextResponse.json({
      success: true,
      message: "Order status updated successfully",
      order,
    });
  } catch (error) {
    const status =
      error.message === "UNAUTHORIZED"
        ? 401
        : error.message === "FORBIDDEN"
          ? 403
          : error.message === "ORDER_NOT_FOUND"
            ? 404
            : error.message === "INVALID_STATUS_CHANGE"
              ? 409
              : error.message === "RETURN_PERIOD_EXPIRED" ||
                  error.message === "DELIVERY_DATE_MISSING" ||
                  error.message === "REASON_REQUIRED"
                ? 400
                : 500;

    const messageMap = {
      REASON_REQUIRED: "A reason is required for this status update",
      INVALID_STATUS_CHANGE: "This order status transition is not allowed",
      RETURN_PERIOD_EXPIRED:
        "The 7-day return window has expired for this order",
      DELIVERY_DATE_MISSING: "Order delivery date is missing",
      ORDER_NOT_FOUND: "Order not found",
      FORBIDDEN: "You are not authorized to perform this action",
      UNAUTHORIZED: "Authentication required",
    };

    return NextResponse.json(
      {
        success: false,
        message: messageMap[error.message] || "Failed to update order status",
      },
      { status }
    );
  }
}
