"use client";

import Link from "next/link";
import { useState } from "react";
import { useSession } from "next-auth/react";
import useCartStore from "@/store/cartStore";
import useWishlistStore from "@/store/wishlistStore";
import type { ProductItem } from "@/lib/types";
import Toast from "@/components/Toast";

export default function ProductCard({ product }: { product: ProductItem }) {
  const { status: sessionStatus } = useSession();
  const addToCart = useCartStore((state) => state.addToCart);
  const wishlistIds = useWishlistStore((state) => state.productIds);
  const toggleWishlist = useWishlistStore((state) => state.toggleWishlist);

  const [added, setAdded] = useState(false);
  const [wishlistBusy, setWishlistBusy] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
  }>({ message: "", type: "info" });

  const isWishlisted = wishlistIds.includes(product._id);
  const outOfStock = (product.stock ?? 0) <= 0;
  const lowStock = !outOfStock && product.stock <= 5;

  function handleAddToCart(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    e.stopPropagation();

    if (outOfStock) return;

    const ok = addToCart(product, 1);
    if (ok) {
      setAdded(true);
      setTimeout(() => setAdded(false), 1600);
    }
  }

  async function handleWishlistClick(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    e.stopPropagation();
    if (wishlistBusy) return;

    if (sessionStatus !== "authenticated") {
      setToast({
        message: "Please sign in to save items to your wishlist.",
        type: "info",
      });
      return;
    }

    setWishlistBusy(true);
    const result = await toggleWishlist(product._id);
    setWishlistBusy(false);

    setToast({
      message: result.message,
      type: result.ok ? "success" : "info",
    });
  }

  return (
    <>
      <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#e7e5dc] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#173f35]/8">
        <div className="relative aspect-[4/4.3] overflow-hidden bg-[#f2f1ea]">
          <Link
            href={`/products/${product._id}`}
            className="block h-full w-full"
            aria-label={`View ${product.name}`}
          >
            {product.images?.[0] ? (
              <img
                src={product.images[0]}
                alt={product.name}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-4xl text-[#b6c0b2]">
                ✧
              </div>
            )}
          </Link>

          <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#173f35] backdrop-blur">
            {product.category || "Collection"}
          </span>

          <button
            type="button"
            onClick={handleWishlistClick}
            disabled={wishlistBusy}
            aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
            className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full text-lg shadow-sm transition hover:scale-110 ${
              isWishlisted
                ? "bg-[#173f35] text-white"
                : "bg-white/95 text-[#173f35] hover:bg-white"
            }`}
          >
            {isWishlisted ? "♥" : "♡"}
          </button>

          {outOfStock ? (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/35">
              <span className="rounded-full bg-white px-4 py-1.5 text-xs font-bold text-red-700 shadow">
                Out of Stock
              </span>
            </div>
          ) : (
            lowStock && (
              <span className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-amber-100/95 px-3 py-1 text-[10px] font-bold text-amber-800">
                Only {product.stock} left
              </span>
            )
          )}
        </div>

        <div className="flex flex-1 flex-col p-4 sm:p-5">
          {product.brand && (
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#c49a52]">
              {product.brand}
            </p>
          )}

          <Link href={`/products/${product._id}`} className="mt-1">
            <h3 className="line-clamp-1 text-base font-bold text-[#17251c] transition group-hover:text-[#173f35]">
              {product.name}
            </h3>
          </Link>

          <div className="mt-2.5 flex items-center justify-between gap-2">
            <p className="text-lg font-extrabold text-[#173f35]">
              ₹{Number(product.price || 0).toLocaleString("en-IN")}
            </p>

            <div className="flex items-center gap-1 text-xs font-medium text-[#64748b]">
              <span className="text-[#c49a52]">★</span>
              <span>
                {product.numReviews
                  ? `${Number(product.averageRating || 0).toFixed(1)} (${product.numReviews})`
                  : "New"}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={outOfStock}
            className={`mt-4 w-full rounded-xl py-2.5 text-xs font-bold transition sm:text-sm ${
              outOfStock
                ? "cursor-not-allowed bg-gray-100 text-gray-400"
                : added
                  ? "bg-[#24845b] text-white"
                  : "bg-[#e8f0e9] text-[#173f35] hover:bg-[#173f35] hover:text-white"
            }`}
          >
            {outOfStock
              ? "Unavailable"
              : added
                ? "Added to Cart ✓"
                : "Add to Cart"}
          </button>
        </div>
      </article>

      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: "", type: "info" })}
      />
    </>
  );
}
