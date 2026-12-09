import { notFound, redirect } from "next/navigation";
import { getVerifiedSessionUser } from "@/lib/auth-helpers";
import { isValidUuid } from "@/lib/supabase";
import { getOrderById } from "@/lib/services/orderService";
import OrderDetailClient from "@/components/OrderDetailClient";

export const dynamic = "force-dynamic";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getVerifiedSessionUser();
  const { id } = await params;

  if (!user) {
    redirect(`/login?callbackUrl=/orders/${id}`);
  }

  if (!isValidUuid(id)) {
    notFound();
  }

  let order = null;
  try {
    order = await getOrderById(id, user);
  } catch (error) {
    console.error("Order detail load error:", error);
  }

  if (!order) {
    notFound();
  }

  return <OrderDetailClient initialOrder={order} />;
}
