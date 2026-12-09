"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { performLogout } from "@/lib/logout";

export default function AccountNav() {
  const pathname = usePathname();

  const items = [
    { label: "Profile Overview", href: "/account" },
    { label: "My Orders", href: "/orders" },
    { label: "My Wishlist", href: "/wishlist" },
    { label: "Shopping Cart", href: "/cart" },
  ];

  return (
    <nav
      aria-label="Account navigation"
      className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e7e5dc] bg-white p-3 shadow-sm"
    >
      <div className="flex flex-wrap gap-2">
        {items.map((item) => {
          const active =
            pathname === item.href ||
            (item.href === "/orders" && pathname.startsWith("/orders/"));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                active
                  ? "bg-[#173f35] text-white"
                  : "text-[#64748b] hover:bg-[#e8f0e9] hover:text-[#173f35]"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => performLogout("/")}
        className="rounded-xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
      >
        Logout
      </button>
    </nav>
  );
}
