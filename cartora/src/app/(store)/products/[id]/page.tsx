import { Suspense } from "react";
import { notFound } from "next/navigation";
import ProductDetailsClient from "@/components/ProductDetailsClient";
import ProductCard from "@/components/ProductCard";
import { isValidUuid } from "@/lib/supabase";
import {
  getProductById,
  getRelatedProducts,
  queryProducts,
} from "@/lib/services/productService";
import type { ProductItem } from "@/lib/types";

export const revalidate = 60;

export async function generateStaticParams() {
  try {
    const { products } = await queryProducts({ limit: 12, sort: "newest" });
    return products.map((p: ProductItem) => ({ id: p._id }));
  } catch {
    return [];
  }
}

async function RelatedProductsSection({ product }: { product: ProductItem }) {
  let related: ProductItem[] = [];
  try {
    related = await getRelatedProducts(product, 4);
  } catch {
    related = [];
  }

  if (related.length === 0) return null;

  return (
    <section className="pt-12">
      <h2 className="mb-6 text-2xl font-black tracking-[-0.5px] text-[#173f35]">
        Related Products
      </h2>
      <div className="grid grid-cols-2 gap-4 sm:gap-6 xl:grid-cols-4">
        {related.map((item) => (
          <ProductCard key={item._id} product={item} />
        ))}
      </div>
    </section>
  );
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!isValidUuid(id)) {
    notFound();
  }

  let product: ProductItem | null = null;

  try {
    product = await getProductById(id);
  } catch (error) {
    console.error("Product detail load error:", error);
  }

  if (!product || !product.isActive) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <ProductDetailsClient initialProduct={product} relatedProducts={[]} />
      <Suspense
        fallback={
          <div className="h-56 animate-pulse rounded-3xl bg-white" />
        }
      >
        <RelatedProductsSection product={product} />
      </Suspense>
    </div>
  );
}
