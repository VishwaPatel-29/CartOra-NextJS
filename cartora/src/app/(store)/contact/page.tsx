import Link from "next/link";

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-[#faf9f5] pb-20">
      <section className="border-b border-[#e7e5dc] bg-[#f0f1e9]">
        <div className="cartora-container py-14">
          <p className="text-xs font-bold uppercase tracking-[3px] text-[#c49a52]">
            Help &amp; Support
          </p>
          <h1 className="mt-3 text-4xl font-black tracking-[-1.5px] text-[#173f35] sm:text-5xl">
            Contact Us<span className="text-[#c49a52]">.</span>
          </h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-[#64748b]">
            Have a question about an order, delivery status, or return request?
            Here is how you can reach the Cartora support team.
          </p>
        </div>
      </section>

      <section className="cartora-container grid gap-6 pt-12 md:grid-cols-3">
        <div className="rounded-3xl border border-[#e7e5dc] bg-white p-7 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-[#c49a52]">
            Customer Care Email
          </p>
          <h2 className="mt-2 text-xl font-bold text-[#173f35]">
            support@cartora.store
          </h2>
          <p className="mt-3 text-sm leading-6 text-[#64748b]">
            For order inquiries, return updates, or product questions. We
            respond within 1 business day.
          </p>
        </div>

        <div className="rounded-3xl border border-[#e7e5dc] bg-white p-7 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-[#c49a52]">
            Support Hours
          </p>
          <h2 className="mt-2 text-xl font-bold text-[#173f35]">
            Mon &ndash; Sat, 9 AM &ndash; 6 PM IST
          </h2>
          <p className="mt-3 text-sm leading-6 text-[#64748b]">
            Our order operations team reviews and processes new orders daily.
          </p>
        </div>

        <div className="rounded-3xl border border-[#e7e5dc] bg-white p-7 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-[#c49a52]">
            Self-Service Orders
          </p>
          <h2 className="mt-2 text-xl font-bold text-[#173f35]">
            Track or Cancel Online
          </h2>
          <p className="mt-3 text-sm leading-6 text-[#64748b]">
            Manage cancellations and 7-day return requests directly from your
            orders page.
          </p>
          <Link
            href="/orders"
            className="mt-4 inline-block text-sm font-bold text-[#173f35] hover:text-[#c49a52]"
          >
            Go to My Orders &rarr;
          </Link>
        </div>
      </section>
    </main>
  );
}
