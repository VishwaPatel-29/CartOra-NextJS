"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function StoreFooter() {
  const pathname = usePathname();

  if (
    pathname.startsWith("/admin") ||
    pathname === "/login" ||
    pathname === "/register"
  ) {
    return null;
  }

  return (
    <footer className="mt-auto bg-[#173f35] text-white">
      <div className="cartora-container grid gap-10 py-14 sm:grid-cols-2 md:grid-cols-4">
        <div className="sm:col-span-2 md:col-span-1">
          <Link href="/" className="text-3xl font-black tracking-[-1.5px]">
            cartora<span className="text-[#c49a52]">.</span>
          </Link>

          <p className="mt-4 max-w-xs text-sm leading-7 text-white/70">
            Thoughtfully curated everyday essentials with simple ordering and
            reliable Cash on Delivery across India.
          </p>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-[#c49a52]">
            Shop
          </h3>
          <div className="flex flex-col gap-3 text-sm text-white/70">
            <Link href="/" className="hover:text-white">
              Home
            </Link>
            <Link href="/products" className="hover:text-white">
              All Products
            </Link>
            <Link href="/categories" className="hover:text-white">
              Categories
            </Link>
            <Link href="/cart" className="hover:text-white">
              Shopping Cart
            </Link>
          </div>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-[#c49a52]">
            Customer
          </h3>
          <div className="flex flex-col gap-3 text-sm text-white/70">
            <Link href="/account" className="hover:text-white">
              My Account
            </Link>
            <Link href="/orders" className="hover:text-white">
              My Orders
            </Link>
            <Link href="/wishlist" className="hover:text-white">
              Wishlist
            </Link>
            <Link href="/login" className="hover:text-white">
              Sign In
            </Link>
          </div>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-[#c49a52]">
            Company
          </h3>
          <div className="flex flex-col gap-3 text-sm text-white/70">
            <Link href="/about" className="hover:text-white">
              About Cartora
            </Link>
            <Link href="/contact" className="hover:text-white">
              Contact Support
            </Link>
            <Link href="/terms" className="hover:text-white">
              Terms &amp; Return Policy
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="cartora-container flex flex-col justify-between gap-3 py-6 text-xs text-white/55 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} Cartora. All rights reserved.</p>
          <p>Cash on Delivery &middot; 7-Day Returns on Eligible Orders</p>
        </div>
      </div>
    </footer>
  );
}
