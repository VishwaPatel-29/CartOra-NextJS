"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { performLogout } from "@/lib/logout";

const adminLinks = [
  { name: "Dashboard", href: "/admin", icon: "▦" },
  { name: "Products", href: "/admin/products", icon: "◇" },
  { name: "Orders", href: "/admin/orders", icon: "▤" },
  { name: "Users", href: "/admin/users", icon: "☺" },
  { name: "Reviews", href: "/admin/reviews", icon: "★" },
];

export default function AdminShell({
  user,
  children,
}: {
  user: { name?: string; email?: string };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  function isActive(href: string) {
    if (href === "/admin") return pathname === "/admin";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <div className="min-h-screen bg-[#f5f6f1] text-[#17251c]">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[#e5e7de] bg-white">
        <div className="mx-auto flex h-16 max-w-[1520px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-label="Toggle admin sidebar"
              className="rounded-xl border border-[#e5e7de] px-3 py-1.5 text-lg text-[#173f35] md:hidden"
            >
              {sidebarOpen ? "✕" : "☰"}
            </button>

            <Link
              href="/admin"
              className="flex items-center gap-2.5 text-2xl font-black tracking-[-1px] text-[#173f35]"
            >
              <img
                src="/images/cartora-logo.svg"
                alt="Cartora"
                className="h-7 w-7 rounded-lg object-contain"
              />
              <span>
                cartora<span className="text-[#c49a52]">.</span>
              </span>
              <span className="rounded-full bg-[#e8f0e9] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#173f35]">
                Admin
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-xs font-bold text-[#173f35]">
                {user.name || "Admin"}
              </p>
              <p className="text-[11px] text-[#64748b]">{user.email}</p>
            </div>

            <Link
              href="/"
              className="rounded-full border border-[#e5e7de] bg-[#faf9f5] px-4 py-2 text-xs font-bold text-[#173f35] transition hover:border-[#173f35]"
            >
              Back to Store &rarr;
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1520px]">
        {/* Sidebar */}
        <aside
          className={`${
            sidebarOpen ? "fixed inset-y-16 left-0 z-30 block w-64 shadow-xl" : "hidden"
          } border-r border-[#e5e7de] bg-white p-5 md:sticky md:top-16 md:block md:h-[calc(100vh-4rem)] md:w-64 md:shrink-0`}
        >
          <p className="mb-3 px-3 text-[11px] font-bold uppercase tracking-[2px] text-[#64748b]">
            Management
          </p>

          <nav className="space-y-1.5" aria-label="Admin navigation">
            {adminLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                    active
                      ? "bg-[#173f35] text-white shadow-sm"
                      : "text-[#64748b] hover:bg-[#e8f0e9] hover:text-[#173f35]"
                  }`}
                >
                  <span className="text-base">{link.icon}</span>
                  <span>{link.name}</span>
                </Link>
              );
            })}
          </nav>

          <div className="mt-8 space-y-2 border-t border-[#f0eee6] pt-5">
            <Link
              href="/"
              onClick={() => setSidebarOpen(false)}
              className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold text-[#173f35] hover:bg-[#faf9f5]"
            >
              <span>↗</span>
              <span>Back to Store</span>
            </Link>

            <button
              type="button"
              onClick={() => performLogout("/login")}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-left text-sm font-semibold text-red-600 hover:bg-red-50"
            >
              <span>⎋</span>
              <span>Logout</span>
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="min-w-0 flex-1 p-5 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
