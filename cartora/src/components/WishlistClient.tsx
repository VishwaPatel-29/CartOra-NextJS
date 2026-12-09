"use client";

import { useState } from "react";
import Link from "next/link";
import useCartStore from "@/store/cartStore";
import useWishlistStore from "@/store/wishlistStore";
import AccountNav from "@/components/AccountNav";
import EmptyState from "@/components/EmptyState";
import Toast from "@/components/Toast";
import type { ProductItem } from "@/lib/types";

export default function WishlistClient({
  initialProducts,
}: {
  initialProducts: ProductItem[];
}) {
  const [products, setProducts] = useState<ProductItem[]>(initialProducts);
  const [removingId, setRemovingId] = useState("");
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
  }>({ message: "", type: "success" });

  const addToCart = useCartStore((state) => state.addToCart);
  const toggleWishlist = useWishlistStore((state) => state.toggleWishlist);

  async function handleRemove(productId: string) {
    setRemovingId(productId);
    const res = await toggleWishlist(productId);
    setRemovingId("");

    if (res.ok) {
      setProducts((prev) => prev.filter((item) => item._id !== productId));
      setToast({ message: "Removed from wishlist", type: "success" });
    } else {
      setToast({ message: res.message, type: "error" });
    }
  }

  function handleMoveToCart(product: ProductItem) {
    if ((product.stock ?? 0) < 1) {
      setToast({ message: "This product is currently out of stock.", type: "error" });
      return;
    }
    const ok = addToCart(product, 1);
    if (ok) {
      setToast({ message: `${product.name} added to cart`, type: "success" });
    }
  }

  return (
    <main className="min-h-screen bg-[#faf9f5] py-12">
      <div className="cartora-container max-w-5xl">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[3px] text-[#c49a52]">
              Saved Items
            </p>
            <h1 className="mt-3 text-4xl font-black tracking-[-1px] text-[#173f35]">
              My Wishlist<span className="text-[#c49a52]">.</span>
            </h1>
            <p className="mt-2 text-sm text-[#64748b]">
              Keep track of items you love and add them to your cart whenever
              you are ready.
            </p>
          </div>

          <Link
            href="/products"
            className="rounded-full bg-[#173f35] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#103b2c]"
          >
            Explore Products
          </Link>
        </div>

        <AccountNav />

        {products.length === 0 ? (
          <EmptyState
            icon="♡"
            title="Your wishlist is empty"
            description="Tap the heart icon on any product card or product detail page to save items here for later."
            buttonText="Browse Products"
            buttonLink="/products"
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => {
              const outOfStock = (product.stock ?? 0) <= 0;
              return (
                <article
                  key={product._id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-[#e7e5dc] bg-white shadow-sm"
                >
                  <Link
                    href={`/products/${product._id}`}
                    className="relative aspect-[4/3.5] overflow-hidden bg-[#f2f1ea]"
                  >
                    {product.images?.[0] ? (
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="h-full w-full object-cover transition duration-500 hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-4xl text-[#b6c0b2]">
                        ✧
                      </div>
                    )}
                    {outOfStock && (
                      <span className="absolute left-3 top-3 rounded-full bg-red-600 px-3 py-1 text-xs font-bold text-white">
                        Out of Stock
                      </span>
                    )}
                  </Link>

                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#c49a52]">
                      {product.category}
                    </p>
                    <Link href={`/products/${product._id}`}>
                      <h2 className="mt-1 line-clamp-1 text-lg font-bold text-[#173f35] hover:text-[#c49a52]">
                        {product.name}
                      </h2>
                    </Link>

                    <p className="mt-2 text-lg font-black text-[#173f35]">
                      ₹{Number(product.price).toLocaleString("en-IN")}
                    </p>

                    <div className="mt-auto flex gap-2 pt-5">
                      <button
                        type="button"
                        onClick={() => handleMoveToCart(product)}
                        disabled={outOfStock}
                        className="flex-1 rounded-xl bg-[#173f35] py-2.5 text-xs font-bold text-white transition hover:bg-[#103b2c] disabled:cursor-not-allowed disabled:bg-gray-300"
                      >
                        {outOfStock ? "Unavailable" : "Add to Cart"}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleRemove(product._id)}
                        disabled={removingId === product._id}
                        className="rounded-xl border border-red-200 px-3.5 py-2.5 text-xs font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                      >
                        {removingId === product._id ? "..." : "Remove"}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: "", type: "success" })}
      />
    </main>
  );
}
