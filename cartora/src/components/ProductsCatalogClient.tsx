"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import EmptyState from "@/components/EmptyState";
import { useDebounce } from "@/hooks/useDebounce";
import type { ProductItem } from "@/lib/types";

type ProductsCatalogClientProps = {
  products: ProductItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  currentFilters: {
    search: string;
    category: string;
    subCategory: string;
    brand: string;
    minPrice: string;
    maxPrice: string;
    sort: string;
  };
};

export default function ProductsCatalogClient({
  products,
  pagination,
  currentFilters,
}: ProductsCatalogClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [searchInput, setSearchInput] = useState(currentFilters.search);
  const debouncedSearch = useDebounce(searchInput, 400);
  const prevDebouncedRef = useRef(debouncedSearch);

  const updateQuery = useCallback(
    (updates: Record<string, string>) => {
      const params = new URLSearchParams(searchParams.toString());

      Object.entries(updates).forEach(([key, value]) => {
        if (value && value.trim() !== "") {
          params.set(key, value.trim());
        } else {
          params.delete(key);
        }
      });

      if (!("page" in updates)) {
        params.delete("page");
      }

      const qs = params.toString();
      router.push(qs ? `/products?${qs}` : "/products");
    },
    [searchParams, router]
  );

  useEffect(() => {
    if (prevDebouncedRef.current === debouncedSearch) return;
    prevDebouncedRef.current = debouncedSearch;
    if (debouncedSearch !== currentFilters.search) {
      updateQuery({ search: debouncedSearch });
    }
  }, [debouncedSearch, currentFilters.search, updateQuery]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    updateQuery({ search: searchInput });
  }

  return (
    <div className="space-y-6">
      {/* Top Bar: Search & Sort */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[#e7e5dc] bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <form
          onSubmit={handleSearchSubmit}
          className="flex flex-1 items-center gap-2"
        >
          <label htmlFor="catalog-search" className="sr-only">
            Search products
          </label>
          <input
            id="catalog-search"
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search products, brands, or categories..."
            className="w-full rounded-xl border border-[#e7e5dc] bg-[#faf9f5] px-4 py-2.5 text-sm outline-none focus:border-[#173f35]"
          />
          <button
            type="submit"
            className="shrink-0 rounded-xl bg-[#173f35] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#103b2c]"
          >
            Search
          </button>
        </form>

        <div className="flex items-center gap-2">
          <label
            htmlFor="catalog-sort"
            className="text-xs font-bold uppercase tracking-wider text-[#64748b]"
          >
            Sort
          </label>
          <select
            id="catalog-sort"
            value={currentFilters.sort}
            onChange={(e) => updateQuery({ sort: e.target.value })}
            className="rounded-xl border border-[#e7e5dc] bg-[#faf9f5] px-3 py-2.5 text-sm font-medium text-[#173f35] outline-none focus:border-[#173f35]"
          >
            <option value="newest">Newest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>
      </div>

      {/* Active summary */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[#64748b]">
        <p>
          Showing{" "}
          <span className="font-bold text-[#173f35]">{products.length}</span>{" "}
          of{" "}
          <span className="font-bold text-[#173f35]">{pagination.total}</span>{" "}
          products
        </p>

        <div className="flex flex-wrap gap-2">
          {currentFilters.category && (
            <span className="rounded-full bg-[#e8f0e9] px-3 py-1 text-xs font-bold text-[#173f35]">
              {currentFilters.category}
            </span>
          )}
          {currentFilters.subCategory && (
            <span className="rounded-full bg-[#e8f0e9] px-3 py-1 text-xs font-bold text-[#173f35]">
              {currentFilters.subCategory}
            </span>
          )}
          {currentFilters.brand && (
            <span className="rounded-full bg-[#e8f0e9] px-3 py-1 text-xs font-bold text-[#173f35]">
              {currentFilters.brand}
            </span>
          )}
        </div>
      </div>

      {products.length === 0 ? (
        <EmptyState
          icon="⌕"
          title="No matching products"
          description="Try adjusting your search keywords, category, or price range to discover more items."
          buttonText="Clear Filters"
          buttonLink="/products"
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:gap-6 xl:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <button
            type="button"
            disabled={pagination.page <= 1}
            onClick={() => updateQuery({ page: String(pagination.page - 1) })}
            className="rounded-xl border border-[#e7e5dc] bg-white px-4 py-2 text-sm font-semibold text-[#173f35] hover:bg-[#e8f0e9] disabled:opacity-40"
          >
            &larr; Prev
          </button>

          {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(
            (pageNum) => (
              <button
                key={pageNum}
                type="button"
                onClick={() => updateQuery({ page: String(pageNum) })}
                className={`h-10 w-10 rounded-xl text-sm font-bold transition ${
                  pageNum === pagination.page
                    ? "bg-[#173f35] text-white"
                    : "border border-[#e7e5dc] bg-white text-[#173f35] hover:bg-[#e8f0e9]"
                }`}
              >
                {pageNum}
              </button>
            )
          )}

          <button
            type="button"
            disabled={pagination.page >= pagination.totalPages}
            onClick={() => updateQuery({ page: String(pagination.page + 1) })}
            className="rounded-xl border border-[#e7e5dc] bg-white px-4 py-2 text-sm font-semibold text-[#173f35] hover:bg-[#e8f0e9] disabled:opacity-40"
          >
            Next &rarr;
          </button>
        </div>
      )}
    </div>
  );
}
