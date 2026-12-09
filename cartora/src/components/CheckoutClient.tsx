"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import useCartStore from "@/store/cartStore";
import { shippingAddressSchema } from "@/lib/validations/checkoutValidation";
import {
  calculateShippingFee,
  FREE_SHIPPING_THRESHOLD,
} from "@/lib/orderTransitions";
import EmptyState from "@/components/EmptyState";

type ShippingFormValues = z.infer<typeof shippingAddressSchema>;

export default function CheckoutClient({
  userName,
}: {
  userName: string;
}) {
  const router = useRouter();

  const hasHydrated = useCartStore((state) => state.hasHydrated);
  const items = useCartStore((state) => state.items);
  const setItems = useCartStore((state) => state.setItems);

  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ShippingFormValues>({
    resolver: zodResolver(shippingAddressSchema),
    defaultValues: {
      fullName: userName || "",
      phone: "",
      address: "",
      city: "",
      state: "",
      postalCode: "",
    },
  });

  const subtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );
  const shippingFee = calculateShippingFee(subtotal);
  const total = subtotal + shippingFee;

  async function onSubmit(values: ShippingFormValues) {
    if (items.length === 0) {
      setServerError("Your cart is empty.");
      return;
    }

    setServerError("");
    setSubmitting(true);

    try {
      // Sync local cart to Supabase first so DB cart reflects exact items & quantities
      const cartResponse = await fetch("/api/cart", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((item) => ({
            product: item._id,
            variant: item.variant || "",
            quantity: item.quantity,
          })),
        }),
      });

      const cartData = await cartResponse.json();
      if (!cartResponse.ok) {
        throw new Error(
          cartData.message || "Could not verify cart items with the server."
        );
      }

      // Place COD order (server reads DB cart & computes prices/shipping/total)
      const orderResponse = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shippingAddress: values,
          paymentMethod: "COD",
        }),
      });

      const orderData = await orderResponse.json();
      if (!orderResponse.ok) {
        throw new Error(orderData.message || "Could not place your order.");
      }

      // Server already cleared DB cart inside transaction; clear local store state
      setItems([]);

      router.push(`/orders/${orderData.order._id}/success`);
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : "Unable to place your order."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (!hasHydrated) {
    return (
      <main className="min-h-[70vh] bg-[#faf9f5] py-16">
        <div className="cartora-container animate-pulse space-y-5">
          <div className="h-10 w-64 rounded-xl bg-[#e7e5dc]" />
          <div className="h-96 rounded-3xl bg-white" />
        </div>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="min-h-[75vh] bg-[#faf9f5] py-16">
        <div className="cartora-container max-w-2xl">
          <EmptyState
            icon="🛍"
            title="Your cart is empty"
            description="Add products to your cart before proceeding to checkout."
            buttonText="Browse Products"
            buttonLink="/products"
          />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#faf9f5] py-12">
      <div className="cartora-container">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[3px] text-[#c49a52]">
              Cartora Checkout
            </p>
            <h1 className="mt-3 text-4xl font-black tracking-[-1.5px] text-[#173f35]">
              Complete Your Order<span className="text-[#c49a52]">.</span>
            </h1>
            <p className="mt-2 text-sm text-[#64748b]">
              Enter your delivery details below. Payment is collected on
              delivery.
            </p>
          </div>

          <Link
            href="/cart"
            className="text-sm font-bold text-[#173f35] hover:text-[#c49a52]"
          >
            &larr; Back to Cart
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.45fr_1fr]">
          {/* Shipping Form */}
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="rounded-3xl border border-[#e7e5dc] bg-white p-6 shadow-sm md:p-9"
          >
            <div className="mb-7">
              <span className="text-xs font-bold uppercase tracking-wider text-[#c49a52]">
                Step 01
              </span>
              <h2 className="mt-1.5 text-2xl font-bold text-[#173f35]">
                Shipping Address
              </h2>
            </div>

            <div className="space-y-5">
              <div>
                <label
                  htmlFor="fullName"
                  className="mb-2 block text-sm font-semibold text-[#17251c]"
                >
                  Full Name
                </label>
                <input
                  id="fullName"
                  {...register("fullName")}
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-[#e7e5dc] bg-[#faf9f5] px-4 py-3 text-sm outline-none focus:border-[#173f35]"
                />
                {errors.fullName && (
                  <p className="mt-1.5 text-xs font-medium text-red-600">
                    {errors.fullName.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="phone"
                  className="mb-2 block text-sm font-semibold text-[#17251c]"
                >
                  Phone Number
                </label>
                <input
                  id="phone"
                  {...register("phone")}
                  placeholder="10-digit mobile number"
                  maxLength={10}
                  inputMode="numeric"
                  className="w-full rounded-xl border border-[#e7e5dc] bg-[#faf9f5] px-4 py-3 text-sm outline-none focus:border-[#173f35]"
                />
                {errors.phone && (
                  <p className="mt-1.5 text-xs font-medium text-red-600">
                    {errors.phone.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="address"
                  className="mb-2 block text-sm font-semibold text-[#17251c]"
                >
                  Complete Address
                </label>
                <textarea
                  id="address"
                  {...register("address")}
                  placeholder="House/Flat number, street, landmark, area..."
                  rows={3}
                  className="w-full resize-none rounded-xl border border-[#e7e5dc] bg-[#faf9f5] px-4 py-3 text-sm outline-none focus:border-[#173f35]"
                />
                {errors.address && (
                  <p className="mt-1.5 text-xs font-medium text-red-600">
                    {errors.address.message}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="city"
                    className="mb-2 block text-sm font-semibold text-[#17251c]"
                  >
                    City
                  </label>
                  <input
                    id="city"
                    {...register("city")}
                    placeholder="City"
                    className="w-full rounded-xl border border-[#e7e5dc] bg-[#faf9f5] px-4 py-3 text-sm outline-none focus:border-[#173f35]"
                  />
                  {errors.city && (
                    <p className="mt-1.5 text-xs font-medium text-red-600">
                      {errors.city.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="state"
                    className="mb-2 block text-sm font-semibold text-[#17251c]"
                  >
                    State
                  </label>
                  <input
                    id="state"
                    {...register("state")}
                    placeholder="State"
                    className="w-full rounded-xl border border-[#e7e5dc] bg-[#faf9f5] px-4 py-3 text-sm outline-none focus:border-[#173f35]"
                  />
                  {errors.state && (
                    <p className="mt-1.5 text-xs font-medium text-red-600">
                      {errors.state.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="postalCode"
                  className="mb-2 block text-sm font-semibold text-[#17251c]"
                >
                  Postal Code
                </label>
                <input
                  id="postalCode"
                  {...register("postalCode")}
                  placeholder="6-digit PIN code"
                  maxLength={6}
                  inputMode="numeric"
                  className="w-full rounded-xl border border-[#e7e5dc] bg-[#faf9f5] px-4 py-3 text-sm outline-none focus:border-[#173f35]"
                />
                {errors.postalCode && (
                  <p className="mt-1.5 text-xs font-medium text-red-600">
                    {errors.postalCode.message}
                  </p>
                )}
              </div>
            </div>

            {/* Payment Method */}
            <div className="mt-10 border-t border-[#f0eee6] pt-8">
              <span className="text-xs font-bold uppercase tracking-wider text-[#c49a52]">
                Step 02
              </span>
              <h2 className="mt-1.5 text-2xl font-bold text-[#173f35]">
                Payment Method
              </h2>

              <div className="mt-4 flex items-center gap-4 rounded-2xl border-2 border-[#173f35] bg-[#e8f0e9] p-5">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-xl font-bold text-[#173f35]">
                  ₹
                </div>
                <div>
                  <h3 className="font-bold text-[#173f35]">
                    Cash on Delivery (COD)
                  </h3>
                  <p className="mt-1 text-xs text-[#64748b]">
                    Pay in cash or UPI upon delivery of your order.
                  </p>
                </div>
                <div className="ml-auto flex h-6 w-6 items-center justify-center rounded-full bg-[#173f35] text-xs font-bold text-white">
                  ✓
                </div>
              </div>
            </div>

            {serverError && (
              <div
                role="alert"
                className="mt-6 rounded-xl bg-red-50 p-4 text-sm font-medium text-red-600"
              >
                {serverError}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-8 w-full rounded-full bg-[#173f35] py-4 text-sm font-bold text-white shadow-lg shadow-[#173f35]/15 transition hover:bg-[#103b2c] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Placing Your Order..." : "Place COD Order"}
            </button>
          </form>

          {/* Order Summary */}
          <aside className="h-fit rounded-3xl border border-[#e7e5dc] bg-white p-6 shadow-sm md:p-8">
            <h2 className="text-2xl font-bold text-[#173f35]">Order Summary</h2>

            <div className="mt-6 space-y-4">
              {items.map((item) => (
                <div
                  key={`${item._id}::${item.variant || ""}`}
                  className="flex items-center gap-4"
                >
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#f2f1ea]">
                    {item.images?.[0] ? (
                      <img
                        src={item.images[0]}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xl text-[#b6c0b2]">
                        ✧
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-bold text-[#173f35]">
                      {item.name}
                    </h3>
                    {item.variant && (
                      <p className="text-xs text-[#64748b]">{item.variant}</p>
                    )}
                    <p className="mt-0.5 text-xs text-[#64748b]">
                      Qty: {item.quantity}
                    </p>
                  </div>

                  <p className="text-sm font-bold text-[#173f35]">
                    ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-7 space-y-3 border-t border-[#f0eee6] pt-6 text-sm">
              <div className="flex justify-between text-[#64748b]">
                <span>Subtotal</span>
                <span>₹{subtotal.toLocaleString("en-IN")}</span>
              </div>

              <div className="flex justify-between text-[#64748b]">
                <span>Shipping</span>
                <span className="font-semibold text-[#24845b]">
                  {shippingFee === 0 ? "FREE" : `₹${shippingFee}`}
                </span>
              </div>

              <div className="flex justify-between border-t border-[#f0eee6] pt-4 text-lg font-black text-[#173f35]">
                <span>Total Payable</span>
                <span>₹{total.toLocaleString("en-IN")}</span>
              </div>
            </div>

            <div className="mt-6 rounded-2xl bg-[#e8f0e9] p-4">
              <p className="text-xs font-bold text-[#173f35]">
                Free shipping on orders above ₹{FREE_SHIPPING_THRESHOLD}
              </p>
              <p className="mt-1 text-xs leading-5 text-[#64748b]">
                Order prices, stock, and totals are verified securely on the
                server before your order is confirmed.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
