"use client";

import Link from "next/link";

export default function AccountError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-[#faf9f5] px-5">
      <div className="max-w-md rounded-3xl border border-[#e7e5dc] bg-white p-8 text-center">
        <h1 className="text-2xl font-bold text-[#173f35]">
          Could not load your account page
        </h1>
        <p className="mt-2 text-sm text-[#64748b]">
          Please try again or return to the storefront.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="rounded-full bg-[#173f35] px-6 py-2.5 text-sm font-bold text-white"
          >
            Retry
          </button>
          <Link
            href="/"
            className="rounded-full border border-[#e7e5dc] px-6 py-2.5 text-sm font-bold text-[#173f35]"
          >
            Home
          </Link>
        </div>
      </div>
    </main>
  );
}
