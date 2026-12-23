import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";

const CANONICAL_URL = `${SITE_URL}/carlos-eden-lingan-borja/`;

export const metadata: Metadata = {
  title: "Carlos Eden Lingan Borja (Charlie Lingan) — BirdSeedBudget.com Owner",
  description:
    "Official ownership, editorial governance, entrepreneurial trajectory, and direct publisher contact for BirdSeedBudget.com, founded and directed by Carlos Eden Lingan Borja (Charlie Lingan).",
  alternates: { canonical: CANONICAL_URL },
  robots: { index: true, follow: true },
  openGraph: {
    type: "profile",
    url: CANONICAL_URL,
    title: `Carlos Eden Lingan Borja (Charlie Lingan) — Owner of ${SITE_DOMAIN}`,
    description:
      "Meet Carlos Eden Lingan Borja (Charlie Lingan), founder, legal owner, and editorial director behind BirdSeedBudget.com.",
  },
};

const profileSchema = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  name: `Carlos Eden Lingan Borja — Publisher of ${SITE_DOMAIN}`,
  url: CANONICAL_URL,
  description: `Official site ownership, editorial accountability, and direct contact details for ${SITE_DOMAIN}, owned and directed by Carlos Eden Lingan Borja (Charlie Lingan).`,
  mainEntity: {
    "@type": "Person",
    name: "Carlos Eden Lingan Borja",
    alternateName: "Charlie Lingan",
    email: "info@charlielingan.com",
    url: "https://charlielingan.com",
    sameAs: ["https://charlielingan.com"],
    jobTitle: "Founder, Digital Entrepreneur & Editorial Director",
    worksFor: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
  },
};

