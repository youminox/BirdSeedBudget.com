import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Legal Notice",
  description: `Official ownership and legal notice for ${SITE_DOMAIN}, published by ${LEGAL_OWNER.name}.`,
  alternates: { canonical: `${SITE_URL}/legal-notice/` },
};

export default function LegalNoticePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <nav aria-label="Breadcrumb" className="text-xs font-semibold text-[#4b5563]">
        <Link href="/" className="hover:text-[#14532d]">Home</Link>
        <span className="mx-2">/</span>
        <span className="text-[#14532d]">Legal Notice</span>
      </nav>

      <article className="mt-5 rounded-3xl border border-[#e5e2d5] bg-white p-6 shadow-sm sm:p-10 space-y-5 text-sm leading-relaxed text-[#374151]">
        <h1 className="text-3xl font-extrabold text-[#111827]">Legal Notice</h1>

        <p>
          In compliance with international digital publishing transparency standards, the
          ownership details of <strong>{SITE_DOMAIN}</strong> are stated below:
        </p>

        <ul className="rounded-2xl border border-[#e5e2d5] bg-[#faf8f1] p-5 space-y-2">
          <li>
            <strong>Website:</strong> {SITE_DOMAIN} ({SITE_URL})
          </li>
          <li>
            <strong>Owner &amp; Publisher:</strong> {LEGAL_OWNER.name}
          </li>
          <li>
            <strong>Domicile:</strong> {LEGAL_OWNER.location}
          </li>
          <li>
            <strong>Contact Email:</strong>{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#14532d] underline">
              {LEGAL_OWNER.email}
            </a>
          </li>
        </ul>

        <p>
          All trademarks, product names, and logos mentioned in our reviews belong to their
          respective owners and are referenced strictly for informational comparison and buyer
          education.
        </p>
      </article>
    </div>
  );
}
