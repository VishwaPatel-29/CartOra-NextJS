import { Suspense } from "react";
import ProductsFilterSidebar from "@/components/ProductsFilterSidebar";
import { queryProducts } from "@/lib/services/productService";

export default async function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let filters = {
    categories: [] as string[],
    subCategories: [] as string[],
    brands: [] as string[],
  };

  try {
    const res = await queryProducts({ limit: 1 });
    filters = res.filters;
  } catch {
    // Graceful fallback if DB is temporarily unreachable
  }

  return (
    <div className="min-h-screen bg-[#faf9f5]">
      <div className="cartora-container grid gap-8 py-8 lg:grid-cols-[260px_1fr]">
        <Suspense
          fallback={
            <div className="h-80 animate-pulse rounded-2xl bg-white" />
          }
        >
          <ProductsFilterSidebar
            categories={filters.categories}
            subCategories={filters.subCategories}
            brands={filters.brands}
          />
        </Suspense>

        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
