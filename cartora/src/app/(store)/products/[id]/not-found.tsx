import Link from "next/link";

export default function ProductNotFound() {
  return (
    <div className="rounded-3xl border border-[#e7e5dc] bg-white p-12 text-center">
      <p className="text-xs font-bold uppercase tracking-[3px] text-[#c49a52]">
        404 Product Not Found
      </p>
      <h1 className="mt-3 text-3xl font-black text-[#173f35]">
        This product is unavailable
      </h1>
      <p className="mt-3 text-sm text-[#64748b]">
        The product you requested may have been removed or deactivated.
      </p>
      <Link
        href="/products"
        className="mt-6 inline-block rounded-full bg-[#173f35] px-7 py-3 text-sm font-bold text-white hover:bg-[#103b2c]"
      >
        Browse All Products
      </Link>
    </div>
  );
}
