import Link from "next/link";
import EmptyState from "@/components/EmptyState";
import SectionHeading from "@/components/SectionHeading";
import { getCategorySummary } from "@/lib/services/productService";

export const revalidate = 60;

export default async function CategoriesPage() {
  let categories: {
    name: string;
    count: number;
    image: string;
    minPrice: number;
  }[] = [];

  try {
    categories = await getCategorySummary();
  } catch (error) {
    console.error("Categories page load error:", error);
  }

  return (
    <main className="min-h-screen bg-[#faf9f5] pb-20">
      <section className="border-b border-[#e7e5dc] bg-[#f0f1e9]">
        <div className="cartora-container py-12">
          <p className="text-xs font-bold uppercase tracking-[3px] text-[#c49a52]">
            Explore Collections
          </p>
          <h1 className="mt-3 text-4xl font-black tracking-[-1.5px] text-[#173f35] sm:text-5xl">
            Categories<span className="text-[#c49a52]">.</span>
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-7 text-[#64748b]">
            Browse every active product category currently available in the
            Cartora catalog.
          </p>
        </div>
      </section>

      <section className="cartora-container pt-12">
        <SectionHeading
          eyebrow="Curated Departments"
          title="All Collections"
          description="Select a category to view all products inside that collection."
        />

        {categories.length === 0 ? (
          <EmptyState
            icon="◇"
            title="No categories found"
            description="Categories appear automatically once active products are added to the catalog."
            buttonText="Browse All Products"
            buttonLink="/products"
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <Link
                key={cat.name}
                href={`/categories/${encodeURIComponent(cat.name.toLowerCase())}`}
                className="group overflow-hidden rounded-3xl border border-[#e7e5dc] bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="aspect-[16/10] overflow-hidden bg-[#f0f1ea]">
                  {cat.image ? (
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-5xl text-[#b6c0b2]">
                      ◇
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between p-6">
                  <div>
                    <h2 className="text-xl font-bold text-[#173f35] group-hover:text-[#c49a52]">
                      {cat.name}
                    </h2>
                    <p className="mt-1 text-sm text-[#64748b]">
                      {cat.count} {cat.count === 1 ? "product" : "products"}{" "}
                      &middot; From ₹{Number(cat.minPrice || 0).toLocaleString("en-IN")}
                    </p>
                  </div>

                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e8f0e9] font-bold text-[#173f35] transition group-hover:bg-[#173f35] group-hover:text-white">
                    &rarr;
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
