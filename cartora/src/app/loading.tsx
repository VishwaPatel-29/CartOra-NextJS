export default function Loading() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-[#faf9f5] px-5">
      <div className="text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#173f35] text-3xl font-bold text-white shadow-lg">
          C
        </div>

        <h2 className="mt-5 text-2xl font-bold text-[#173f35]">
          Cartora<span className="text-[#c49a52]">.</span>
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          Preparing your shopping experience...
        </p>

        <div className="mx-auto mt-6 h-1.5 w-48 overflow-hidden rounded-full bg-[#e5e9e3]">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-[#c49a52]" />
        </div>
      </div>
    </main>
  );
}