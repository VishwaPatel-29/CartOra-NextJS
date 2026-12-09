import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth-helpers";
import { isValidUuid } from "@/lib/supabase";
import { getOrderById } from "@/lib/services/orderService";
import StatusBadge from "@/components/StatusBadge";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await requireAdmin();
  const { id } = await params;

  if (!isValidUuid(id)) {
    notFound();
  }

  const order = await getOrderById(id, admin);
  if (!order) {
    notFound();
  }

  const displayNumber =
    order.orderNumber || `#${order._id.slice(-8).toUpperCase()}`;

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/orders"
            className="text-xs font-bold uppercase tracking-wider text-[#c49a52] hover:underline"
          >
            &larr; Back to Admin Orders
          </Link>
          <h1 className="mt-2 text-3xl font-black text-[#173f35]">
            Order {displayNumber}
          </h1>
          <p className="mt-1 text-xs text-[#64748b]">
            Placed on {new Date(order.createdAt).toLocaleString("en-IN")}
          </p>
        </div>

        <StatusBadge status={order.status} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.3fr_0.9fr]">
        <div className="space-y-6">
          <section className="rounded-3xl border border-[#e7e5dc] bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-[#173f35]">Ordered Items</h2>
            <div className="mt-4 space-y-3">
              {order.items.map((item, idx) => (
                <div
                  key={`${item.name}-${idx}`}
                  className="flex items-center justify-between gap-4 rounded-2xl bg-[#faf9f5] p-4"
                >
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
                  <p className="text-sm font-bold text-[#173f35]">
                    ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-5 space-y-2 border-t border-[#f0eee6] pt-4 text-sm">
              <div className="flex justify-between text-[#64748b]">
                <span>Subtotal</span>
                <span>₹{Number(order.subtotal || order.totalAmount).toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between text-[#64748b]">
                <span>Shipping</span>
                <span>{(order.shippingFee || 0) === 0 ? "FREE" : `₹${order.shippingFee}`}</span>
              </div>
              <div className="flex justify-between pt-2 text-lg font-black text-[#173f35]">
                <span>Total</span>
                <span>₹{Number(order.totalAmount).toLocaleString("en-IN")}</span>
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-[#e7e5dc] bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-[#173f35]">
              Customer &amp; Shipping
            </h2>
            <p className="mt-3 text-sm font-bold text-[#17251c]">
              {order.shippingAddress?.fullName ||
                (typeof order.user === "object" ? order.user?.name : "Customer")}
            </p>
            {typeof order.user === "object" && order.user?.email && (
              <p className="text-xs text-[#64748b]">{order.user.email}</p>
            )}
            <p className="mt-1 text-xs text-[#64748b]">
              Phone: {order.shippingAddress?.phone}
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
          </section>
        </div>

        <aside className="h-fit rounded-3xl border border-[#e7e5dc] bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-[#173f35]">Status History</h2>
          <ol className="mt-5 space-y-4 border-l-2 border-[#e8f0e9] pl-5">
            {(order.statusHistory || []).map(
              (
                entry: {
                  status: string;
                  note?: string;
                  role?: string;
                  changedAt: string;
                },
                idx: number
              ) => (
              <li key={`${entry.status}-${idx}`} className="relative">
                <span className="absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 border-white bg-[#173f35]" />
                <StatusBadge status={entry.status} />
                {entry.note && (
                  <p className="mt-2 text-sm text-[#17251c]">{entry.note}</p>
                )}
                <p className="mt-1 text-xs text-[#94a3b8]">
                  {entry.role || "SYSTEM"} &middot;{" "}
                  {new Date(entry.changedAt).toLocaleString("en-IN")}
                </p>
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </div>
  );
}
