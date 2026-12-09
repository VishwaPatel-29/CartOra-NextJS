import { redirect } from "next/navigation";
import { getVerifiedSessionUser } from "@/lib/auth-helpers";
import { getWishlist } from "@/lib/services/wishlistService";
import WishlistClient from "@/components/WishlistClient";

export const dynamic = "force-dynamic";

export default async function WishlistPage() {
  const user = await getVerifiedSessionUser();

  if (!user) {
    redirect("/login?callbackUrl=/wishlist");
  }

  let initialProducts = [];
  try {
    const wishlist = await getWishlist(user.id);
    initialProducts = JSON.parse(JSON.stringify(wishlist?.products || []));
  } catch (error) {
    console.error("Wishlist page load error:", error);
  }

  return <WishlistClient initialProducts={initialProducts} />;
}
