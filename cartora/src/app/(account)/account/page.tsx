import Link from "next/link";
import { redirect } from "next/navigation";
import { getVerifiedSessionUser } from "@/lib/auth-helpers";
import AccountNav from "@/components/AccountNav";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const user = await getVerifiedSessionUser();

  if (!user) {
    redirect("/login?callbackUrl=/account");
  }

  const cards = [
    {
      title: "My Orders",
      description: "Track active orders, view timelines, cancel or request returns.",
      href: "/orders",
      icon: "📦",
    },
    {
      title: "My Wishlist",
      description: "View saved favorites and move them to your cart anytime.",
      href: "/wishlist",
      icon: "♡",
    },
    {
      title: "Shopping Cart",
      description: "Review your cart items and proceed to COD checkout.",
      href: "/cart",
      icon: "🛍",
    },
    {
      title: "Browse Products",
      description: "Explore new arrivals, filters, and curated collections.",
      href: "/products",
      icon: "⌕",
    },
  ];

  return (
    <main className="min-h-screen bg-[#faf9f5] py-12">
      <div className="cartora-container max-w-5xl">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[3px] text-[#c49a52]">
            Customer Account
          </p>
          <h1 className="mt-3 text-4xl font-black tracking-[-1px] text-[#173f35]">
            Welcome back, {user.name?.split(" ")[0] || "there"}!
          </h1>
          <p className="mt-2 text-sm text-[#64748b]">
            Manage your Cartora profile, saved products, and order history.
          </p>
        </div>

        <AccountNav />

        {/* Profile Card */}
        <section className="mb-10 rounded-3xl bg-[#173f35] p-7 text-white shadow-lg md:p-10">
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-5">
              {user.image ? (
                <img
                  src={user.image}
                  alt={user.name || "User profile"}
                  className="h-20 w-20 rounded-full border-4 border-white/20 object-cover"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#c49a52] text-3xl font-bold text-white">
                  {user.name?.charAt(0).toUpperCase() || "U"}
                </div>
              )}

              <div>
                <h2 className="text-2xl font-bold">
                  {user.name || "Cartora Customer"}
                </h2>
                <p className="mt-1 text-sm text-white/75">{user.email}</p>
                <span className="mt-3 inline-block rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold">
                  {user.role === "ADMIN" ? "Administrator Account" : "Customer Account"}
                </span>
              </div>
            </div>

            {user.role === "ADMIN" && (
              <Link
                href="/admin"
                className="rounded-full bg-[#c49a52] px-6 py-3 text-sm font-bold text-white transition hover:bg-white hover:text-[#173f35]"
              >
                Open Admin Panel &rarr;
              </Link>
            )}
          </div>
        </section>

        <h2 className="mb-5 text-xl font-bold text-[#173f35]">
          Quick Shortcuts
        </h2>

        <div className="grid gap-5 sm:grid-cols-2">
          {cards.map((card) => (
            <Link
              key={card.href}
              href={card.href}
              className="group rounded-2xl border border-[#e7e5dc] bg-white p-6 transition hover:-translate-y-1 hover:border-[#173f35] hover:shadow-lg"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#e8f0e9] text-2xl text-[#173f35]">
                {card.icon}
              </div>
              <h3 className="text-lg font-bold text-[#173f35]">{card.title}</h3>
              <p className="mt-2 text-sm text-[#64748b]">{card.description}</p>
              <p className="mt-4 text-sm font-bold text-[#c49a52] transition group-hover:translate-x-1">
                Open &rarr;
              </p>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
