"use client";

export default function ProductsError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="rounded-3xl border border-[#e7e5dc] bg-white p-10 text-center">
      <p className="text-xs font-bold uppercase tracking-[3px] text-[#c49a52]">
        Catalog Error
      </p>
      <h2 className="mt-3 text-2xl font-bold text-[#173f35]">
        Unable to load products
      </h2>
      <p className="mt-2 text-sm text-[#64748b]">
        Something went wrong while fetching products.
      </p>
      <button
        type="button"
        onClick={() => reset()}
        className="mt-6 rounded-full bg-[#173f35] px-7 py-3 text-sm font-bold text-white hover:bg-[#103b2c]"
      >
        Try Again
      </button>
    </div>
  );
}
