import Link from "next/link";

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-[#faf9f5] pb-20">
      <section className="border-b border-[#e7e5dc] bg-[#f0f1e9]">
        <div className="cartora-container py-14">
          <p className="text-xs font-bold uppercase tracking-[3px] text-[#c49a52]">
            Store Policies
          </p>
          <h1 className="mt-3 text-4xl font-black tracking-[-1.5px] text-[#173f35] sm:text-5xl">
            Terms &amp; Return Policy<span className="text-[#c49a52]">.</span>
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-[#64748b]">
            Clear, transparent policies covering Cash on Delivery orders,
            shipping fees, cancellations, and returns on Cartora.
          </p>
        </div>
      </section>

      <section className="cartora-container max-w-4xl space-y-6 pt-12">
        <article className="rounded-3xl border border-[#e7e5dc] bg-white p-7 shadow-sm">
          <h2 className="text-xl font-bold text-[#173f35]">
            1. Cash on Delivery (COD) &amp; Pricing
          </h2>
          <p className="mt-3 text-sm leading-7 text-[#64748b]">
            Cartora currently accepts Cash on Delivery (COD) for all orders.
            Orders of ₹999 or more qualify for free shipping; orders below ₹999
            carry a flat ₹49 shipping fee. Final item prices and stock
            availability are always verified on the server when placing an
            order.
          </p>
        </article>

        <article className="rounded-3xl border border-[#e7e5dc] bg-white p-7 shadow-sm">
          <h2 className="text-xl font-bold text-[#173f35]">
            2. Order Cancellations
          </h2>
          <p className="mt-3 text-sm leading-7 text-[#64748b]">
            Customers may cancel an order while its status is{" "}
            <strong>PENDING</strong> or <strong>CONFIRMED</strong>. Once an
            order has been <strong>SHIPPED</strong>, cancellation is no longer
            permitted. Cancelled orders automatically restore product inventory.
          </p>
        </article>

        <article className="rounded-3xl border border-[#e7e5dc] bg-white p-7 shadow-sm">
          <h2 className="text-xl font-bold text-[#173f35]">
            3. 7-Day Return Window
          </h2>
          <p className="mt-3 text-sm leading-7 text-[#64748b]">
            Delivered orders are eligible for a return request within 7 days of
            delivery. A brief reason is required when submitting a return
            request, which is then reviewed by our store team.
          </p>
        </article>

        <div className="pt-4">
          <Link
            href="/products"
            className="inline-block rounded-full bg-[#173f35] px-7 py-3 text-sm font-bold text-white hover:bg-[#103b2c]"
          >
            Back to Storefront
          </Link>
        </div>
      </section>
    </main>
  );
}
