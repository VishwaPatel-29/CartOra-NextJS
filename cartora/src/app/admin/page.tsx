"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import StatusBadge from "@/components/StatusBadge";

type AdminStats = {
  totalOrders: number;
  pendingOrders: number;
  confirmedOrders: number;
  shippedOrders: number;
  deliveredOrders: number;
  cancelledRejectedOrders: number;
  returnRequests: number;
  totalProducts: number;
  totalCustomers: number;
  totalRevenue: number;
  todayRevenue: number;
  yesterdayRevenue: number;
  thisWeekRevenue: number;
  lastWeekRevenue: number;
  revenueChart?: { date: string; label: string; amount: number }[];
  lowStockProducts: {
    _id: string;
    name: string;
    category?: string;
    price: number;
    stock: number;
  }[];
  recentOrders: {
    _id: string;
    orderNumber?: string;
    totalAmount: number;
    status: string;
    createdAt: string;
    user?: { name?: string; email?: string };
  }[];
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function fetchStats() {
      try {
        const response = await fetch("/api/admin/stats");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load dashboard.");
        }

        if (active) {
          setStats(data.stats);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Something went wrong."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchStats();
    return () => {
      active = false;
    };
  }, []);

  const formatCurrency = (amount?: number) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  if (loading) {
    return (
      <div className="animate-pulse space-y-6">
        <div className="h-10 w-64 rounded-xl bg-[#e7e5dc]" />
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 rounded-3xl bg-white" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="rounded-2xl bg-red-50 p-6 text-sm font-medium text-red-600">
        {error || "Unable to load dashboard statistics."}
      </div>
    );
  }

  const revenueCards = [
    {
      title: "Total Net Revenue",
      value: formatCurrency(stats.totalRevenue),
      note: "Delivered sales minus approved returns",
      highlight: true,
    },
    {
      title: "Today's Revenue",
      value: formatCurrency(stats.todayRevenue),
      note: `Yesterday: ${formatCurrency(stats.yesterdayRevenue)}`,
      highlight: false,
    },
    {
      title: "This Week",
      value: formatCurrency(stats.thisWeekRevenue),
      note: `Last week: ${formatCurrency(stats.lastWeekRevenue)}`,
      highlight: false,
    },
    {
      title: "Active Catalog & Customers",
      value: `${stats.totalProducts} / ${stats.totalCustomers}`,
      note: "Active products / Registered customers",
      highlight: false,
    },
  ];

  const orderStatusCards = [
    { label: "Total Orders", value: stats.totalOrders, tone: "text-[#173f35]" },
    { label: "Pending", value: stats.pendingOrders, tone: "text-amber-600" },
    { label: "Confirmed", value: stats.confirmedOrders, tone: "text-blue-600" },
    { label: "Shipped", value: stats.shippedOrders, tone: "text-indigo-600" },
    { label: "Delivered", value: stats.deliveredOrders, tone: "text-[#24845b]" },
    {
      label: "Cancelled / Rejected",
      value: stats.cancelledRejectedOrders,
      tone: "text-red-600",
    },
    {
      label: "Return Requests",
      value: stats.returnRequests,
      tone: "text-orange-600",
    },
  ];

  const chartData = stats.revenueChart || [];
  const maxChartAmount = Math.max(
    1,
    ...chartData.map((d) => Math.abs(d.amount))
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[3px] text-[#c49a52]">
            Store Overview
          </p>
          <h1 className="mt-2 text-3xl font-black tracking-[-1px] text-[#173f35] sm:text-4xl">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-[#64748b]">
            Monitor revenue ledger entries, order pipeline, and inventory
            health.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/admin/products"
            className="rounded-full border border-[#173f35] px-5 py-2.5 text-xs font-bold text-[#173f35] hover:bg-[#e8f0e9]"
          >
            Manage Products
          </Link>
          <Link
            href="/admin/orders"
            className="rounded-full bg-[#173f35] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#103b2c]"
          >
            Manage Orders
          </Link>
        </div>
      </div>

      {/* Revenue & Store KPI Cards */}
      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {revenueCards.map((card) => (
          <div
            key={card.title}
            className={`rounded-3xl p-6 shadow-sm ${
              card.highlight
                ? "bg-[#173f35] text-white"
                : "border border-[#e7e5dc] bg-white text-[#173f35]"
            }`}
          >
            <p
              className={`text-xs font-bold uppercase tracking-wider ${
                card.highlight ? "text-[#c49a52]" : "text-[#64748b]"
              }`}
            >
              {card.title}
            </p>
            <p className="mt-4 text-3xl font-black">{card.value}</p>
            <p
              className={`mt-2 text-xs ${
                card.highlight ? "text-white/70" : "text-[#64748b]"
              }`}
            >
              {card.note}
            </p>
          </div>
        ))}
      </section>

      {/* Order Pipeline Breakdown */}
      <section className="rounded-3xl border border-[#e7e5dc] bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-[#173f35]">
          Order Status Breakdown
        </h2>
        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
          {orderStatusCards.map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-[#f0eee6] bg-[#faf9f5] p-4"
            >
              <p className="text-xs font-medium text-[#64748b]">{item.label}</p>
              <p className={`mt-2 text-2xl font-black ${item.tone}`}>
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Revenue Chart (Last 7 Days) */}
      <section className="rounded-3xl border border-[#e7e5dc] bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-[#173f35]">
              7-Day Net Revenue Ledger
            </h2>
            <p className="mt-1 text-xs text-[#64748b]">
              Recorded from delivered sales and approved refunds (UTC day
              boundaries)
            </p>
          </div>
          <span className="rounded-full bg-[#e8f0e9] px-3.5 py-1 text-xs font-bold text-[#173f35]">
            This Week: {formatCurrency(stats.thisWeekRevenue)}
          </span>
        </div>

        <div className="mt-8 grid grid-cols-7 items-end gap-3 h-44 border-b border-[#f0eee6] pb-3">
          {chartData.map((day) => {
            const pct = Math.max(
              6,
              Math.round((Math.abs(day.amount) / maxChartAmount) * 100)
            );
            const isNegative = day.amount < 0;
            return (
              <div
                key={day.date}
                className="flex h-full flex-col items-center justify-end gap-2"
                title={`${day.date}: ${formatCurrency(day.amount)}`}
              >
                <span className="text-[11px] font-bold text-[#173f35]">
                  {day.amount !== 0 ? formatCurrency(day.amount) : "₹0"}
                </span>
                <div className="flex h-28 w-full max-w-[44px] items-end rounded-xl bg-[#faf9f5] p-1">
                  <div
                    style={{ height: `${day.amount === 0 ? 4 : pct}%` }}
                    className={`w-full rounded-lg transition-all ${
                      day.amount === 0
                        ? "bg-[#e7e5dc]"
                        : isNegative
                          ? "bg-red-500"
                          : "bg-[#173f35]"
                    }`}
                  />
                </div>
                <span className="text-xs font-semibold text-[#64748b]">
                  {day.label}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        {/* Recent Orders */}
        <section className="overflow-hidden rounded-3xl border border-[#e7e5dc] bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-[#f0eee6] p-6">
            <div>
              <h2 className="text-lg font-bold text-[#173f35]">Recent Orders</h2>
              <p className="mt-1 text-xs text-[#64748b]">
                Latest customer orders placed
              </p>
            </div>
            <Link
              href="/admin/orders"
              className="text-xs font-bold text-[#c49a52] hover:underline"
            >
              View All &rarr;
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-left">
              <thead className="bg-[#faf9f5] text-[11px] uppercase tracking-wider text-[#64748b]">
                <tr>
                  <th className="px-6 py-3.5">Order</th>
                  <th className="px-6 py-3.5">Customer</th>
                  <th className="px-6 py-3.5">Total</th>
                  <th className="px-6 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentOrders.length > 0 ? (
                  stats.recentOrders.map((order) => (
                    <tr
                      key={order._id}
                      className="border-t border-[#f0eee6] text-sm"
                    >
                      <td className="px-6 py-4 font-bold text-[#173f35]">
                        {order.orderNumber ||
                          `#${order._id.slice(-8).toUpperCase()}`}
                      </td>
                      <td className="px-6 py-4 text-[#64748b]">
                        {order.user?.name || "Customer"}
                      </td>
                      <td className="px-6 py-4 font-bold text-[#173f35]">
                        {formatCurrency(order.totalAmount)}
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={order.status} />
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-6 py-10 text-center text-sm text-[#64748b]"
                    >
                      No orders placed yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Low Stock Products */}
        <section className="rounded-3xl border border-[#e7e5dc] bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#173f35]">
                Low Stock Alerts
              </h2>
              <p className="mt-1 text-xs text-[#64748b]">
                Active products with 5 or fewer units remaining
              </p>
            </div>
            <Link
              href="/admin/products"
              className="text-xs font-bold text-[#c49a52] hover:underline"
            >
              Restock &rarr;
            </Link>
          </div>

          {stats.lowStockProducts.length > 0 ? (
            <div className="space-y-3">
              {stats.lowStockProducts.map((product) => (
                <Link
                  key={product._id}
                  href={`/admin/products/${product._id}`}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-[#f0eee6] bg-[#faf9f5] p-4 transition hover:border-[#173f35]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[#173f35]">
                      {product.name}
                    </p>
                    <p className="mt-0.5 text-xs text-[#64748b]">
                      {product.category || "Catalog"} &middot;{" "}
                      {formatCurrency(product.price)}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${
                      product.stock === 0
                        ? "bg-red-100 text-red-700"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {product.stock === 0
                      ? "Out of stock"
                      : `${product.stock} left`}
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl bg-[#e8f0e9] p-5 text-sm font-medium text-[#173f35]">
              All active products are well stocked.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
