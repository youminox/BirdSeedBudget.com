import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Amazon Affiliate Disclosure",
  description: `Official Amazon Associates affiliate disclosure for ${SITE_DOMAIN} (USA and Spain stores).`,
  alternates: { canonical: `${SITE_URL}/affiliate-disclosure/` },
};

export default function AffiliateDisclosurePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <nav aria-label="Breadcrumb" className="text-xs font-semibold text-[#4b5563]">
        <Link href="/" className="hover:text-[#14532d]">Home</Link>
        <span className="mx-2">/</span>
        <span className="text-[#14532d]">Affiliate Disclosure</span>
      </nav>

      <article className="mt-5 rounded-3xl border border-[#e5e2d5] bg-white p-6 shadow-sm sm:p-10 space-y-5 text-sm leading-relaxed text-[#374151]">
        <h1 className="text-3xl font-extrabold text-[#111827]">
          Amazon Affiliate Disclosure
        </h1>

        <div className="rounded-2xl border-l-4 border-[#d97706] bg-[#fffbeb] p-4 font-semibold text-[#111827]">
          As an Amazon Associate, {SITE_DOMAIN} earns from qualifying purchases.
        </div>

        <p>
          <strong>{SITE_DOMAIN}</strong> (owned by <strong>{LEGAL_OWNER.name}</strong>,{" "}
          {LEGAL_OWNER.location}, {LEGAL_OWNER.email}) participates in the Amazon Services LLC
          Associates Program (<code>amazon.com</code>) and the Amazon EU Associates Programme (
          <code>amazon.es</code>), affiliate advertising programs designed to provide a means
          for sites to earn advertising fees by advertising and linking to Amazon properties.
        </p>

        <p>
          Every outbound Amazon link on {SITE_DOMAIN} is marked with{" "}
          <code>rel=&quot;nofollow sponsored&quot;</code>. Clicking an affiliate link never
          increases the price you pay on Amazon. Affiliate commissions help fund our free bird
          seed calculators, consumption logging guides, and independent feeder comparisons.
        </p>
      </article>
    </div>
  );
}
