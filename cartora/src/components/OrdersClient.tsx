"use client";

import { useState } from "react";
import Link from "next/link";
import AccountNav from "@/components/AccountNav";
import StatusBadge from "@/components/StatusBadge";
import EmptyState from "@/components/EmptyState";
import ConfirmModal from "@/components/ConfirmModal";
import Toast from "@/components/Toast";
import { getAllowedOrderTransitions } from "@/lib/orderTransitions";
import type { OrderRecord } from "@/lib/types";

export default function OrdersClient({
  initialOrders,
}: {
  initialOrders: OrderRecord[];
}) {
  const [orders, setOrders] = useState<OrderRecord[]>(initialOrders);
  const [statusFilter, setStatusFilter] = useState<
    "ALL" | "ACTIVE" | "DELIVERED" | "CANCELLED" | "RETURNS"
  >("ALL");
  const [actionTarget, setActionTarget] = useState<{
    orderId: string;
    status: string;
    label: string;
  } | null>(null);
  const [updating, setUpdating] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
  }>({ message: "", type: "success" });

  async function refreshOrders() {
    try {
      const response = await fetch("/api/orders");
      const data = await response.json();
      if (response.ok) {
        setOrders(data.orders || []);
      }
    } catch {
      // ignore background refresh error
    }
  }

  async function handleConfirmTransition(reason?: string) {
    if (!actionTarget) return;
    setUpdating(true);

    try {
      const response = await fetch(`/api/orders/${actionTarget.orderId}`, {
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

      setActionTarget(null);
      await refreshOrders();
      setToast({
        message:
          actionTarget.status === "CANCELLED"
            ? "Order cancelled successfully"
            : "Return request submitted",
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

  return (
    <main className="min-h-screen bg-[#faf9f5] py-12">
      <div className="cartora-container max-w-5xl">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[3px] text-[#c49a52]">
              Purchase History
            </p>
            <h1 className="mt-3 text-4xl font-black tracking-[-1px] text-[#173f35]">
              My Orders<span className="text-[#c49a52]">.</span>
            </h1>
            <p className="mt-2 text-sm text-[#64748b]">
              Track status updates, view order details, or manage eligible
              cancellations and returns.
            </p>
          </div>

          <Link
            href="/products"
            className="rounded-full bg-[#173f35] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#103b2c]"
          >
            Continue Shopping
          </Link>
        </div>

        <AccountNav />

        {orders.length > 0 && (
          <div className="mb-6 flex flex-wrap gap-2">
            {(
              [
                { key: "ALL", label: "All Orders" },
                { key: "ACTIVE", label: "Active" },
                { key: "DELIVERED", label: "Delivered" },
                { key: "CANCELLED", label: "Cancelled" },
                { key: "RETURNS", label: "Returns" },
              ] as const
            ).map((tab) => {
              const count = orders.filter((order) => {
                if (tab.key === "ALL") return true;
                if (tab.key === "ACTIVE") {
                  return ["PENDING", "CONFIRMED", "SHIPPED"].includes(order.status);
                }
                if (tab.key === "DELIVERED") return order.status === "DELIVERED";
                if (tab.key === "CANCELLED") {
                  return ["CANCELLED", "REJECTED"].includes(order.status);
                }
                return [
                  "RETURN_REQUESTED",
                  "RETURNED",
                  "RETURN_REJECTED",
                ].includes(order.status);
              }).length;

              const active = statusFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setStatusFilter(tab.key)}
                  className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                    active
                      ? "bg-[#173f35] text-white"
                      : "border border-[#e7e5dc] bg-white text-[#64748b] hover:border-[#173f35] hover:text-[#173f35]"
                  }`}
                >
                  {tab.label} ({count})
                </button>
              );
            })}
          </div>
        )}

        {(() => {
          const filteredOrders = orders.filter((order) => {
            if (statusFilter === "ALL") return true;
            if (statusFilter === "ACTIVE") {
              return ["PENDING", "CONFIRMED", "SHIPPED"].includes(order.status);
            }
            if (statusFilter === "DELIVERED") return order.status === "DELIVERED";
            if (statusFilter === "CANCELLED") {
              return ["CANCELLED", "REJECTED"].includes(order.status);
            }
            return [
              "RETURN_REQUESTED",
              "RETURNED",
              "RETURN_REJECTED",
            ].includes(order.status);
          });

          if (orders.length === 0) {
            return (
              <EmptyState
                icon="📦"
                title="No orders yet"
                description="Once you place a Cash on Delivery order, you can track its progress and delivery timeline here."
                buttonText="Start Shopping"
                buttonLink="/products"
              />
            );
          }

          if (filteredOrders.length === 0) {
            return (
              <div className="rounded-3xl border border-[#e7e5dc] bg-white p-12 text-center shadow-sm">
                <p className="text-lg font-bold text-[#173f35]">
                  No orders in this status view
                </p>
                <p className="mt-2 text-sm text-[#64748b]">
                  Try viewing all orders or selecting a different status filter.
                </p>
                <button
                  type="button"
                  onClick={() => setStatusFilter("ALL")}
                  className="mt-5 rounded-full bg-[#173f35] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#103b2c]"
                >
                  Show All Orders
                </button>
              </div>
            );
          }

          return (
            <div className="space-y-6">
              {filteredOrders.map((order) => {
              const allowedActions = getAllowedOrderTransitions(
                order.status,
                "USER",
                order.deliveredAt
              );
              const displayNumber =
                order.orderNumber || `#${order._id.slice(-8).toUpperCase()}`;

              return (
                <article
                  key={order._id}
                  className="overflow-hidden rounded-3xl border border-[#e7e5dc] bg-white shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#f0eee6] p-6">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#64748b]">
                        Order Number
                      </p>
                      <p className="mt-1 text-lg font-bold text-[#173f35]">
                        {displayNumber}
                      </p>
                      <p className="mt-1 text-xs text-[#64748b]">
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
                      <span className="rounded-full bg-[#e8f0e9] px-3 py-1 text-xs font-bold text-[#173f35]">
                        {order.paymentMethod || "COD"}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-3 p-6">
                    {order.items.map((item, idx) => (
                      <div
                        key={`${item.name}-${idx}`}
                        className="flex items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3.5">
                          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#f2f1ea]">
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
                              <p className="text-xs text-[#64748b]">
                                {item.variant}
                              </p>
                            )}
                            <p className="text-xs text-[#64748b]">
                              Qty: {item.quantity}
                            </p>
                          </div>
                        </div>

                        <p className="text-sm font-bold text-[#173f35]">
                          ₹
                          {(item.price * item.quantity).toLocaleString("en-IN")}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#f0eee6] bg-[#faf9f5] px-6 py-4">
                    <div>
                      <p className="text-xs text-[#64748b]">Order Total</p>
                      <p className="text-xl font-black text-[#173f35]">
                        ₹{Number(order.totalAmount).toLocaleString("en-IN")}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <Link
                        href={`/orders/${order._id}`}
                        className="rounded-xl border border-[#173f35] px-4 py-2 text-xs font-bold text-[#173f35] transition hover:bg-[#e8f0e9]"
                      >
                        View Order &amp; Timeline
                      </Link>

                      {allowedActions.map((action) => (
                        <button
                          key={action.status}
                          type="button"
                          onClick={() =>
                            setActionTarget({
                              orderId: order._id,
                              status: action.status,
                              label: action.label,
                            })
                          }
                          className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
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
                </article>
              );
            })}
            </div>
          );
        })()}
      </div>

      <ConfirmModal
        open={Boolean(actionTarget)}
        title={actionTarget?.label || "Update Order"}
        message={
          actionTarget?.status === "CANCELLED"
            ? "Are you sure you want to cancel this order? Stock will be restored immediately."
            : "Please share why you would like to return this delivered order (eligible within 7 days of delivery)."
        }
        confirmText={actionTarget?.label || "Confirm"}
        variant={actionTarget?.status === "CANCELLED" ? "danger" : "primary"}
        requireReason={true}
        reasonLabel={
          actionTarget?.status === "CANCELLED"
            ? "Cancellation Reason"
            : "Return Reason"
        }
        reasonPlaceholder="Enter your reason..."
        loading={updating}
        onConfirm={handleConfirmTransition}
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
