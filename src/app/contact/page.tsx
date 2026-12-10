import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact Us",
  description: `Contact the editorial team and publisher of ${SITE_DOMAIN} for corrections, calculator feedback, or legal inquiries.`,
  alternates: { canonical: `${SITE_URL}/contact/` },
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <nav aria-label="Breadcrumb" className="text-xs font-semibold text-[#4b5563]">
        <Link href="/" className="hover:text-[#14532d]">Home</Link>
        <span className="mx-2">/</span>
        <span className="text-[#14532d]">Contact</span>
      </nav>

      <article className="mt-5 rounded-3xl border border-[#e5e2d5] bg-white p-6 shadow-sm sm:p-10 space-y-5 text-sm leading-relaxed text-[#374151]">
        <h1 className="text-3xl font-extrabold text-[#111827]">Contact {SITE_DOMAIN}</h1>

        <p>
          Have a question about a bird seed cost calculation, spotted a bag weight change on
          Amazon, or want to reach the publisher regarding legal or privacy matters? Reach out
          directly by email:
        </p>

        <div className="rounded-2xl border border-[#bbf7d0] bg-[#f0fdf4] p-5 space-y-2">
          <p>
            <strong>Publisher:</strong> {LEGAL_OWNER.name}
          </p>
          <p>
            <strong>Location:</strong> {LEGAL_OWNER.location}
          </p>
          <p>
            <strong>Email:</strong>{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#14532d] underline">
              {LEGAL_OWNER.email}
            </a>
          </p>
        </div>

        <p className="text-xs text-[#6b7280]">
          For quick seed-mix or 2nd-feeder budget calculations, you can also use our{" "}
          <Link href="/#calculator" className="font-bold text-[#14532d] underline">
            Bird Seed Budget Calculator
          </Link>{" "}
          or the live AI Advisor chat button at the bottom-right corner of any page.
        </p>
      </article>
    </div>
  );
}
