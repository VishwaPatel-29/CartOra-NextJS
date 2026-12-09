"use client";

import { useState } from "react";
import Link from "next/link";
import AccountNav from "@/components/AccountNav";
import StatusBadge from "@/components/StatusBadge";
import ConfirmModal from "@/components/ConfirmModal";
import Toast from "@/components/Toast";
import { getAllowedOrderTransitions } from "@/lib/orderTransitions";
import type { OrderRecord } from "@/lib/types";

export default function OrderDetailClient({
  initialOrder,
}: {
  initialOrder: OrderRecord;
}) {
  const [order, setOrder] = useState<OrderRecord>(initialOrder);
  const [actionTarget, setActionTarget] = useState<{
    status: string;
    label: string;
  } | null>(null);
  const [updating, setUpdating] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
  }>({ message: "", type: "success" });

  const allowedActions = getAllowedOrderTransitions(
    order.status,
    "USER",
    order.deliveredAt
  );

  const displayNumber =
    order.orderNumber || `#${order._id.slice(-8).toUpperCase()}`;

  async function handleConfirmAction(reason?: string) {
    if (!actionTarget) return;
    setUpdating(true);

    try {
      const response = await fetch(`/api/orders/${order._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: actionTarget.status,
          note: reason || "",
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setToast({
          message: data.message || "Unable to update order.",
          type: "error",
        });
        return;
      }

      const detailRes = await fetch(`/api/orders/${order._id}`);
      const detailData = await detailRes.json();
      if (detailRes.ok && detailData.order) {
        setOrder(detailData.order);
      }

      setActionTarget(null);
      setToast({
        message: "Order updated successfully",
        type: "success",
      });
    } catch {
      setToast({
        message: "Something went wrong. Please try again.",
        type: "error",
      });
    } finally {
      setUpdating(false);
    }
  }

  const timeline =
    order.statusHistory && order.statusHistory.length > 0
      ? order.statusHistory
      : [
          {
            status: order.status,
            note: "Current order status",
            changedAt: order.createdAt,
          },
        ];

  return (
    <main className="min-h-screen bg-[#faf9f5] py-12">
      <div className="cartora-container max-w-5xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/orders"
              className="text-sm font-bold text-[#173f35] hover:text-[#c49a52]"
            >
              &larr; Back to My Orders
            </Link>
            <h1 className="mt-3 text-3xl font-black tracking-[-1px] text-[#173f35] sm:text-4xl">
              Order {displayNumber}
            </h1>
            <p className="mt-1 text-sm text-[#64748b]">
              Placed on{" "}
              {new Date(order.createdAt).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge status={order.status} />
            {allowedActions.map((action) => (
              <button
                key={action.status}
                type="button"
                onClick={() =>
                  setActionTarget({
                    status: action.status,
                    label: action.label,
                  })
                }
                className={`rounded-full px-5 py-2.5 text-xs font-bold transition ${
                  action.status === "CANCELLED"
                    ? "border border-red-200 bg-white text-red-600 hover:bg-red-50"
                    : "bg-[#173f35] text-white hover:bg-[#103b2c]"
                }`}
              >
                {action.label}
              </button>
            ))}
          </div>
        </div>

        <AccountNav />

        <div className="grid gap-8 lg:grid-cols-[1.3fr_0.9fr]">
          {/* Items & Shipping */}
          <div className="space-y-6">
            <section className="rounded-3xl border border-[#e7e5dc] bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-[#173f35]">
                Ordered Items
              </h2>

              <div className="mt-5 space-y-4">
                {order.items.map((item, idx) => {
                  const productId =
                    typeof item.product === "string"
                      ? item.product
                      : item.product?._id;
                  return (
                    <div
                      key={`${item.name}-${idx}`}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#faf9f5] p-4"
                    >
                      <div className="flex items-center gap-4">
                        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-white">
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
                          <p className="font-bold text-[#173f35]">{item.name}</p>
                          {item.variant && (
                            <p className="text-xs text-[#64748b]">
                              {item.variant}
                            </p>
                          )}
                          <p className="mt-1 text-xs text-[#64748b]">
                            Qty: {item.quantity} &times; ₹
                            {Number(item.price).toLocaleString("en-IN")}
                          </p>
                          {order.status === "DELIVERED" && productId && (
                            <Link
                              href={`/products/${productId}`}
                              className="mt-1.5 inline-block text-xs font-bold text-[#c49a52] hover:underline"
                            >
                              Write a Product Review &rarr;
                            </Link>
                          )}
                        </div>
                      </div>

                      <p className="font-bold text-[#173f35]">
                        ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 space-y-2 border-t border-[#f0eee6] pt-5 text-sm">
                <div className="flex justify-between text-[#64748b]">
                  <span>Subtotal</span>
                  <span>
                    ₹
                    {Number(
                      order.subtotal ?? order.totalAmount
                    ).toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex justify-between text-[#64748b]">
                  <span>Shipping Fee</span>
                  <span>
                    {(order.shippingFee || 0) === 0
                      ? "FREE"
                      : `₹${order.shippingFee}`}
                  </span>
                </div>
                <div className="flex justify-between pt-2 text-lg font-black text-[#173f35]">
                  <span>Total</span>
                  <span>
                    ₹{Number(order.totalAmount).toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            </section>

            <section className="rounded-3xl border border-[#e7e5dc] bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-[#173f35]">
                Delivery &amp; Payment
              </h2>
              <div className="mt-4 grid gap-6 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#64748b]">
                    Shipping Address
                  </p>
                  <p className="mt-2 font-semibold text-[#17251c]">
                    {order.shippingAddress.fullName}
                  </p>
                  <p className="mt-1 text-sm text-[#64748b]">
                    {order.shippingAddress.phone}
                  </p>
                  <p className="mt-1 text-sm leading-6 text-[#64748b]">
                    {order.shippingAddress.address}, {order.shippingAddress.city}
                    , {order.shippingAddress.state} -{" "}
                    {order.shippingAddress.postalCode}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#64748b]">
                    Payment Details
                  </p>
                  <p className="mt-2 text-sm text-[#17251c]">
                    Method:{" "}
                    <span className="font-bold">
                      {order.paymentMethod || "COD"} (Cash on Delivery)
                    </span>
                  </p>
                  <p className="mt-1 text-sm text-[#17251c]">
                    Payment Status:{" "}
                    <span className="font-bold">{order.paymentStatus}</span>
                  </p>
                  {order.deliveredAt && (
                    <p className="mt-1 text-sm text-[#24845b]">
                      Delivered on{" "}
                      {new Date(order.deliveredAt).toLocaleDateString("en-IN")}
                    </p>
                  )}
                </div>
              </div>
            </section>
          </div>

          {/* Status Timeline */}
          <aside className="h-fit rounded-3xl border border-[#e7e5dc] bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-[#173f35]">Order Timeline</h2>
            <p className="mt-1 text-xs text-[#64748b]">
              Complete log of status updates for this order.
            </p>

            <ol className="mt-6 space-y-5 border-l-2 border-[#e8f0e9] pl-5">
              {timeline.map((entry, idx) => (
                <li key={`${entry.status}-${idx}`} className="relative">
                  <span className="absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 border-white bg-[#173f35]" />
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={entry.status} />
                  </div>
                  {entry.note && (
                    <p className="mt-2 text-sm text-[#17251c]">{entry.note}</p>
                  )}
                  <p className="mt-1 text-xs text-[#94a3b8]">
                    {new Date(entry.changedAt).toLocaleString("en-IN")}
                  </p>
                </li>
              ))}
            </ol>
          </aside>
        </div>
      </div>

      <ConfirmModal
        open={Boolean(actionTarget)}
        title={actionTarget?.label || "Update Order"}
        message={
          actionTarget?.status === "CANCELLED"
            ? "Are you sure you want to cancel this order?"
            : "Submit a return request for this order (available within 7 days of delivery)."
        }
        confirmText={actionTarget?.label || "Confirm"}
        variant={actionTarget?.status === "CANCELLED" ? "danger" : "primary"}
        requireReason={true}
        reasonLabel={
          actionTarget?.status === "CANCELLED"
            ? "Cancellation Reason"
            : "Return Reason"
        }
        loading={updating}
        onConfirm={handleConfirmAction}
        onCancel={() => setActionTarget(null)}
      />

      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: "", type: "success" })}
      />
    </main>
  );
}
