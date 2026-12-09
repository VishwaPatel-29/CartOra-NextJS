import Link from "next/link";
import { redirect } from "next/navigation";
import { getVerifiedSessionUser } from "@/lib/auth-helpers";
import AdminShell from "@/components/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getVerifiedSessionUser();

  if (!user) {
    redirect("/login?callbackUrl=/admin");
  }

  if (user.role !== "ADMIN") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#faf9f5] px-5">
        <div className="max-w-md rounded-3xl border border-[#e7e5dc] bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-2xl font-bold text-red-600">
            !
          </div>
          <p className="mt-5 text-xs font-bold uppercase tracking-[3px] text-[#c49a52]">
            403 Access Denied
          </p>
          <h1 className="mt-2 text-2xl font-black text-[#173f35]">
            Admin access required
          </h1>
          <p className="mt-3 text-sm leading-6 text-[#64748b]">
            Your account ({user.email}) does not have administrator permissions
            to view this area.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/"
              className="flex-1 rounded-full bg-[#173f35] py-3 text-sm font-bold text-white hover:bg-[#103b2c]"
            >
              Back to Store
            </Link>
            <Link
              href="/account"
              className="flex-1 rounded-full border border-[#e7e5dc] py-3 text-sm font-bold text-[#173f35] hover:bg-[#faf9f5]"
            >
              My Account
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return <AdminShell user={user}>{children}</AdminShell>;
}
