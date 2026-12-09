import Link from "next/link";
import SectionHeading from "@/components/SectionHeading";

export default function AboutPage() {
  const pillars = [
    {
      title: "Curated Quality",
      description:
        "Every product in Cartora is organized with clear pricing, stock transparency, and genuine customer reviews from verified buyers.",
    },
    {
      title: "Pay on Delivery",
      description:
        "Simple, predictable Cash on Delivery checkout without complicated payment steps or hidden charges.",
    },
    {
      title: "Clear Order Lifecycle",
      description:
        "Track every step from order placement and confirmation through shipping, delivery, and our 7-day return window.",
    },
  ];

  return (
    <main className="min-h-screen bg-[#faf9f5] pb-20">
      <section className="border-b border-[#e7e5dc] bg-[#f0f1e9]">
        <div className="cartora-container py-14">
          <p className="text-xs font-bold uppercase tracking-[3px] text-[#c49a52]">
            Our Story
          </p>
          <h1 className="mt-3 text-4xl font-black tracking-[-1.5px] text-[#173f35] sm:text-5xl">
            About Cartora<span className="text-[#c49a52]">.</span>
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-[#64748b]">
            Cartora is a modern e-commerce platform built around simplicity,
            honest pricing, and dependable Cash on Delivery fulfillment.
          </p>
        </div>
      </section>

      <section className="cartora-container pt-14">
        <SectionHeading
          eyebrow="How We Work"
          title="Built for everyday confidence"
          description="Thoughtful design meets reliable full-stack inventory and order management."
        />

        <div className="grid gap-6 md:grid-cols-3">
          {pillars.map((item) => (
            <article
              key={item.title}
              className="rounded-3xl border border-[#e7e5dc] bg-white p-7 shadow-sm"
            >
              <h2 className="text-xl font-bold text-[#173f35]">{item.title}</h2>
              <p className="mt-3 text-sm leading-7 text-[#64748b]">
                {item.description}
              </p>
            </article>
          ))}
        </div>

        <div className="mt-12 rounded-3xl bg-[#173f35] p-8 text-white sm:p-10">
          <h2 className="text-2xl font-bold">Ready to explore?</h2>
          <p className="mt-2 max-w-xl text-sm text-white/75">
            Browse our full catalog across electronics, fashion, home &amp;
            living, accessories, and beauty.
          </p>
          <Link
            href="/products"
            className="mt-6 inline-block rounded-full bg-[#c49a52] px-7 py-3 text-sm font-bold text-white transition hover:bg-white hover:text-[#173f35]"
          >
            Browse Products &rarr;
          </Link>
        </div>
      </section>
    </main>
  );
}
