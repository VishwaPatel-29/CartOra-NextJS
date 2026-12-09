import Link from "next/link";

export default function OrderNotFound() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-[#faf9f5] px-5">
      <div className="max-w-md rounded-3xl border border-[#e7e5dc] bg-white p-10 text-center">
        <p className="text-xs font-bold uppercase tracking-[3px] text-[#c49a52]">
          404 Order Not Found
        </p>
        <h1 className="mt-3 text-2xl font-black text-[#173f35]">
          Order unavailable
        </h1>
        <p className="mt-2 text-sm text-[#64748b]">
          We could not find this order or you do not have permission to view it.
        </p>
        <Link
          href="/orders"
          className="mt-6 inline-block rounded-full bg-[#173f35] px-7 py-3 text-sm font-bold text-white"
        >
          Back to My Orders
        </Link>
      </div>
    </main>
  );
}