export default function OwnerProfilePage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(profileSchema) }}
      />

      <nav aria-label="Breadcrumb" className="text-xs font-semibold text-[#4b5563]">
        <Link href="/" className="hover:text-[#14532d]">
          Home
        </Link>
        <span className="mx-2">/</span>
        <span className="text-[#14532d]">Carlos Eden Lingan Borja</span>
      </nav>

      {/* Layout Variant 3: Deep forest-green editorial identity banner + governance card */}
      <section className="rounded-3xl bg-[#112419] text-white p-8 sm:p-10 border border-[#1f3b2b] shadow-sm">
        <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr] lg:items-end">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#f59e0b]/40 bg-[#f59e0b]/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#fbbf24]">
              BirdSeedBudget.com Verified Publisher &amp; Ownership
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08] text-white">
              CARLOS EDEN LINGAN BORJA
            </h1>
            <p className="text-base leading-relaxed text-[#d1dfd6] max-w-2xl">
              <strong className="text-white">{SITE_DOMAIN}</strong> is legally owned, published, and
              editorially directed by{" "}
              <strong className="text-white">
                CARLOS EDEN LINGAN BORJA, better known as Charlie Lingan
              </strong>
              . As founder and accountable publisher, he oversees the bird seed cost calculators,
              consumption logs, and waste-cutting feeder guides hosted on {SITE_NAME}.
            </p>
          </div>

          <div className="rounded-2xl border border-white/15 bg-white/5 p-5 space-y-3 text-xs">
            <span className="block font-bold uppercase tracking-[0.14em] text-[#fbbf24]">
              Compliance &amp; Editorial Governance
            </span>
            <ul className="space-y-2.5 text-[#e5eee8]">
              <li className="flex items-start gap-2.5">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#f59e0b]" />
                <span>
                  Built around Google E-E-A-T authorship transparency for backyard feeding data
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#34d399]" />
                <span>
                  Managed in full compliance with Google AdSense publisher disclosure policies
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#f59e0b]" />
                <span>
                  Adheres to the Amazon Associates Operating Agreement across all feeder comparisons
                </span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Main Bento Grid: Backyard Bird Feeding Purpose Left, Trajectory & Contact Right */}
      <div className="grid gap-8 lg:grid-cols-[1.45fr_1fr] items-start">
        <article className="rounded-3xl border border-[#e5e2d5] bg-white p-7 sm:p-9 shadow-sm space-y-5 text-sm sm:text-[15px] leading-relaxed text-[#374151]">
          <div className="space-y-1.5">
            <span className="block text-xs font-bold uppercase tracking-[0.16em] text-[#14532d]">
              Seed Bag Economics &amp; Feeder Purpose
            </span>
            <h2 className="text-2xl font-extrabold text-[#111827]">
              Why BirdSeedBudget.com Measures Edible Seed Yield, Feeder Duration &amp; Waste
            </h2>
          </div>

          <p>
            Comparing wild bird seed purely by bag price hides where household budgets actually leak.
            Economy sacks loaded with red milo, oats, and cracked corn routinely end up tossed below
            the pole or raided by eastern gray squirrels, turning a cheap 20-pound bag into damp
            lawn debris that delivers far fewer songbird calories per dollar than clean black oil
            sunflower or hulled kernels.
          </p>

          <p>
            {SITE_DOMAIN} was built to put transparent yard math in every birder&apos;s hands. Our
            calculators compare bird seed bags by net weight, retail price, and realistic daily
            depletion so you can forecast monthly and annual spending, test how adding a second
            hopper or tube feeder shifts yearly outlay, and check how fast weight-activated
            squirrel-proof feeders, pole baffles, catcher hoops, and rodent-proof galvanized bins
            pay for themselves in saved seed.
          </p>

          <p>
            Every article on {SITE_NAME} pairs practical consumption logging with candid hardware
            trade-offs, helping backyard wildlife enthusiasts keep patios cleaner and stretch every
            seed refill without letting ad placements or affiliate commissions skew the numbers.
          </p>

          <div className="grid gap-3.5 sm:grid-cols-3 pt-2">
            <div className="rounded-2xl border border-[#e5e2d5] bg-[#faf8f1] p-4">
              <h3 className="text-xs font-extrabold text-[#14532d]">Kernel-to-Hull Ratio</h3>
              <p className="mt-1 text-xs text-[#4b5563]">
                Normalizing black oil sunflower, safflower, and chips by edible weight instead of
                filler bulk.
              </p>
            </div>
            <div className="rounded-2xl border border-[#e5e2d5] bg-[#faf8f1] p-4">
              <h3 className="text-xs font-extrabold text-[#14532d]">2nd-Feeder Forecasts</h3>
              <p className="mt-1 text-xs text-[#4b5563]">
                Modeling winter surge depletion and multi-station cost deltas before hanging extra
                tubes.
              </p>
            </div>
            <div className="rounded-2xl border border-[#e5e2d5] bg-[#faf8f1] p-4">
              <h3 className="text-xs font-extrabold text-[#d97706]">Waste Payback Math</h3>
              <p className="mt-1 text-xs text-[#4b5563]">
                Tracking how quickly baffles, catcher trays, and airtight vaults recover their
                upfront price.
              </p>
            </div>
          </div>
        </article>

        <aside className="space-y-6">
          {/* Business Trajectory Credential Card (STRICTLY ZERO external links to brands) */}
          <div className="rounded-3xl border border-[#e5e2d5] bg-white p-7 shadow-sm space-y-4">
            <div className="space-y-1">
              <span className="block text-xs font-bold uppercase tracking-[0.16em] text-[#d97706]">
                Entrepreneurial Record
              </span>
              <h2 className="text-xl font-extrabold text-[#111827]">
                Commercial Track Record Behind BirdSeedBudget.com: You Minox, Venzzio &amp; Proflimsa
              </h2>
            </div>

            <p className="text-sm leading-relaxed text-[#374151]">
              The unit-cost discipline powering {SITE_DOMAIN} draws directly from Charlie
              Lingan&apos;s experience as a digital entrepreneur building and running established
              commercial brands across web publishing, consumer retail positioning, and field
              service operations.
            </p>

            <div className="space-y-3">
              <div className="rounded-2xl border border-[#e5e2d5] bg-[#faf8f1] p-4">
                <h3 className="text-sm font-extrabold text-[#111827]">You Minox</h3>
                <p className="mt-0.5 text-xs text-[#4b5563]">
                  Digital publishing initiative creating calculator-first consumer guides and
                  decision tools including {SITE_NAME}.
                </p>
              </div>
              <div className="rounded-2xl border border-[#e5e2d5] bg-[#faf8f1] p-4">
                <h3 className="text-sm font-extrabold text-[#111827]">Venzzio</h3>
                <p className="mt-0.5 text-xs text-[#4b5563]">
                  Commercial brand-building venture focused on clear product differentiation and
                  honest buyer value propositions.
                </p>
              </div>
              <div className="rounded-2xl border border-[#e5e2d5] bg-[#faf8f1] p-4">
                <h3 className="text-sm font-extrabold text-[#111827]">Proflimsa</h3>
                <p className="mt-0.5 text-xs text-[#4b5563]">
                  Operating service brand where inventory waste, recurring supply budgets, and
                  equipment durability are tracked every month.
                </p>
              </div>
            </div>
          </div>

          {/* Direct Official Contact Card */}
          <div className="rounded-3xl border border-[#bbf7d0] bg-[#f0fdf4] p-7 space-y-4">
            <div className="space-y-1">
              <span className="block text-xs font-bold uppercase tracking-[0.16em] text-[#14532d]">
                Official Inbox
              </span>
              <h2 className="text-xl font-extrabold text-[#111827]">
                Contact the BirdSeedBudget.com Publisher About Seed Bags, Feeders &amp; Data Updates
              </h2>
            </div>

            <p className="text-sm leading-relaxed text-[#374151]">
              Noticed a bird seed brand downsizing a 20 lb bag to 18 lb, want to suggest a feeder
              comparison, or need to send an editorial correction or commercial inquiry about{" "}
              {SITE_DOMAIN}? Email the publisher desk directly:
            </p>

            <div className="rounded-2xl border border-[#bbf7d0] bg-white p-4 space-y-1">
              <span className="block text-[11px] font-bold uppercase tracking-wider text-[#4b5563]">
                Direct Publisher Email
              </span>
              <div className="text-base font-extrabold">
                <a
                  href="mailto:info@charlielingan.com"
                  className="text-[#14532d] underline underline-offset-2 hover:text-[#d97706] transition-colors"
                >
                  info@charlielingan.com
                </a>
              </div>
              <span className="block text-xs text-[#4b5563]">
                Publisher: {LEGAL_OWNER.name} · {LEGAL_OWNER.location}
              </span>
            </div>
          </div>
        </aside>
      </div>

      {/* Bottom Contextual Band with SINGLE external dofollow link to charlielingan.com */}
      <section className="rounded-3xl border border-[#e5e2d5] bg-white p-7 sm:p-9 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#ece9dd] pb-5">
          <div>
            <span className="block text-xs font-bold uppercase tracking-[0.16em] text-[#14532d]">
              Publisher Reference &amp; Legal Links
            </span>
            <h2 className="mt-1 text-xl font-extrabold text-[#111827]">
              Founder Ecosystem &amp; Official Attribution for BirdSeedBudget.com
            </h2>
          </div>
          <div className="flex flex-wrap gap-2.5 text-xs font-bold">
            <Link
              href="/about/"
              className="rounded-full border border-[#e5e2d5] bg-[#faf8f1] px-4 py-2 text-[#111827] hover:border-[#14532d] transition-colors"
            >
              Methodology
            </Link>
            <Link
              href="/affiliate-disclosure/"
              className="rounded-full border border-[#e5e2d5] bg-[#faf8f1] px-4 py-2 text-[#111827] hover:border-[#14532d] transition-colors"
            >
              Affiliate Disclosure
            </Link>
            <Link
              href="/legal-notice/"
              className="rounded-full border border-[#e5e2d5] bg-[#faf8f1] px-4 py-2 text-[#111827] hover:border-[#14532d] transition-colors"
            >
              Legal Notice
            </Link>
          </div>
        </div>

        <p className="text-sm sm:text-[15px] leading-relaxed text-[#374151]">
          Backyard feeding guides on {SITE_DOMAIN} are published under transparent individual
          ownership so readers always know who verifies the bag weights and feeder payback tables.
          If you want to explore his wider publishing catalog, brand ventures, and official updates
          beyond bird feeding budgets, you can{" "}
          <a
            href="https://charlielingan.com"
            target="_blank"
            rel="noopener"
            className="font-bold text-[#14532d] underline decoration-[#14532d]/40 underline-offset-2 hover:text-[#d97706] transition-colors"
          >
            learn more about Charlie Lingan
          </a>
          .
        </p>
      </section>
    </div>
  );
}
