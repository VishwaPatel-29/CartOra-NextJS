import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import EmptyState from "@/components/EmptyState";
import { queryProducts } from "@/lib/services/productService";
import type { ProductItem } from "@/lib/types";

export const revalidate = 60;

function formatSegment(slug: string) {
  return decodeURIComponent(slug).replace(/-/g, " ");
}

export default async function NestedCategoryPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const category = formatSegment(slug[0] || "");
  const subCategory = slug[1] ? formatSegment(slug[1]) : "";

  let products: ProductItem[] = [];
  let subCategories: string[] = [];

  try {
    const res = await queryProducts({
      category,
      subCategory,
      sort: "newest",
    });
    products = res.products;
    subCategories = res.filters.subCategories;
  } catch (error) {
    console.error("Nested category load error:", error);
  }

  return (
    <main className="min-h-screen bg-[#faf9f5] pb-20">
      <section className="border-b border-[#e7e5dc] bg-[#f0f1e9]">
        <div className="cartora-container py-12">
          <nav
            aria-label="Category breadcrumb"
            className="flex flex-wrap items-center gap-2 text-xs text-[#64748b]"
          >
            <Link href="/" className="hover:text-[#173f35]">
              Home
            </Link>
            <span>/</span>
            <Link href="/categories" className="hover:text-[#173f35]">
              Categories
            </Link>
            <span>/</span>
            <Link
              href={`/categories/${encodeURIComponent(category.toLowerCase())}`}
              className="capitalize hover:text-[#173f35]"
            >
              {category}
            </Link>
            {subCategory && (
              <>
                <span>/</span>
                <span className="font-bold capitalize text-[#173f35]">
                  {subCategory}
                </span>
              </>
            )}
          </nav>

          <h1 className="mt-4 text-4xl font-black capitalize tracking-[-1.5px] text-[#173f35] sm:text-5xl">
            {subCategory || category}
            <span className="text-[#c49a52]">.</span>
          </h1>

          <p className="mt-3 text-sm text-[#64748b]">
            {products.length}{" "}
            {products.length === 1 ? "product" : "products"} available in this
            collection.
          </p>

          {subCategories.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              <Link
                href={`/categories/${encodeURIComponent(category.toLowerCase())}`}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                  !subCategory
                    ? "bg-[#173f35] text-white"
                    : "border border-[#e7e5dc] bg-white text-[#173f35]"
                }`}
              >
                All {category}
              </Link>
              {subCategories.map((sub) => (
                <Link
                  key={sub}
                  href={`/categories/${encodeURIComponent(
                    category.toLowerCase()
                  )}/${encodeURIComponent(sub.toLowerCase())}`}
                  className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                    subCategory.toLowerCase() === sub.toLowerCase()
                      ? "bg-[#173f35] text-white"
                      : "border border-[#e7e5dc] bg-white text-[#173f35]"
                  }`}
                >
                  {sub}
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="cartora-container pt-12">
        {products.length === 0 ? (
          <EmptyState
            icon="◇"
            title="No products in this category"
            description="Browse all categories or view our complete product catalog."
            buttonText="Browse All Products"
            buttonLink="/products"
          />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
