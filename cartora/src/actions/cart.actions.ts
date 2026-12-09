"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/auth-helpers";
import { mergeCart, updateCart } from "@/lib/services/cartService";

export async function syncCartAction(
  items: { product?: string; productId?: string; variant?: string; quantity: number }[],
  merge = false
) {
  try {
    const user = await requireAuth();
    const cart = merge
      ? await mergeCart(user.id, items)
      : await updateCart(user.id, items);

    revalidatePath("/cart");
    revalidatePath("/checkout");

    return {
      success: true,
      message: "Cart synchronized",
      cart,
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : "";
    return {
      success: false,
      message:
        msg === "UNAUTHORIZED"
          ? "Authentication required"
          : "Unable to synchronize cart",
    };
  }
}
