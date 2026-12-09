export default function ProductsLoading() {
  return (
    <main className="min-h-screen bg-[#faf9f5] py-12">
      <div className="cartora-container animate-pulse">
        <div className="h-10 w-64 rounded-xl bg-[#e7e5dc]" />
        <div className="mt-8 grid gap-8 lg:grid-cols-[270px_1fr]">
          <div className="h-96 rounded-2xl bg-white" />
          <div className="grid grid-cols-2 gap-5 md:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-80 rounded-2xl bg-white p-4">
                <div className="aspect-square rounded-xl bg-[#e8ebe3]" />
                <div className="mt-4 h-4 w-3/4 rounded bg-[#e8ebe3]" />
                <div className="mt-2 h-4 w-1/3 rounded bg-[#e8ebe3]" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
