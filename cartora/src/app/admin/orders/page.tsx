"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import StatusBadge from "@/components/StatusBadge";
import ConfirmModal from "@/components/ConfirmModal";
import Toast from "@/components/Toast";
import {
  getAllowedOrderTransitions,
  ORDER_STATUSES,
  requiresTransitionReason,
} from "@/lib/orderTransitions";
import type { OrderRecord } from "@/lib/types";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [statusFilter, setStatusFilter] = useState("PENDING");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalOrders, setTotalOrders] = useState(0);

  const [pendingAction, setPendingAction] = useState<{
    orderId: string;
    orderLabel: string;
    targetStatus: string;
    label: string;
  } | null>(null);
  const [updating, setUpdating] = useState(false);

  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
  }>({ message: "", type: "success" });

  const fetchOrders = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "ALL") params.set("status", statusFilter);
      if (search.trim()) params.set("search", search.trim());
      params.set("page", String(page));
      params.set("limit", "10");

      const response = await fetch(`/api/orders?${params.toString()}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load orders.");
      }

      setOrders(data.orders || []);
      setTotalPages(data.pagination?.totalPages || 1);
      setTotalOrders(data.pagination?.total || 0);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search, page]);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const params = new URLSearchParams();
        if (statusFilter !== "ALL") params.set("status", statusFilter);
        if (search.trim()) params.set("search", search.trim());
        params.set("page", String(page));
        params.set("limit", "10");

        const response = await fetch(`/api/orders?${params.toString()}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load orders.");
        }

        if (active) {
          setOrders(data.orders || []);
          setTotalPages(data.pagination?.totalPages || 1);
          setTotalOrders(data.pagination?.total || 0);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "Something went wrong.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [statusFilter, search, page]);

  async function handleConfirmStatusUpdate(reason?: string) {
    if (!pendingAction) return;
    setUpdating(true);

    try {
      const response = await fetch(`/api/orders/${pendingAction.orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: pendingAction.targetStatus,
          note: reason || "",
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Unable to update order.");
      }

      setPendingAction(null);
      await fetchOrders();
      setToast({
        message: `Order ${pendingAction.orderLabel} marked as ${pendingAction.targetStatus.replaceAll("_", " ")}`,
        type: "success",
      });
    } catch (err) {
      setToast({
        message:
          err instanceof Error ? err.message : "Failed to update order.",
        type: "error",
      });
    } finally {
      setUpdating(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <p className="text-xs font-bold uppercase tracking-[3px] text-[#c49a52]">
          Fulfillment &amp; Workflow
        </p>
        <h1 className="mt-2 text-3xl font-black tracking-[-1px] text-[#173f35] sm:text-4xl">
          Orders
        </h1>
        <p className="mt-1 text-sm text-[#64748b]">
          Review customer purchases and execute validated status transitions.
        </p>
      </div>

      {/* Search & Status Filters */}
      <div className="space-y-4 rounded-2xl border border-[#e7e5dc] bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex-1 min-w-[240px]">
            <label htmlFor="admin-order-search" className="sr-only">
              Search orders
            </label>
            <input
              id="admin-order-search"
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by order number, recipient name, or phone..."
              className="w-full rounded-xl border border-[#e7e5dc] bg-[#faf9f5] px-4 py-2.5 text-sm outline-none focus:border-[#173f35]"
            />
          </div>

          <span className="rounded-full bg-[#e8f0e9] px-3.5 py-1.5 text-xs font-bold text-[#173f35]">
            {totalOrders} matching {totalOrders === 1 ? "order" : "orders"}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {["ALL", ...ORDER_STATUSES].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => {
                setStatusFilter(status);
                setPage(1);
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                statusFilter === status
                  ? "bg-[#173f35] text-white"
                  : "border border-[#e7e5dc] bg-[#faf9f5] text-[#64748b] hover:border-[#173f35] hover:text-[#173f35]"
              }`}
            >
              {status.replaceAll("_", " ")}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-2xl bg-red-50 p-4 text-sm font-medium text-red-600">
          {error}
        </div>
      )}

      {/* Orders List */}
      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-48 animate-pulse rounded-3xl bg-white" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-3xl border border-[#e7e5dc] bg-white p-14 text-center">
          <p className="text-lg font-bold text-[#173f35]">No orders found</p>
          <p className="mt-2 text-sm text-[#64748b]">
            Try clearing your search or selecting another status tab.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => {
            const displayNumber =
              order.orderNumber || `#${order._id.slice(-8).toUpperCase()}`;
            const allowedTransitions = getAllowedOrderTransitions(
              order.status,
              "ADMIN",
              order.deliveredAt
            );

            return (
              <section
                key={order._id}
                className="overflow-hidden rounded-3xl border border-[#e7e5dc] bg-white shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#f0eee6] p-6">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#64748b]">
                      Order Reference
                    </p>
                    <h2 className="mt-1 text-lg font-black text-[#173f35]">
                      {displayNumber}
                    </h2>
                    <p className="mt-1 text-xs text-[#64748b]">
                      {new Date(order.createdAt).toLocaleString("en-IN")}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <StatusBadge status={order.status} />
                    <span className="rounded-full bg-[#faf9f5] px-3 py-1 text-xs font-bold text-[#173f35] ring-1 ring-[#e7e5dc]">
                      {order.paymentMethod || "COD"} &middot;{" "}
                      {order.paymentStatus}
                    </span>
                  </div>
                </div>

                <div className="grid gap-6 p-6 lg:grid-cols-2">
                  {/* Customer Details */}
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#c49a52]">
                      Customer &amp; Delivery
                    </h3>
                    <p className="mt-2 text-sm font-bold text-[#173f35]">
                      {order.shippingAddress?.fullName ||
                        order.user?.name ||
                        "Customer"}
                    </p>
                    <p className="mt-1 text-xs text-[#64748b]">
                      {order.user?.email || "No email"} &middot;{" "}
                      {order.shippingAddress?.phone}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-[#64748b]">
                      {[
                        order.shippingAddress?.address,
                        order.shippingAddress?.city,
                        order.shippingAddress?.state,
                        order.shippingAddress?.postalCode,
                      ]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                  </div>

                  {/* Items */}
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#c49a52]">
                      Ordered Items
                    </h3>
                    <div className="mt-2 space-y-2.5">
                      {order.items.map((item, idx) => (
                        <div
                          key={`${item.name}-${idx}`}
                          className="flex items-center justify-between gap-3 text-sm"
                        >
                          <div>
                            <span className="font-semibold text-[#17251c]">
                              {item.name}
                            </span>
                            {item.variant && (
                              <span className="ml-1.5 text-xs text-[#64748b]">
                                ({item.variant})
                              </span>
                            )}
                            <span className="ml-2 text-xs text-[#64748b]">
                              &times; {item.quantity}
                            </span>
                          </div>
                          <span className="font-bold text-[#173f35]">
                            ₹
                            {(item.price * item.quantity).toLocaleString(
                              "en-IN"
                            )}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* History Snapshot */}
                {order.statusHistory && order.statusHistory.length > 0 && (
                  <div className="border-t border-[#f0eee6] bg-[#fcfcf9] px-6 py-3">
                    <p className="text-xs text-[#64748b]">
                      Latest log:{" "}
                      <span className="font-semibold text-[#173f35]">
                        {
                          order.statusHistory[order.statusHistory.length - 1]
                            .note
                        }
                      </span>
                    </p>
                  </div>
                )}

                {/* Valid Transition Actions */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#f0eee6] bg-[#faf9f5] px-6 py-4">
                  <div>
                    <p className="text-xs text-[#64748b]">Order Total</p>
                    <p className="text-2xl font-black text-[#173f35]">
                      ₹{Number(order.totalAmount).toLocaleString("en-IN")}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <Link
                      href={`/admin/orders/${order._id}`}
                      className="rounded-xl border border-[#173f35] bg-white px-4 py-2.5 text-xs font-bold text-[#173f35] transition hover:bg-[#e8f0e9]"
                    >
                      View Details
                    </Link>

                    {allowedTransitions.length === 0 ? (
                      <span className="text-xs font-semibold text-[#64748b]">
                        No further transitions available
                      </span>
                    ) : (
                      allowedTransitions.map((option) => {
                        const isNegative = [
                          "REJECTED",
                          "CANCELLED",
                          "RETURN_REJECTED",
                        ].includes(option.status);
                        return (
                          <button
                            key={option.status}
                            type="button"
                            onClick={() =>
                              setPendingAction({
                                orderId: order._id,
                                orderLabel: displayNumber,
                                targetStatus: option.status,
                                label: option.label,
                              })
                            }
                            className={`rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                              isNegative
                                ? "border border-red-200 bg-white text-red-600 hover:bg-red-50"
                                : "bg-[#173f35] text-white hover:bg-[#103b2c]"
                            }`}
                          >
                            {option.label}
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="rounded-xl border border-[#e7e5dc] bg-white px-4 py-2 text-xs font-bold text-[#173f35] disabled:opacity-40"
          >
            &larr; Prev
          </button>
          <span className="px-3 text-xs font-bold text-[#64748b]">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="rounded-xl border border-[#e7e5dc] bg-white px-4 py-2 text-xs font-bold text-[#173f35] disabled:opacity-40"
          >
            Next &rarr;
          </button>
        </div>
      )}

      <ConfirmModal
        open={Boolean(pendingAction)}
        title={pendingAction?.label || "Update Order Status"}
        message={`Confirm changing order ${pendingAction?.orderLabel || ""} to ${
          pendingAction?.targetStatus.replaceAll("_", " ") || ""
        }?`}
        confirmText={pendingAction?.label || "Confirm"}
        variant={
          pendingAction &&
          ["REJECTED", "CANCELLED", "RETURN_REJECTED"].includes(
            pendingAction.targetStatus
          )
            ? "danger"
            : "primary"
        }
        requireReason={
          pendingAction
            ? requiresTransitionReason(pendingAction.targetStatus)
            : false
        }
        reasonLabel="Action Note / Reason"
        reasonPlaceholder="Enter reason for audit history..."
        loading={updating}
        onConfirm={handleConfirmStatusUpdate}
        onCancel={() => setPendingAction(null)}
      />

      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: "", type: "success" })}
      />
    </div>
  );
}
