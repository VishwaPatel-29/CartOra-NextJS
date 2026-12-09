"use client";

import Link from "next/link";

export function GoogleIcon() {
  return (
    <svg aria-hidden="true" className="h-5 w-5 shrink-0" viewBox="0 0 24 24">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export function EyeIcon({ open }: { open: boolean }) {
  return open ? (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.9}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
      />
    </svg>
  ) : (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.9}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
      />
    </svg>
  );
}

export function MailIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.8}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
      />
    </svg>
  );
}

export function LockIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.8}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
      />
    </svg>
  );
}

export function UserIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.8}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
      />
    </svg>
  );
}

type AuthShellProps = {
  mode: "login" | "register";
  callbackUrl: string;
  children: React.ReactNode;
};

export default function AuthShell({
  mode,
  callbackUrl,
  children,
}: AuthShellProps) {
  const loginHref =
    callbackUrl !== "/"
      ? `/login?callbackUrl=${encodeURIComponent(callbackUrl)}`
      : "/login";
  const registerHref =
    callbackUrl !== "/"
      ? `/register?callbackUrl=${encodeURIComponent(callbackUrl)}`
      : "/register";

  return (
    <main className="min-h-screen bg-[#faf9f5] text-[#17251c] lg:grid lg:grid-cols-[1.08fr_1fr]">
      {/* Left Full-Bleed Architectural Atelier Panel (Desktop) */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#0e2d24] p-10 text-white xl:p-14 lg:flex">
        {/* Subtle Editorial Background Photography & Deep Emerald Veil */}
        <img
          src={
            mode === "login"
              ? "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1200&q=80"
              : "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80"
          }
          alt="Cartora curated living interior"
          className="absolute inset-0 h-full w-full object-cover opacity-25 mix-blend-luminosity"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#0d2b22]/95 via-[#173f35]/90 to-[#0a231c]/95" />

        {/* Architectural Hairline Circles & Gold Glow */}
        <div className="pointer-events-none absolute -right-28 top-16 h-[420px] w-[420px] rounded-full border border-[#c49a52]/20" />
        <div className="pointer-events-none absolute -right-14 top-32 h-[300px] w-[300px] rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-[#c49a52]/10 blur-3xl" />

        {/* Top Bar inside Showcase */}
        <div className="relative z-10 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-3 text-2xl font-black tracking-[-1px] text-white transition hover:opacity-90"
          >
            <img
              src="/images/cartora-logo.svg"
              alt="Cartora"
              className="h-9 w-9 rounded-xl bg-white/95 p-1 shadow-sm"
            />
            <span>
              cartora<span className="text-[#c49a52]">.</span>
            </span>
          </Link>

          <Link
            href="/products"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs font-semibold tracking-wide text-white/90 backdrop-blur-md transition hover:border-[#c49a52] hover:bg-white/10"
          >
            <span>Browse Collection</span>
            <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>

        {/* Center Editorial Statement */}
        <div className="relative z-10 my-auto max-w-lg py-10">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-[#c49a52]/35 bg-[#c49a52]/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[2.5px] text-[#ecd198]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#c49a52]" />
            {mode === "login" ? "Member Atelier" : "Private Membership"}
          </div>

          <h1 className="mt-6 text-4xl font-black leading-[1.08] tracking-[-1.2px] xl:text-5xl">
            {mode === "login" ? (
              <>
                Elevated essentials,
                <span className="mt-2 block font-serif font-normal italic text-[#ecd198]">
                  always within reach.
                </span>
              </>
            ) : (
              <>
                Crafted for homes
                <span className="mt-2 block font-serif font-normal italic text-[#ecd198]">
                  that value detail.
                </span>
              </>
            )}
          </h1>

          <p className="mt-5 text-sm leading-7 text-white/75 xl:text-base">
            {mode === "login"
              ? "Sign in to access your synchronized cart, saved wishlist pieces, live COD order tracking, and verified purchase reviews."
              : "Create your Cartora profile in seconds to unlock seamless cross-device cart sync, wishlist curation, and doorstep Cash on Delivery."}
          </p>

          {/* Architectural Showcase Card */}
          <div className="mt-9 rounded-3xl border border-white/15 bg-white/[0.06] p-6 backdrop-blur-md">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[2px] text-[#ecd198]">
                  Cartora Promise
                </p>
                <p className="mt-1 text-base font-bold text-white">
                  Zero-Risk Cash on Delivery
                </p>
              </div>
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#c49a52] text-lg font-black text-[#103b2c] shadow-lg shadow-[#c49a52]/20">
                ✓
              </span>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-4 text-left">
              <div>
                <p className="text-lg font-black text-white">₹999+</p>
                <p className="text-[11px] text-white/65">Free shipping</p>
              </div>
              <div>
                <p className="text-lg font-black text-white">7 Days</p>
                <p className="text-[11px] text-white/65">Return window</p>
              </div>
              <div>
                <p className="text-lg font-black text-white">100%</p>
                <p className="text-[11px] text-white/65">Verified reviews</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Quiet Attribution Line */}
        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-5 text-xs text-white/55">
          <span>Thoughtfully curated commerce</span>
          <span>Encrypted session &middot; Cash on Delivery</span>
        </div>
      </aside>

      {/* Right Workspace Column */}
      <section className="flex min-h-screen flex-col justify-between bg-[#faf9f5] px-5 py-6 sm:px-10 sm:py-8 lg:px-12 xl:px-16">
        {/* Compact Top Navigation */}
        <header className="mx-auto flex w-full max-w-[440px] items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xl font-black tracking-[-1px] text-[#173f35] lg:hidden"
          >
            <img
              src="/images/cartora-logo.svg"
              alt="Cartora"
              className="h-8 w-8 rounded-lg object-contain"
            />
            <span>
              cartora<span className="text-[#c49a52]">.</span>
            </span>
          </Link>

          <Link
            href="/"
            className="hidden items-center gap-1.5 text-xs font-bold uppercase tracking-[1.8px] text-[#64748b] transition hover:text-[#173f35] lg:inline-flex"
          >
            <span aria-hidden="true">&larr;</span>
            <span>Return to Store</span>
          </Link>

          <Link
            href="/products"
            className="rounded-full border border-[#e2dfd4] bg-white px-3.5 py-1.5 text-xs font-bold text-[#173f35] shadow-xs transition hover:border-[#173f35]"
          >
            Shop All
          </Link>
        </header>

        {/* Centered Crisp Form Container */}
        <div className="mx-auto my-auto w-full max-w-[440px] py-8">
          {/* Underline Segmented Switcher */}
          <nav
            aria-label="Authentication mode"
            className="mb-8 grid grid-cols-2 border-b border-[#e4e1d6]"
          >
            <Link
              href={loginHref}
              className={`border-b-2 pb-3.5 text-center text-sm font-bold tracking-wide transition ${
                mode === "login"
                  ? "border-[#173f35] text-[#173f35]"
                  : "border-transparent text-[#64748b] hover:text-[#173f35]"
              }`}
            >
              Sign In
            </Link>
            <Link
              href={registerHref}
              className={`border-b-2 pb-3.5 text-center text-sm font-bold tracking-wide transition ${
                mode === "register"
                  ? "border-[#173f35] text-[#173f35]"
                  : "border-transparent text-[#64748b] hover:text-[#173f35]"
              }`}
            >
              Create Account
            </Link>
          </nav>

          <div className="rounded-[28px] border border-[#e7e5dc] bg-white p-6 shadow-xl shadow-[#173f35]/[0.05] sm:p-8">
            {children}
          </div>
        </div>

        {/* Footer Legal Links */}
        <footer className="mx-auto flex w-full max-w-[440px] flex-wrap items-center justify-between gap-2 text-[11px] text-[#64748b]">
          <span>Cartora Storefront</span>
          <div className="flex items-center gap-4">
            <Link href="/about" className="hover:text-[#173f35]">
              About
            </Link>
            <Link href="/terms" className="hover:text-[#173f35]">
              Terms
            </Link>
            <Link href="/contact" className="hover:text-[#173f35]">
              Support
            </Link>
          </div>
        </footer>
      </section>
    </main>
  );
}
