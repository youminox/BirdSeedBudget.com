import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `Privacy Policy for ${SITE_DOMAIN}, explaining analytics, Google AdSense cookies, Amazon affiliate links, and AI chat data handling.`,
  alternates: { canonical: `${SITE_URL}/privacy-policy/` },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <nav aria-label="Breadcrumb" className="text-xs font-semibold text-[#4b5563]">
        <Link href="/" className="hover:text-[#14532d]">Home</Link>
        <span className="mx-2">/</span>
        <span className="text-[#14532d]">Privacy Policy</span>
      </nav>

      <article className="mt-5 rounded-3xl border border-[#e5e2d5] bg-white p-6 shadow-sm sm:p-10 space-y-5 text-sm leading-relaxed text-[#374151]">
        <h1 className="text-3xl font-extrabold text-[#111827]">Privacy Policy</h1>
        <p className="text-xs text-[#6b7280]">Last Updated: December 2026</p>

        <p>
          <strong>{SITE_DOMAIN}</strong> is owned and operated by{" "}
          <strong>{LEGAL_OWNER.name}</strong>, domiciled in{" "}
          <strong>{LEGAL_OWNER.location}</strong> (contact email:{" "}
          <a href={`mailto:${LEGAL_OWNER.email}`} className="underline text-[#14532d]">
            {LEGAL_OWNER.email}
          </a>
          ). This Privacy Policy explains how we collect, use, and protect information when
          you visit {SITE_DOMAIN}.
        </p>

        <h2 className="text-lg font-extrabold text-[#111827]">1. Information Collected</h2>
        <p>
          You can browse {SITE_DOMAIN} and use our Bird Seed Budget Calculator without creating
          an account. When you interact with our optional online AI Seed Budget Advisor chat,
          we store your chat messages, an anonymous browser-generated visitor identifier, and
          page context so we can provide relevant responses and improve our guides. Please do
          not enter sensitive personal or financial data into the chat widget.
        </p>

        <h2 className="text-lg font-extrabold text-[#111827]">2. Advertising &amp; Cookies (Google AdSense)</h2>
        <p>
          Third-party vendors, including Google, use cookies to serve ads based on a user&apos;s
          prior visits to {SITE_DOMAIN} or other websites. Google&apos;s use of advertising
          cookies enables it and its partners to serve ads to users based on their visit to our
          site and/or other sites on the Internet. Users may opt out of personalized
          advertising by visiting Google Ads Settings.
        </p>

        <h2 className="text-lg font-extrabold text-[#111827]">3. Amazon Associates Links</h2>
        <p>
          We participate in the Amazon Services LLC Associates Program and Amazon EU Associates
          Programme. When you click an Amazon link on {SITE_DOMAIN}, Amazon may set cookies to
          attribute qualifying purchases in accordance with Amazon&apos;s own Privacy Notice.
        </p>

        <h2 className="text-lg font-extrabold text-[#111827]">4. Your Rights &amp; Contact</h2>
        <p>
          To request access to or deletion of any chat logs or correspondence associated with
          your inquiry, contact <strong>{LEGAL_OWNER.name}</strong> at{" "}
          <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#14532d] underline">
            {LEGAL_OWNER.email}
          </a>
          .
        </p>
      </article>
    </div>
  );
}
