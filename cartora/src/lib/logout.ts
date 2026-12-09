"use client";

import { signOut } from "next-auth/react";
import useCartStore from "@/store/cartStore";
import useWishlistStore from "@/store/wishlistStore";

export async function performLogout(callbackUrl = "/") {
  useCartStore.getState().resetLocalCart();
  useWishlistStore.getState().clearLocalWishlist();
  await signOut({ callbackUrl });
}
