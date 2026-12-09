import { redirect } from "next/navigation";
import { getVerifiedSessionUser } from "@/lib/auth-helpers";

export const dynamic = "force-dynamic";

export default async function AccountGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getVerifiedSessionUser();

  if (!user) {
    redirect("/login?callbackUrl=/account");
  }

  return <>{children}</>;
}
