export default function ProductDetailLoading() {
  return (
    <div className="animate-pulse space-y-8">
      <div className="grid gap-10 md:grid-cols-2">
        <div className="aspect-square rounded-3xl bg-[#e7e5dc]" />
        <div className="space-y-4 py-4">
          <div className="h-5 w-32 rounded bg-[#e7e5dc]" />
          <div className="h-10 w-3/4 rounded bg-[#e7e5dc]" />
          <div className="h-8 w-1/3 rounded bg-[#e7e5dc]" />
          <div className="h-32 rounded-2xl bg-white" />
        </div>
      </div>
    </div>
  );
}
