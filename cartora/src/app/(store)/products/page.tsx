import { Suspense } from "react";
import ProductsCatalogClient from "@/components/ProductsCatalogClient";
import { queryProducts } from "@/lib/services/productService";
import type { ProductItem } from "@/lib/types";

export const revalidate = 60;

type SearchParamsInput = Promise<{
  search?: string;
  category?: string;
  subCategory?: string;
  brand?: string;
  minPrice?: string;
  maxPrice?: string;
  sort?: string;
  page?: string;
}>;

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: SearchParamsInput;
}) {
  const params = await searchParams;

  const currentFilters = {
    search: params.search || "",
    category: params.category || "",
    subCategory: params.subCategory || "",
    brand: params.brand || "",
    minPrice: params.minPrice || "",
    maxPrice: params.maxPrice || "",
    sort: params.sort || "newest",
  };

  let data: {
    products: ProductItem[];
    pagination: { page: number; limit: number; total: number; totalPages: number };
  } = {
    products: [],
    pagination: { page: 1, limit: 12, total: 0, totalPages: 1 },
  };

  try {
    data = await queryProducts({
      ...currentFilters,
      page: params.page || "1",
      limit: 12,
    });
  } catch (error) {
    console.error("Products page load error:", error);
  }

  return (
    <main className="pb-12">
      <div className="mb-8 rounded-3xl border border-[#e7e5dc] bg-[#f0f1e9] p-6 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[3px] text-[#c49a52]">
          Cartora Storefront
        </p>
        <h1 className="mt-2 text-3xl font-black tracking-[-1px] text-[#173f35] sm:text-4xl">
          All Products<span className="text-[#c49a52]">.</span>
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-6 text-[#64748b]">
          Browse our full catalog and refine by category, subcategory, brand, or
          price.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="py-10 text-sm text-[#64748b]">
            Loading catalog...
          </div>
        }
      >
        <ProductsCatalogClient
          products={data.products}
          pagination={data.pagination}
          currentFilters={currentFilters}
        />
      </Suspense>
    </main>
  );
}
