"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useSession } from "next-auth/react";
import useCartStore from "@/store/cartStore";
import useWishlistStore from "@/store/wishlistStore";
import { performLogout } from "@/lib/logout";

export default function StoreHeader() {
  const pathname = usePathname();
  const { data: session, status } = useSession();

  const hasHydrated = useCartStore((state) => state.hasHydrated);
  const items = useCartStore((state) => state.items);
  const wishlistCount = useWishlistStore((state) => state.productIds.length);

  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  if (
    pathname.startsWith("/admin") ||
    pathname === "/login" ||
    pathname === "/register"
  ) {
    return null;
  }

  const cartCount = hasHydrated
    ? items.reduce((sum, item) => sum + item.quantity, 0)
    : 0;

  const isAuthenticated = status === "authenticated" && Boolean(session?.user);
  const isAdmin = session?.user?.role === "ADMIN";

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Products", href: "/products" },
    { name: "Categories", href: "/categories" },
    { name: "Wishlist", href: "/wishlist" },
    { name: "My Orders", href: "/orders" },
  ];

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[#e7e5dc] bg-[#faf9f5]/95 backdrop-blur-xl">
      <div className="cartora-container flex h-[76px] items-center justify-between gap-4">
        {/* Brand */}
        <Link
          href="/"
          className="flex shrink-0 items-center"
          aria-label="Cartora Home"
        >
          <img
            src="/images/cartora-logo.svg"
            alt="Cartora"
            className="h-9 w-auto"
          />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 lg:flex" aria-label="Main navigation">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`relative py-1 text-sm font-semibold transition-colors ${
                isActive(link.href)
                  ? "text-[#173f35]"
                  : "text-[#64748b] hover:text-[#173f35]"
              }`}
            >
              {link.name}
              {link.href === "/wishlist" && isAuthenticated && wishlistCount > 0 && (
                <span className="ml-1.5 rounded-full bg-[#e8f0e9] px-1.5 py-0.5 text-[10px] font-bold text-[#173f35]">
                  {wishlistCount}
                </span>
              )}
              {isActive(link.href) && (
                <span className="absolute inset-x-0 -bottom-1 h-0.5 rounded-full bg-[#c49a52]" />
              )}
            </Link>
          ))}

          {isAdmin && (
            <Link
              href="/admin"
              className="rounded-full bg-[#c49a52]/15 px-3.5 py-1.5 text-xs font-bold text-[#173f35] transition hover:bg-[#c49a52] hover:text-white"
            >
              Admin Panel
            </Link>
          )}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/cart"
            className={`relative inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
              isActive("/cart")
                ? "bg-[#103b2c] text-white"
                : "bg-[#173f35] text-white hover:bg-[#103b2c]"
            }`}
          >
            <span>Cart</span>
            <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#c49a52] px-1.5 text-[11px] font-bold text-white">
              {cartCount}
            </span>
          </Link>

          {isAuthenticated ? (
            <div className="relative hidden md:block">
              <button
                type="button"
                onClick={() => setUserMenuOpen((prev) => !prev)}
                aria-expanded={userMenuOpen}
                className="flex items-center gap-2 rounded-full border border-[#e7e5dc] bg-white py-1.5 pl-2 pr-3.5 text-sm font-semibold text-[#173f35] transition hover:border-[#173f35]"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#e8f0e9] text-xs font-bold text-[#173f35]">
                  {session.user?.name?.charAt(0).toUpperCase() || "U"}
                </span>
                <span className="max-w-[110px] truncate">
                  {session.user?.name?.split(" ")[0] || "Account"}
                </span>
                <span className="text-xs text-[#64748b]">▾</span>
              </button>

              {userMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setUserMenuOpen(false)}
                  />
                  <div className="absolute right-0 z-50 mt-2 w-56 rounded-2xl border border-[#e7e5dc] bg-white p-2 shadow-xl">
                    <div className="border-b border-[#f0eee6] px-3 py-2.5">
                      <p className="truncate text-sm font-bold text-[#173f35]">
                        {session.user?.name}
                      </p>
                      <p className="truncate text-xs text-[#64748b]">
                        {session.user?.email}
                      </p>
                    </div>

                    <div className="mt-1 space-y-0.5">
                      <Link
                        href="/account"
                        onClick={() => setUserMenuOpen(false)}
                        className="block rounded-xl px-3 py-2 text-sm font-medium text-[#17251c] hover:bg-[#e8f0e9]"
                      >
                        My Account
                      </Link>
                      <Link
                        href="/orders"
                        onClick={() => setUserMenuOpen(false)}
                        className="block rounded-xl px-3 py-2 text-sm font-medium text-[#17251c] hover:bg-[#e8f0e9]"
                      >
                        My Orders
                      </Link>
                      <Link
                        href="/wishlist"
                        onClick={() => setUserMenuOpen(false)}
                        className="block rounded-xl px-3 py-2 text-sm font-medium text-[#17251c] hover:bg-[#e8f0e9]"
                      >
                        Wishlist
                      </Link>
                      {isAdmin && (
                        <Link
                          href="/admin"
                          onClick={() => setUserMenuOpen(false)}
                          className="block rounded-xl px-3 py-2 text-sm font-semibold text-[#c49a52] hover:bg-[#faf9f5]"
                        >
                          Admin Panel
                        </Link>
                      )}
                    </div>

                    <div className="mt-1 border-t border-[#f0eee6] pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setUserMenuOpen(false);
                          performLogout("/");
                        }}
                        className="w-full rounded-xl px-3 py-2 text-left text-sm font-semibold text-red-600 hover:bg-red-50"
                      >
                        Logout
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="hidden items-center gap-2 md:flex">
              <Link
                href="/login"
                className="rounded-full border border-[#e7e5dc] bg-white px-4 py-2 text-sm font-semibold text-[#173f35] transition hover:border-[#173f35]"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-full bg-[#e8f0e9] px-4 py-2 text-sm font-semibold text-[#173f35] transition hover:bg-[#173f35] hover:text-white"
              >
                Register
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="rounded-xl border border-[#e7e5dc] bg-white px-3 py-2 text-lg text-[#173f35] lg:hidden"
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <nav
          className="border-t border-[#e7e5dc] bg-[#faf9f5] px-5 py-5 lg:hidden"
          aria-label="Mobile navigation"
        >
          <div className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={`rounded-xl px-3 py-2.5 text-sm font-semibold ${
                  isActive(link.href)
                    ? "bg-[#173f35] text-white"
                    : "text-[#17251c] hover:bg-[#e8f0e9]"
                }`}
              >
                {link.name}
              </Link>
            ))}

            {isAdmin && (
              <Link
                href="/admin"
                onClick={() => setMenuOpen(false)}
                className="rounded-xl bg-[#c49a52]/15 px-3 py-2.5 text-sm font-bold text-[#173f35]"
              >
                Admin Panel
              </Link>
            )}

            <div className="mt-2 border-t border-[#e7e5dc] pt-3">
              {isAuthenticated ? (
                <div className="flex flex-col gap-2">
                  <Link
                    href="/account"
                    onClick={() => setMenuOpen(false)}
                    className="rounded-xl bg-white px-3 py-2.5 text-sm font-semibold text-[#173f35]"
                  >
                    Account ({session.user?.name?.split(" ")[0] || "Profile"})
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      performLogout("/");
                    }}
                    className="rounded-xl bg-red-50 px-3 py-2.5 text-left text-sm font-semibold text-red-600"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    href="/login"
                    onClick={() => setMenuOpen(false)}
                    className="rounded-xl border border-[#173f35] py-2.5 text-center text-sm font-semibold text-[#173f35]"
                  >
                    Login
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMenuOpen(false)}
                    className="rounded-xl bg-[#173f35] py-2.5 text-center text-sm font-semibold text-white"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
