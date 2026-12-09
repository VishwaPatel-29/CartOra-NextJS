"use client";

export default function AdminError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="rounded-3xl border border-[#e7e5dc] bg-white p-10 text-center">
      <h2 className="text-2xl font-bold text-[#173f35]">
        Admin panel error
      </h2>
      <p className="mt-2 text-sm text-[#64748b]">
        Something went wrong while loading this admin view.
      </p>
      <button
        type="button"
        onClick={() => reset()}
        className="mt-6 rounded-full bg-[#173f35] px-7 py-3 text-sm font-bold text-white"
      >
        Try Again
      </button>
    </div>
  );
}
