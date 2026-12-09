import { redirect } from "next/navigation";
import { getVerifiedSessionUser } from "@/lib/auth-helpers";
import CheckoutClient from "@/components/CheckoutClient";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const user = await getVerifiedSessionUser();

  if (!user) {
    redirect("/login?callbackUrl=/checkout");
  }

  return <CheckoutClient userName={user.name || ""} />;
}
