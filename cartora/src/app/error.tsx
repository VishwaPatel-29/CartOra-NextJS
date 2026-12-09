"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  return (
    <main className="flex min-h-[80vh] items-center justify-center bg-[#faf9f5] px-5">
      <div className="max-w-lg text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-3xl text-red-600">
          !
        </div>

        <p className="mt-6 text-sm font-bold uppercase tracking-[3px] text-[#c49a52]">
          Something went wrong
        </p>

        <h1 className="mt-3 text-3xl font-bold text-[#173f35]">
          We couldn&apos;t load this page.
        </h1>

        <p className="mt-4 text-sm leading-7 text-[#64748b]">
          An unexpected error occurred. Please try again.
        </p>

        <button
          type="button"
          onClick={() => reset()}
          className="mt-8 rounded-full bg-[#173f35] px-8 py-3 font-semibold text-white transition hover:bg-[#103b2c]"
        >
          Try Again
        </button>
      </div>
    </main>
  );
}
