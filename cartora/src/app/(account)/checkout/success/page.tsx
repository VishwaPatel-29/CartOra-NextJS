import Link from "next/link";
import { redirect } from "next/navigation";
import { getVerifiedSessionUser } from "@/lib/auth-helpers";
import { isValidUuid } from "@/lib/supabase";
import { getOrderById } from "@/lib/services/orderService";
import StatusBadge from "@/components/StatusBadge";
import type { OrderItem } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string }>;
}) {
  const user = await getVerifiedSessionUser();
  if (!user) {
    redirect("/login?callbackUrl=/orders");
  }

  const { orderId } = await searchParams;
  if (!orderId || !isValidUuid(orderId)) {
    redirect("/orders");
  }

  let order = null;
  try {
    order = await getOrderById(orderId, user);
  } catch (error) {
    console.error("Checkout success load error:", error);
  }

  if (!order) {
    redirect("/orders");
  }

  const displayOrderNumber =
    order.orderNumber || `#${order._id.slice(-8).toUpperCase()}`;

  return (
    <main className="min-h-screen bg-[#faf9f5] py-14">
      <div className="cartora-container max-w-3xl">
        <div className="rounded-3xl border border-[#e7e5dc] bg-white p-7 shadow-sm sm:p-10">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#e8f0e9] text-3xl font-bold text-[#24845b]">
              ✓
            </div>
            <p className="mt-5 text-xs font-bold uppercase tracking-[3px] text-[#c49a52]">
              Order Confirmed
            </p>
            <h1 className="mt-2 text-3xl font-black tracking-[-1px] text-[#173f35] sm:text-4xl">
              Thank you for your order!
            </h1>
            <p className="mt-3 max-w-md text-sm leading-6 text-[#64748b]">
              Your Cash on Delivery order has been placed and is currently
              pending confirmation.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <span className="rounded-full bg-[#faf9f5] px-4 py-2 text-sm font-bold text-[#173f35] ring-1 ring-[#e7e5dc]">
                Order: {displayOrderNumber}
              </span>
              <StatusBadge status={order.status} />
            </div>
          </div>

          <div className="mt-9 border-t border-[#f0eee6] pt-7">
            <h2 className="text-base font-bold text-[#173f35]">Order Items</h2>
            <div className="mt-4 space-y-4">
              {order.items.map((item: OrderItem, idx: number) => (
                <div
                  key={`${item.name}-${idx}`}
                  className="flex items-center justify-between gap-4 rounded-2xl bg-[#faf9f5] p-4"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-white">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-xl text-[#b6c0b2]">
                          ✧
                        </div>
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#173f35]">
                        {item.name}
                      </p>
                      {item.variant && (
                        <p className="text-xs text-[#64748b]">{item.variant}</p>
                      )}
                      <p className="text-xs text-[#64748b]">
                        Qty: {item.quantity} &times; ₹
                        {Number(item.price).toLocaleString("en-IN")}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm font-bold text-[#173f35]">
                    ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 grid gap-6 border-t border-[#f0eee6] pt-7 sm:grid-cols-2">
            <div>
              <h3 className="text-sm font-bold text-[#173f35]">
                Shipping Address
              </h3>
              <p className="mt-2 text-sm font-semibold text-[#17251c]">
                {order.shippingAddress.fullName}
              </p>
              <p className="mt-1 text-sm text-[#64748b]">
                {order.shippingAddress.phone}
              </p>
              <p className="mt-1 text-sm leading-6 text-[#64748b]">
                {order.shippingAddress.address}, {order.shippingAddress.city},{" "}
                {order.shippingAddress.state} -{" "}
                {order.shippingAddress.postalCode}
              </p>
            </div>

            <div className="rounded-2xl bg-[#faf9f5] p-5">
              <h3 className="text-sm font-bold text-[#173f35]">
                Payment Summary
              </h3>
              <div className="mt-3 space-y-2 text-sm text-[#64748b]">
                <div className="flex justify-between">
                  <span>Payment Method</span>
                  <span className="font-semibold text-[#173f35]">
                    Cash on Delivery
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping Fee</span>
                  <span>
                    {(order.shippingFee || 0) === 0
                      ? "FREE"
                      : `₹${order.shippingFee}`}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#e7e5dc] pt-2 text-base font-black text-[#173f35]">
                  <span>Total</span>
                  <span>
                    ₹{Number(order.totalAmount).toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link
              href={`/orders/${order._id}`}
              className="flex-1 rounded-full bg-[#173f35] py-3.5 text-center text-sm font-bold text-white transition hover:bg-[#103b2c]"
            >
              View Order Details
            </Link>
            <Link
              href="/products"
              className="flex-1 rounded-full border border-[#173f35] py-3.5 text-center text-sm font-bold text-[#173f35] transition hover:bg-[#e8f0e9]"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
