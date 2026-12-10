import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `Terms of Service governing access to ${SITE_DOMAIN}, calculators, bird seed cost guides, and affiliate recommendations.`,
  alternates: { canonical: `${SITE_URL}/terms-of-service/` },
};

export default function TermsOfServicePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <nav aria-label="Breadcrumb" className="text-xs font-semibold text-[#4b5563]">
        <Link href="/" className="hover:text-[#14532d]">Home</Link>
        <span className="mx-2">/</span>
        <span className="text-[#14532d]">Terms of Service</span>
      </nav>

      <article className="mt-5 rounded-3xl border border-[#e5e2d5] bg-white p-6 shadow-sm sm:p-10 space-y-5 text-sm leading-relaxed text-[#374151]">
        <h1 className="text-3xl font-extrabold text-[#111827]">Terms of Service</h1>
        <p className="text-xs text-[#6b7280]">Last Updated: December 2026</p>

        <p>
          Welcome to <strong>{SITE_DOMAIN}</strong>, owned and operated by{" "}
          <strong>{LEGAL_OWNER.name}</strong>, domiciled in{" "}
          <strong>{LEGAL_OWNER.location}</strong> ({LEGAL_OWNER.email}). By accessing or using
          this website, you agree to these Terms of Service.
        </p>

        <h2 className="text-lg font-extrabold text-[#111827]">1. Informational Use Only</h2>
        <p>
          All calculators, cost-per-day estimates, bird seed comparisons, and wildlife feeding
          guides published on {SITE_DOMAIN} are provided for general educational and budgeting
          purposes. Actual seed consumption varies by local bird populations, weather,
          migration cycles, and wildlife activity.
        </p>

        <h2 className="text-lg font-extrabold text-[#111827]">2. External Retailers &amp; Pricing</h2>
        <p>
          {SITE_DOMAIN} does not directly sell bird seed, feeders, or storage containers.
          Product prices, bag weights, and availability shown on external retailers such as
          Amazon.com and Amazon.es change frequently. Always verify current specifications and
          pricing directly on the merchant&apos;s checkout page before purchasing.
        </p>

        <h2 className="text-lg font-extrabold text-[#111827]">3. Intellectual Property</h2>
        <p>
          All original text, comparison tables, calculator tools, and custom visuals on{" "}
          {SITE_DOMAIN} are the property of {LEGAL_OWNER.name} and may not be republished or
          scraped for commercial redistribution without prior written permission.
        </p>
      </article>
    </div>
  );
}
