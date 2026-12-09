import { redirect } from "next/navigation";
import { getVerifiedSessionUser } from "@/lib/auth-helpers";
import { getOrders } from "@/lib/services/orderService";
import OrdersClient from "@/components/OrdersClient";
import type { OrderRecord } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const user = await getVerifiedSessionUser();

  if (!user) {
    redirect("/login?callbackUrl=/orders");
  }

  let initialOrders: OrderRecord[] = [];
  try {
    const result = await getOrders({ user });
    initialOrders = result.orders || [];
  } catch (error) {
    console.error("Orders page load error:", error);
  }

  return <OrdersClient initialOrders={initialOrders} />;
}
