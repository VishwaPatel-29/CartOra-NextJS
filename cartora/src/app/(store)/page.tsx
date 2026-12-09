import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import SectionHeading from "@/components/SectionHeading";
import EmptyState from "@/components/EmptyState";
import {
  getCategorySummary,
  queryProducts,
} from "@/lib/services/productService";
import type { ProductItem } from "@/lib/types";

export const revalidate = 60;

const DEFAULT_CATEGORY_META: Record<string, { icon: string; tagline: string }> = {
  Electronics: { icon: "⌘", tagline: "Audio, desk gear & smart essentials" },
  Fashion: { icon: "✧", tagline: "Timeless layers & everyday apparel" },
  "Home & Living": { icon: "⌂", tagline: "Warm ceramics, lighting & decor" },
  Accessories: { icon: "◇", tagline: "Carry goods, watches & details" },
  Beauty: { icon: "❀", tagline: "Botanical care & daily rituals" },
};

export default async function HomePage() {
  let featuredProducts: ProductItem[] = [];
  let newArrivals: ProductItem[] = [];
  let categoryList: { name: string; count: number; image: string }[] = [];
  let dbUnavailable = false;

  try {
    const [featuredRes, newestRes, categories] = await Promise.all([
      queryProducts({ featured: true, limit: 4, sort: "rating" }),
      queryProducts({ limit: 8, sort: "newest" }),
      getCategorySummary(),
    ]);

    featuredProducts =
      featuredRes.products.length > 0
        ? featuredRes.products
        : newestRes.products.slice(0, 4);
    newArrivals = newestRes.products;
    categoryList = categories;
  } catch (error) {
    console.error("Homepage DB load error:", error);
    dbUnavailable = true;
  }

  return (
    <main className="min-h-screen bg-[#faf9f5] text-[#17251c]">
      {/* Hero Section */}
      <section className="overflow-hidden border-b border-[#e7e5dc] bg-[#f0f1e9]">
        <div className="cartora-container grid items-center gap-10 py-14 md:grid-cols-2 md:py-20 lg:py-24">
          <div className="relative z-10">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#d8dfd3] bg-white/80 px-4 py-2 text-xs font-bold uppercase tracking-[2px] text-[#173f35]">
              <span className="h-2 w-2 rounded-full bg-[#c49a52]" />
              Curated Everyday Store
            </div>

            <h1 className="max-w-[620px] text-4xl font-black leading-[1.06] tracking-[-2px] text-[#173f35] sm:text-5xl lg:text-6xl">
              Thoughtful finds.
              <br />
              <span className="font-serif font-medium italic text-[#c49a52]">
                Elevated living.
              </span>
            </h1>

            <p className="mt-6 max-w-[460px] text-base leading-8 text-[#64748b]">
              Explore quality electronics, timeless fashion, and warm home
              essentials—delivered to your doorstep with effortless Cash on
              Delivery.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/products"
                className="rounded-full bg-[#173f35] px-8 py-4 text-sm font-bold text-white shadow-lg shadow-[#173f35]/15 transition hover:-translate-y-0.5 hover:bg-[#103b2c]"
              >
                Shop Collection &rarr;
              </Link>

              <Link
                href="/categories"
                className="rounded-full border border-[#173f35]/30 bg-white px-8 py-4 text-sm font-bold text-[#173f35] transition hover:border-[#173f35] hover:bg-[#e8f0e9]"
              >
                Browse Categories
              </Link>
            </div>

            <div className="mt-10 grid max-w-md grid-cols-3 gap-6 border-t border-[#dce1d7] pt-6">
              <div>
                <p className="text-xl font-black text-[#173f35]">COD</p>
                <p className="mt-1 text-xs text-[#64748b]">Pay on delivery</p>
              </div>
              <div>
                <p className="text-xl font-black text-[#173f35]">Free</p>
                <p className="mt-1 text-xs text-[#64748b]">Shipping ₹999+</p>
              </div>
              <div>
                <p className="text-xl font-black text-[#173f35]">7 Days</p>
                <p className="mt-1 text-xs text-[#64748b]">Easy returns</p>
              </div>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[540px]">
            <div className="absolute -right-5 -top-5 h-32 w-32 rounded-full bg-[#c49a52]/25 blur-2xl" />
            <div className="relative overflow-hidden rounded-[32px] bg-[#dfe6dc] p-3 shadow-2xl shadow-[#173f35]/10">
              <img
                src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1000&q=85"
                alt="Curated lifestyle and fashion essentials"
                className="h-[360px] w-full rounded-[24px] object-cover sm:h-[470px]"
              />
              <div className="absolute bottom-7 left-7 right-7 rounded-2xl border border-white/60 bg-white/90 p-5 shadow-lg backdrop-blur-md">
                <p className="text-[11px] font-bold uppercase tracking-[2px] text-[#c49a52]">
                  The Cartora Edit
                </p>
                <p className="mt-1.5 text-lg font-bold text-[#173f35]">
                  Designed for everyday comfort &amp; lasting quality.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="cartora-container cartora-section">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading
            eyebrow="Browse Collections"
            title="Shop by Category"
            description="Explore curated collections tailored to your everyday lifestyle."
          />
          <Link
            href="/categories"
            className="mb-8 text-sm font-bold text-[#173f35] hover:text-[#c49a52]"
          >
            View all categories &rarr;
          </Link>
        </div>

        {categoryList.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {categoryList.slice(0, 5).map((cat) => {
              const meta = DEFAULT_CATEGORY_META[cat.name] || {
                icon: "✦",
                tagline: "Curated collection",
              };
              return (
                <Link
                  key={cat.name}
                  href={`/products?category=${encodeURIComponent(cat.name)}`}
                  className="group rounded-2xl border border-[#e7e5dc] bg-white p-5 transition duration-300 hover:-translate-y-1 hover:border-[#173f35] hover:shadow-lg"
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#e8f0e9] text-2xl text-[#173f35] transition group-hover:bg-[#173f35] group-hover:text-white">
                    {meta.icon}
                  </div>
                  <h3 className="font-bold text-[#173f35]">{cat.name}</h3>
                  <p className="mt-1 text-xs text-[#64748b]">
                    {cat.count} {cat.count === 1 ? "product" : "products"}
                  </p>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {Object.entries(DEFAULT_CATEGORY_META).map(([name, meta]) => (
              <Link
                key={name}
                href={`/products?category=${encodeURIComponent(name)}`}
                className="group rounded-2xl border border-[#e7e5dc] bg-white p-5 transition duration-300 hover:-translate-y-1 hover:border-[#173f35] hover:shadow-lg"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#e8f0e9] text-2xl text-[#173f35] transition group-hover:bg-[#173f35] group-hover:text-white">
                  {meta.icon}
                </div>
                <h3 className="font-bold text-[#173f35]">{name}</h3>
                <p className="mt-1 text-xs text-[#64748b]">{meta.tagline}</p>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Featured Products */}
      <section className="border-y border-[#e7e5dc] bg-[#f3f2ec] py-16">
        <div className="cartora-container">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              eyebrow="Handpicked Favorites"
              title="Featured Products"
              description="Customer-loved picks selected for craft, value, and utility."
            />
            <Link
              href="/products?sort=rating"
              className="mb-8 text-sm font-bold text-[#173f35] hover:text-[#c49a52]"
            >
              Explore top rated &rarr;
            </Link>
          </div>

          {dbUnavailable ? (
            <EmptyState
              icon="!"
              title="Catalog temporarily unavailable"
              description="We could not connect to the product database right now. Please check your Supabase connection and refresh."
              buttonText="Retry Store"
              buttonLink="/products"
            />
          ) : featuredProducts.length === 0 ? (
            <EmptyState
              icon="✧"
              title="No products published yet"
              description="Add products from the admin portal or run the seed script to populate the storefront."
              buttonText="Go to Products"
              buttonLink="/products"
            />
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {featuredProducts.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* New Arrivals */}
      {newArrivals.length > 0 && (
        <section className="cartora-container cartora-section">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              eyebrow="Just Landed"
              title="New Arrivals"
              description="The latest additions to the Cartora collection."
            />
            <Link
              href="/products?sort=newest"
              className="mb-8 text-sm font-bold text-[#173f35] hover:text-[#c49a52]"
            >
              View all products &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
            {newArrivals.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Promotional Banner */}
      <section className="cartora-container pb-20">
        <div className="relative overflow-hidden rounded-[30px] bg-[#173f35] px-7 py-14 text-center sm:px-12">
          <div className="absolute -left-20 -top-24 h-64 w-64 rounded-full border border-white/10" />
          <div className="absolute -bottom-32 -right-10 h-80 w-80 rounded-full border border-white/10" />

          <p className="relative text-xs font-bold uppercase tracking-[3px] text-[#c49a52]">
            Simple &amp; Transparent Shopping
          </p>
          <h2 className="relative mx-auto mt-4 max-w-2xl text-3xl font-black tracking-[-1px] text-white sm:text-4xl">
            Free delivery on orders above ₹999. Pay comfortably at your door.
          </h2>
          <p className="relative mx-auto mt-4 max-w-lg text-sm leading-7 text-white/70">
            Every order comes with live status tracking, verified product
            reviews, and a straightforward 7-day return window.
          </p>
          <div className="relative mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/products"
              className="rounded-full bg-[#c49a52] px-8 py-3.5 text-sm font-bold text-white transition hover:bg-white hover:text-[#173f35]"
            >
              Start Shopping &rarr;
            </Link>
            <Link
              href="/about"
              className="rounded-full border border-white/25 px-8 py-3.5 text-sm font-bold text-white transition hover:bg-white/10"
            >
              Learn More
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
