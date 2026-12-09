import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-[#faf9f5] px-5">
      <div className="max-w-xl text-center">
        <p className="text-sm font-bold uppercase tracking-[4px] text-[#c49a52]">
          Cartora Store
        </p>

        <h1 className="mt-6 text-8xl font-extrabold text-[#173f35]">404</h1>

        <h2 className="mt-5 text-2xl font-bold text-[#173f35]">
          Looks like you&apos;re lost.
        </h2>

        <p className="mt-4 leading-7 text-[#64748b]">
          The page you&apos;re looking for doesn&apos;t exist, may have been
          moved, or is temporarily unavailable.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="rounded-full bg-[#173f35] px-8 py-3 font-semibold text-white transition hover:bg-[#103b2c]"
          >
            Back to Home
          </Link>

          <Link
            href="/products"
            className="rounded-full border border-[#173f35] px-8 py-3 font-semibold text-[#173f35] transition hover:bg-[#e8f0e9]"
          >
            Explore Products
          </Link>
        </div>
      </div>
    </main>
  );
}
