import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";

const CANONICAL_URL = `${SITE_URL}/carlos-eden-lingan-borja/`;

export const metadata: Metadata = {
  title: "Carlos Eden Lingan Borja (Charlie Lingan) — Site Owner & Publisher",
  description:
    "Official ownership disclosure, editorial accountability, business background, and direct contact details for BirdSeedBudget.com, owned by Carlos Eden Lingan Borja (Charlie Lingan).",
  alternates: { canonical: CANONICAL_URL },
  robots: { index: true, follow: true },
  openGraph: {
    type: "profile",
    url: CANONICAL_URL,
    title: `Carlos Eden Lingan Borja (Charlie Lingan) — Owner of ${SITE_DOMAIN}`,
    description:
      "Meet the legal owner and editorial director behind BirdSeedBudget.com.",
  },
};

const profileSchema = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  name: `Carlos Eden Lingan Borja — Site Owner of ${SITE_DOMAIN}`,
  url: CANONICAL_URL,
  description: `Official site ownership, editorial governance, and direct contact page for ${SITE_DOMAIN}, owned and directed by Carlos Eden Lingan Borja (Charlie Lingan).`,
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

      {/* Layout Variant 3: Forest-green editorial identity banner + governance panel */}
      <section className="rounded-3xl bg-[#112419] text-white p-8 sm:p-10 border border-[#1f3b2b] shadow-sm">
        <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr] lg:items-end">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#f59e0b]/40 bg-[#f59e0b]/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#fbbf24]">
              Verified Site Ownership &amp; Editorial Lead
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08] text-white">
              CARLOS EDEN LINGAN BORJA
            </h1>
            <p className="text-base leading-relaxed text-[#d1dfd6] max-w-2xl">
              <strong className="text-white">{SITE_DOMAIN}</strong> is owned and editorially
              directed by{" "}
              <strong className="text-white">
                CARLOS EDEN LINGAN BORJA, better known as Charlie Lingan
              </strong>
              . As founder, legal owner, and publisher, he holds direct responsibility for the
              calculators, feeder cost models, and buying recommendations published across this
              website.
            </p>
          </div>

          <div className="rounded-2xl border border-white/15 bg-white/5 p-5 space-y-3 text-xs">
            <p className="font-bold uppercase tracking-[0.14em] text-[#fbbf24]">
              Publisher Standards
            </p>
            <ul className="space-y-2.5 text-[#e5eee8]">
              <li className="flex items-start gap-2.5">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#f59e0b]" />
                <span>Structured around Google E-E-A-T authorship &amp; publisher accountability</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#34d399]" />
                <span>Aligned with Google AdSense transparency and quality guidelines</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#f59e0b]" />
                <span>Compliant with the Amazon Associates Operating Agreement</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Main Bento Grid: Backyard Bird Feeding Purpose Left, Trajectory & Contact Right */}
      <div className="grid gap-8 lg:grid-cols-[1.45fr_1fr] items-start">
        <article className="rounded-3xl border border-[#e5e2d5] bg-white p-7 sm:p-9 shadow-sm space-y-5 text-sm sm:text-[15px] leading-relaxed text-[#374151]">
          <div className="space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#14532d]">
              Editorial Mission &amp; Reader Value
            </p>
            <h2 className="text-2xl font-extrabold text-[#111827]">
              Why {SITE_DOMAIN} Focuses on Real Bird Seed Duration &amp; Waste Math
            </h2>
          </div>

          <p>
            Backyard bird feeding quickly gets expensive when shoppers judge seed bags strictly by
            sticker price. Low-cost blends packed with red milo, wheat, and cracked corn routinely
            end up kicked onto the patio or raided by squirrels, turning an inexpensive 20 lb bag
            into a high-waste habit that costs far more per edible ounce than cleaner seed mixes.
          </p>

          <p>
            {SITE_NAME} was created to help everyday birders see the real numbers behind every
            refill. Our interactive tools compare black oil sunflower, hulled sunflower chips,
            safflower, Nyjer, and suet by weight, price, and realistic feeder duration—making it
            easy to forecast monthly and annual budgets, estimate how adding a second feeder changes
            yearly spending, and calculate payback periods for weight-activated squirrel-proof
            feeders, wrap-around pole baffles, seed catcher trays, and airtight storage cans.
          </p>

          <p>
            Every guide is written to cut guesswork, protect backyard lawns from hull clutter, and
            help readers put more of their budget into calories that songbirds actually eat. All
            product analysis stays independent from display advertising and affiliate referrals.
          </p>

          <div className="grid gap-3.5 sm:grid-cols-3 pt-2">
            <div className="rounded-2xl border border-[#e5e2d5] bg-[#faf8f1] p-4">
              <p className="text-xs font-extrabold text-[#14532d]">Net Edible Yield</p>
              <p className="mt-1 text-xs text-[#4b5563]">
                We separate real kernel value from shell weight and rejected filler grains.
              </p>
            </div>
            <div className="rounded-2xl border border-[#e5e2d5] bg-[#faf8f1] p-4">
              <p className="text-xs font-extrabold text-[#14532d]">Multi-Feeder Math</p>
              <p className="mt-1 text-xs text-[#4b5563]">
                Clear monthly and annual projections before expanding your yard station.
              </p>
            </div>
            <div className="rounded-2xl border border-[#e5e2d5] bg-[#faf8f1] p-4">
              <p className="text-xs font-extrabold text-[#d97706]">Payback Focus</p>
              <p className="mt-1 text-xs text-[#4b5563]">
                Honest gear comparisons showing how quickly waste-cutting hardware pays off.
              </p>
            </div>
          </div>
        </article>

        <aside className="space-y-6">
          {/* Business Trajectory Credential Card (STRICTLY ZERO external links to brands) */}
          <div className="rounded-3xl border border-[#e5e2d5] bg-white p-7 shadow-sm space-y-4">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#d97706]">
                Business Trajectory
              </p>
              <h2 className="text-xl font-extrabold text-[#111827]">
                Digital Entrepreneur &amp; Brand Builder
              </h2>
            </div>

            <p className="text-sm leading-relaxed text-[#374151]">
              Carlos Eden Lingan Borja combines independent digital publishing with hands-on
              experience founding and operating established commercial brands across online and
              operational sectors.
            </p>

            <div className="space-y-3">
              <div className="rounded-2xl border border-[#e5e2d5] bg-[#faf8f1] p-4">
                <p className="text-sm font-extrabold text-[#111827]">You Minox</p>
                <p className="mt-0.5 text-xs text-[#4b5563]">
                  Digital publishing ventures, utility calculators, and audience-focused web
                  platforms.
                </p>
              </div>
              <div className="rounded-2xl border border-[#e5e2d5] bg-[#faf8f1] p-4">
                <p className="text-sm font-extrabold text-[#111827]">Venzzio</p>
                <p className="mt-0.5 text-xs text-[#4b5563]">
                  Brand creation, commercial positioning, and consumer-centric growth strategy.
                </p>
              </div>
              <div className="rounded-2xl border border-[#e5e2d5] bg-[#faf8f1] p-4">
                <p className="text-sm font-extrabold text-[#111827]">Proflimsa</p>
                <p className="mt-0.5 text-xs text-[#4b5563]">
                  Established commercial operations rooted in consistent service standards.
                </p>
              </div>
            </div>
          </div>

          {/* Direct Official Contact Card */}
          <div className="rounded-3xl border border-[#bbf7d0] bg-[#f0fdf4] p-7 space-y-4">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#14532d]">
                Direct Official Contact
              </p>
              <h2 className="text-xl font-extrabold text-[#111827]">
                Reach the Publisher Directly
              </h2>
            </div>

            <p className="text-sm leading-relaxed text-[#374151]">
              Questions about seed-duration math, suggestions for new feeder comparisons, editorial
              corrections, or commercial inquiries can be sent directly to:
            </p>

            <div className="rounded-2xl border border-[#bbf7d0] bg-white p-4 space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#4b5563]">
                Official Email
              </p>
              <p className="text-base font-extrabold">
                <a
                  href="mailto:info@charlielingan.com"
                  className="text-[#14532d] underline underline-offset-2 hover:text-[#d97706] transition-colors"
                >
                  info@charlielingan.com
                </a>
              </p>
              <p className="text-xs text-[#4b5563]">
                Owner: {LEGAL_OWNER.name} · {LEGAL_OWNER.location}
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* Bottom Contextual Band with SINGLE external dofollow link to charlielingan.com */}
      <section className="rounded-3xl border border-[#e5e2d5] bg-white p-7 sm:p-9 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#ece9dd] pb-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#14532d]">
              Founder Profile &amp; Governance Links
            </p>
            <h2 className="mt-1 text-xl font-extrabold text-[#111827]">
              Independent Publishing With Clear Attribution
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
          {SITE_DOMAIN} belongs to a curated group of data-first budgeting tools and consumer
          guides managed under open editorial ownership. Readers, researchers, or commercial
          partners interested in his broader entrepreneurial work and other digital publications
          can{" "}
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
