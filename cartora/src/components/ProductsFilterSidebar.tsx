"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

type ProductsFilterSidebarProps = {
  categories: string[];
  subCategories: string[];
  brands: string[];
};

export default function ProductsFilterSidebar({
  categories,
  subCategories,
  brands,
}: ProductsFilterSidebarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentCategory = searchParams.get("category") || "";
  const currentSubCategory = searchParams.get("subCategory") || "";
  const currentBrand = searchParams.get("brand") || "";
  const currentMin = searchParams.get("minPrice") || "";
  const currentMax = searchParams.get("maxPrice") || "";
  const currentSearch = searchParams.get("search") || "";
  const currentSort = searchParams.get("sort") || "newest";

  const [minPriceInput, setMinPriceInput] = useState(currentMin);
  const [maxPriceInput, setMaxPriceInput] = useState(currentMax);
  const [mobileOpen, setMobileOpen] = useState(false);

  function updateQuery(updates: Record<string, string>) {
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
  }

  function handlePriceSubmit(e: React.FormEvent) {
    e.preventDefault();
    updateQuery({
      minPrice: minPriceInput,
      maxPrice: maxPriceInput,
    });
  }

  function clearAll() {
    setMinPriceInput("");
    setMaxPriceInput("");
    router.push("/products");
  }

  const hasFilters = Boolean(
    currentCategory ||
      currentSubCategory ||
      currentBrand ||
      currentMin ||
      currentMax ||
      currentSearch ||
      (currentSort && currentSort !== "newest")
  );

  const sidebarBody = (
    <div className="space-y-6 rounded-2xl border border-[#e7e5dc] bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between border-b border-[#f0eee6] pb-3">
        <h2 className="text-base font-bold text-[#173f35]">Catalog Filters</h2>
        {hasFilters && (
          <button
            type="button"
            onClick={clearAll}
            className="text-xs font-semibold text-[#c49a52] hover:underline"
          >
            Reset all
          </button>
        )}
      </div>

      {/* Category */}
      <div>
        <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-[#64748b]">
          Category
        </p>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => updateQuery({ category: "", subCategory: "" })}
            className={`w-full rounded-xl px-3 py-2 text-left text-sm font-medium transition ${
              !currentCategory
                ? "bg-[#173f35] text-white"
                : "text-[#17251c] hover:bg-[#e8f0e9]"
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => updateQuery({ category: cat, subCategory: "" })}
              className={`w-full rounded-xl px-3 py-2 text-left text-sm font-medium transition ${
                currentCategory.toLowerCase() === cat.toLowerCase()
                  ? "bg-[#173f35] text-white"
                  : "text-[#17251c] hover:bg-[#e8f0e9]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Subcategory */}
      {subCategories.length > 0 && (
        <div>
          <label
            htmlFor="sidebar-subcategory"
            className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#64748b]"
          >
            Subcategory
          </label>
          <select
            id="sidebar-subcategory"
            value={currentSubCategory}
            onChange={(e) => updateQuery({ subCategory: e.target.value })}
            className="w-full rounded-xl border border-[#e7e5dc] bg-[#faf9f5] px-3 py-2.5 text-sm text-[#17251c] outline-none focus:border-[#173f35]"
          >
            <option value="">All Subcategories</option>
            {subCategories.map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Brand */}
      {brands.length > 0 && (
        <div>
          <label
            htmlFor="sidebar-brand"
            className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#64748b]"
          >
            Brand
          </label>
          <select
            id="sidebar-brand"
            value={currentBrand}
            onChange={(e) => updateQuery({ brand: e.target.value })}
            className="w-full rounded-xl border border-[#e7e5dc] bg-[#faf9f5] px-3 py-2.5 text-sm text-[#17251c] outline-none focus:border-[#173f35]"
          >
            <option value="">All Brands</option>
            {brands.map((brand) => (
              <option key={brand} value={brand}>
                {brand}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Price Range */}
      <form onSubmit={handlePriceSubmit}>
        <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-[#64748b]">
          Price Range (₹)
        </p>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="sidebar-min-price" className="sr-only">
              Minimum Price
            </label>
            <input
              id="sidebar-min-price"
              type="number"
              min="0"
              placeholder="Min"
              value={minPriceInput}
              onChange={(e) => setMinPriceInput(e.target.value)}
              className="w-full rounded-xl border border-[#e7e5dc] bg-[#faf9f5] px-3 py-2 text-sm outline-none focus:border-[#173f35]"
            />
          </div>
          <div>
            <label htmlFor="sidebar-max-price" className="sr-only">
              Maximum Price
            </label>
            <input
              id="sidebar-max-price"
              type="number"
              min="0"
              placeholder="Max"
              value={maxPriceInput}
              onChange={(e) => setMaxPriceInput(e.target.value)}
              className="w-full rounded-xl border border-[#e7e5dc] bg-[#faf9f5] px-3 py-2 text-sm outline-none focus:border-[#173f35]"
            />
          </div>
        </div>
        <button
          type="submit"
          className="mt-3 w-full rounded-xl bg-[#e8f0e9] py-2 text-xs font-bold text-[#173f35] transition hover:bg-[#173f35] hover:text-white"
        >
          Apply Price
        </button>
      </form>
    </div>
  );

  return (
    <aside className="lg:sticky lg:top-24 lg:self-start">
      <button
        type="button"
        onClick={() => setMobileOpen((prev) => !prev)}
        className="mb-4 w-full rounded-xl border border-[#e7e5dc] bg-white px-4 py-2.5 text-sm font-bold text-[#173f35] shadow-sm lg:hidden"
      >
        {mobileOpen ? "Hide Filters" : "Show Catalog Filters"}
      </button>

      <div className={`${mobileOpen ? "block" : "hidden"} lg:block`}>
        {sidebarBody}
      </div>
    </aside>
  );
}
