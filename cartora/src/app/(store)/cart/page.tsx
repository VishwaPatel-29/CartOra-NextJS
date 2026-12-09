"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import useCartStore from "@/store/cartStore";
import {
  calculateShippingFee,
  FREE_SHIPPING_THRESHOLD,
} from "@/lib/orderTransitions";
import ConfirmModal from "@/components/ConfirmModal";
import EmptyState from "@/components/EmptyState";

export default function CartPage() {
  const router = useRouter();

  const hasHydrated = useCartStore((state) => state.hasHydrated);
  const items = useCartStore((state) => state.items);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeFromCart = useCartStore((state) => state.removeFromCart);
  const clearCart = useCartStore((state) => state.clearCart);

  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const subtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );
  const totalItems = items.reduce((total, item) => total + item.quantity, 0);
  const shippingFee = calculateShippingFee(subtotal);
  const finalTotal = subtotal + shippingFee;

  const formatPrice = (price: number) =>
    `₹${Number(price || 0).toLocaleString("en-IN")}`;

  if (!hasHydrated) {
    return (
      <main className="min-h-[70vh] bg-[#faf9f5] py-16">
        <div className="cartora-container animate-pulse space-y-4">
          <div className="h-10 w-56 rounded-xl bg-[#e7e5dc]" />
          <div className="h-64 rounded-3xl bg-white" />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#faf9f5] pb-20">
      <section className="border-b border-[#e7e5dc] bg-[#f0f1e9]">
        <div className="cartora-container py-12">
          <p className="text-xs font-bold uppercase tracking-[3px] text-[#c49a52]">
            Your Selection
          </p>

          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-4xl font-black tracking-[-1.5px] text-[#173f35] sm:text-5xl">
                Shopping Cart<span className="text-[#c49a52]">.</span>
              </h1>
              <p className="mt-2 text-sm text-[#64748b]">
                Review your items and quantities before checkout.
              </p>
            </div>

            <Link
              href="/products"
              className="rounded-full border border-[#173f35]/30 bg-white px-6 py-2.5 text-sm font-bold text-[#173f35] transition hover:border-[#173f35]"
            >
              &larr; Continue Shopping
            </Link>
          </div>
        </div>
      </section>

      <section className="cartora-container grid gap-8 py-12 lg:grid-cols-[1fr_380px]">
        {/* Cart Items */}
        <div>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-black text-[#173f35]">Cart Items</h2>
              <span className="rounded-full bg-[#e8f0e9] px-3.5 py-1 text-xs font-bold text-[#173f35]">
                {totalItems} {totalItems === 1 ? "item" : "items"}
              </span>
            </div>

            {items.length > 0 && (
              <button
                type="button"
                onClick={() => setConfirmClearOpen(true)}
                className="text-xs font-bold text-red-600 hover:underline"
              >
                Clear Cart
              </button>
            )}
          </div>

          {items.length === 0 ? (
            <EmptyState
              icon="♡"
              title="Your cart is empty"
              description="You haven't added any products yet. Browse our catalog to find something you'll love."
              buttonText="Browse Products"
              buttonLink="/products"
            />
          ) : (
            <div className="space-y-4">
              {items.map((item) => {
                const key = `${item._id}::${item.variant || ""}`;
                return (
                  <article
                    key={key}
                    className="flex flex-col gap-5 rounded-3xl border border-[#e7e5dc] bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:p-5"
                  >
                    <Link
                      href={`/products/${item._id}`}
                      className="shrink-0 overflow-hidden rounded-2xl bg-[#f2f1ea] sm:w-[135px]"
                    >
                      {item.images?.[0] ? (
                        <img
                          src={item.images[0]}
                          alt={item.name}
                          className="aspect-square w-full object-cover transition duration-300 hover:scale-105"
                        />
                      ) : (
                        <div className="flex aspect-square items-center justify-center text-4xl text-[#b6c0b2]">
                          ✧
                        </div>
                      )}
                    </Link>

                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#c49a52]">
                        {item.category || "Cartora"}
                      </p>

                      <Link
                        href={`/products/${item._id}`}
                        className="mt-1 block truncate text-lg font-bold text-[#173f35] hover:text-[#c49a52]"
                      >
                        {item.name}
                      </Link>

                      {item.variant && (
                        <p className="mt-1 text-xs font-medium text-[#64748b]">
                          {item.variant}
                        </p>
                      )}

                      <p className="mt-1.5 text-sm text-[#64748b]">
                        {formatPrice(item.price)} each &middot;{" "}
                        <span className="text-xs">
                          {item.stock} available in stock
                        </span>
                      </p>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center rounded-full border border-[#e7e5dc]">
                          <button
                            type="button"
                            aria-label="Decrease quantity"
                            onClick={() =>
                              updateQuantity(
                                item._id,
                                item.quantity - 1,
                                item.variant || ""
                              )
                            }
                            disabled={item.quantity <= 1}
                            className="h-9 w-9 text-lg text-[#173f35] disabled:opacity-30"
                          >
                            −
                          </button>

                          <span className="w-9 text-center text-sm font-bold text-[#173f35]">
                            {item.quantity}
                          </span>

                          <button
                            type="button"
                            aria-label="Increase quantity"
                            onClick={() =>
                              updateQuantity(
                                item._id,
                                item.quantity + 1,
                                item.variant || ""
                              )
                            }
                            disabled={item.quantity >= item.stock}
                            className="h-9 w-9 text-lg text-[#173f35] disabled:opacity-30"
                          >
                            +
                          </button>
                        </div>

                        <p className="text-lg font-black text-[#173f35]">
                          {formatPrice(item.price * item.quantity)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          removeFromCart(item._id, item.variant || "")
                        }
                        className="mt-3 text-xs font-bold text-red-600 hover:underline"
                      >
                        Remove Item
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Summary */}
        <aside className="h-fit rounded-3xl border border-[#e7e5dc] bg-white p-6 shadow-sm lg:sticky lg:top-24">
          <p className="text-xs font-bold uppercase tracking-[3px] text-[#c49a52]">
            Order Overview
          </p>
          <h2 className="mt-2 text-2xl font-black text-[#173f35]">
            Cart Summary
          </h2>

          <div className="mt-6 space-y-4 border-b border-[#f0eee6] pb-6 text-sm">
            <div className="flex justify-between text-[#64748b]">
              <span>Subtotal ({totalItems} items)</span>
              <span className="font-semibold text-[#173f35]">
                {formatPrice(subtotal)}
              </span>
            </div>

            <div className="flex justify-between text-[#64748b]">
              <span>Shipping Fee</span>
              <span className="font-semibold text-[#24845b]">
                {items.length === 0
                  ? "—"
                  : shippingFee === 0
                    ? "FREE"
                    : formatPrice(shippingFee)}
              </span>
            </div>

            <div className="flex justify-between text-[#64748b]">
              <span>Payment Method</span>
              <span className="font-semibold text-[#173f35]">
                Cash on Delivery
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between py-6">
            <span className="text-base font-bold text-[#173f35]">
              Estimated Total
            </span>
            <span className="text-2xl font-black text-[#173f35]">
              {formatPrice(finalTotal)}
            </span>
          </div>

          <button
            type="button"
            onClick={() => router.push("/checkout")}
            disabled={items.length === 0}
            className="w-full rounded-full bg-[#173f35] py-4 text-sm font-bold text-white shadow-lg shadow-[#173f35]/15 transition hover:bg-[#103b2c] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Proceed to Checkout &rarr;
          </button>

          <div className="mt-5 rounded-2xl bg-[#e8f0e9] p-4">
            <p className="text-xs font-bold text-[#173f35]">
              {subtotal >= FREE_SHIPPING_THRESHOLD
                ? "You unlocked FREE delivery!"
                : `Free shipping on orders ₹${FREE_SHIPPING_THRESHOLD}+`}
            </p>
            <p className="mt-1 text-xs leading-5 text-[#64748b]">
              Final prices and stock are verified on the server at checkout.
            </p>
          </div>
        </aside>
      </section>

      <ConfirmModal
        open={confirmClearOpen}
        title="Clear Shopping Cart"
        message="Are you sure you want to remove all items from your shopping cart?"
        confirmText="Clear Cart"
        onConfirm={() => {
          clearCart();
          setConfirmClearOpen(false);
        }}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </main>
  );
}
