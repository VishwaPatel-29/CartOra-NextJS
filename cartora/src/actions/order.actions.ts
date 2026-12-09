"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/auth-helpers";
import { isValidUuid } from "@/lib/supabase";
import { createOrder, updateOrderStatus } from "@/lib/services/orderService";
import { shippingAddressSchema } from "@/lib/validations/checkoutValidation";

export async function placeOrderAction(shippingAddress: unknown) {
  try {
    const user = await requireAuth();
    const parsed = shippingAddressSchema.safeParse(shippingAddress);

    if (!parsed.success) {
      return {
        success: false,
        message:
          parsed.error.issues[0]?.message ||
          "Complete shipping address is required",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    const order = await createOrder(user.id, parsed.data);

    revalidatePath("/orders");
    revalidatePath("/products");
    revalidatePath("/admin");
    revalidatePath("/admin/orders");

    return {
      success: true,
      message: "Order placed successfully",
      order,
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : "";
    const map: Record<string, string> = {
      UNAUTHORIZED: "Please sign in to place an order",
      CART_EMPTY: "Your cart is empty",
      PRODUCT_NOT_FOUND: "One or more products are no longer available",
      INSUFFICIENT_STOCK: "Requested quantity exceeds available stock",
    };
    return {
      success: false,
      message: map[msg] || "Unable to place order",
    };
  }
}

export async function updateOrderStatusAction(
  orderId: string,
  newStatus: string,
  note = ""
) {
  try {
    const user = await requireAuth();

    if (!isValidUuid(orderId)) {
      return { success: false, message: "Invalid order ID" };
    }

    const order = await updateOrderStatus(orderId, newStatus, user, note);

    revalidatePath("/orders");
    revalidatePath(`/orders/${orderId}`);
    revalidatePath("/products");
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${orderId}`);

    return {
      success: true,
      message: "Order status updated successfully",
      order,
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : "";
    const map: Record<string, string> = {
      UNAUTHORIZED: "Authentication required",
      FORBIDDEN: "You are not authorized to perform this action",
      ORDER_NOT_FOUND: "Order not found",
      INVALID_STATUS_CHANGE: "This order status transition is not allowed",
      RETURN_PERIOD_EXPIRED: "The 7-day return window has expired",
      DELIVERY_DATE_MISSING: "Order delivery date is missing",
      REASON_REQUIRED: "A reason is required for this status update",
    };
    return {
      success: false,
      message: map[msg] || "Unable to update order status",
    };
  }
}
