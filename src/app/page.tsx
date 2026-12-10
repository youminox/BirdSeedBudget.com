import Link from "next/link";
import AmazonProductCard from "@/components/AmazonProductCard";
import SplitHeading from "@/components/SplitHeading";
import BirdSeedBudgetCalculator from "@/components/home/BirdSeedBudgetCalculator";
import { getDefaultProductForCluster } from "@/lib/amazon";
import {
  getAllArticleIndex,
  getFeaturedTransactionalArticles,
} from "@/lib/articles";
import { CLUSTERS, LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export default function HomePage() {
  const allArticles = getAllArticleIndex();
  const featuredTransactional = getFeaturedTransactionalArticles(6);
  const recentInformational = allArticles
    .filter((a) => a.type === "informational")
    .slice(0, 12);

  const clusterCounts = new Map<string, { trans: number; info: number }>();
  for (const a of allArticles) {
    const cur = clusterCounts.get(a.cluster) || { trans: 0, info: 0 };
    if (a.type === "transactional") cur.trans += 1;
    else cur.info += 1;
    clusterCounts.set(a.cluster, cur);
  }

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_DOMAIN,
    url: `${SITE_URL}/`,
    description:
      "Compare bird seed bags by weight, price, and real feeder duration. Calculate monthly and annual spend, 2nd-feeder cost changes, and waste-cutting gear.",
  };

  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_DOMAIN,
    url: `${SITE_URL}/`,
    founder: LEGAL_OWNER.name,
    email: LEGAL_OWNER.email,
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
      />

      {/* Hero Section */}
      <section className="pb-10 pt-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#bbf7d0] bg-[#f0fdf4] px-3.5 py-1 text-xs font-bold text-[#14532d]">
          <span>Real Feeder Economics</span>
          <span>•</span>
          <span>Zero-Filler Seed Math</span>
        </div>

        <SplitHeading
          text="Stop Overpaying for Bird Seed Fillers & Squirrel Waste"
          className="mt-4 max-w-4xl text-4xl font-extrabold tracking-tight text-[#111827] sm:text-5xl lg:text-[3.25rem] lg:leading-[1.1]"
        />

        <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#4b5563] sm:text-lg">
          Compare bird seed bags by real weight, shelf price, and how many days each bag
          actually lasts in your feeder. Model your monthly and annual spend, see the exact
          cost change of installing a 2nd feeder, and choose squirrel-proof feeders, catcher
          trays, and airtight storage that pay for themselves.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3 text-xs font-semibold text-[#374151]">
          <span className="rounded-lg border border-[#e5e2d5] bg-white px-3 py-1.5">
            {allArticles.length.toLocaleString()} Research Guides &amp; Reviews
          </span>
          <span className="rounded-lg border border-[#e5e2d5] bg-white px-3 py-1.5">
            9 Specialized Backyard Clusters
          </span>
          <span className="rounded-lg border border-[#e5e2d5] bg-white px-3 py-1.5">
            Independent E-E-A-T Testing Standards
          </span>
        </div>
      </section>

      {/* Interactive Bird Seed Bag & 2nd Feeder Calculator */}
      <BirdSeedBudgetCalculator />

      {/* Featured Transactional Comparisons (WITH Real .webp < 100 KB Photographs) */}
      {featuredTransactional.length > 0 && (
        <section className="reveal-up mt-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#d97706]">
                Hands-On Buying Comparisons
              </span>
              <h2 className="mt-1 text-2xl font-extrabold text-[#111827] sm:text-3xl">
                Top Seed, Squirrel-Proof Feeder &amp; Storage Comparisons
              </h2>
            </div>
            <Link
              href="/category/seed-mixes-bag-economics/"
              className="text-sm font-bold text-[#14532d] hover:underline"
            >
              Browse All Seed Mix Reviews →
            </Link>
          </div>

          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredTransactional.map((art) => (
              <Link
                key={art.slug}
                href={`/${art.slug}/`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#e5e2d5] bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-[#14532d] hover:shadow-md"
              >
                {art.image && (
                  <div className="relative aspect-[3/2] w-full overflow-hidden bg-[#ece9dd]">
                    <img
                      src={art.image}
                      alt={art.imageAlt || art.title}
                      width={art.imageWidth || 960}
                      height={art.imageHeight || 640}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  </div>
                )}
                <div className="flex flex-1 flex-col p-5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#d97706]">
                    Buyer&apos;s Comparison
                  </span>
                  <h3 className="mt-1.5 text-base font-extrabold leading-snug text-[#111827] group-hover:text-[#14532d]">
                    {art.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm text-[#4b5563]">
                    {art.metaDescription}
                  </p>
                  <span className="mt-auto pt-4 text-xs font-bold text-[#14532d]">
                    Read Full Comparison &amp; Specs →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 9 Thematic SEO Cluster Hubs */}
      <section className="reveal-up mt-16">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#14532d]">
            Complete Backyard Knowledge Base
          </span>
          <h2 className="mt-1 text-2xl font-extrabold text-[#111827] sm:text-3xl">
            Explore All 9 Bird Seed &amp; Feeder Budget Hubs
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[#4b5563]">
            Every guide is organized into dedicated topic hubs so you can jump straight to
            consumption logging formulas, waste-reduction tweaks, or gear payback math.
          </p>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CLUSTERS.map((cluster) => {
            const counts = clusterCounts.get(cluster.slug) || { trans: 0, info: 0 };
            return (
              <Link
                key={cluster.slug}
                href={`/category/${cluster.slug}/`}
                className="group flex flex-col rounded-2xl border border-[#e5e2d5] bg-white p-5 shadow-sm transition hover:border-[#14532d] hover:shadow-md"
              >
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="rounded-full bg-[#f0fdf4] px-2.5 py-0.5 text-[#14532d]">
                    {counts.trans + counts.info} Guides
                  </span>
                  <span className="text-[#d97706]">
                    {counts.trans} Comparisons
                  </span>
                </div>
                <h3 className="mt-3 text-lg font-extrabold text-[#111827] group-hover:text-[#14532d]">
                  {cluster.name}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-[#4b5563]">
                  {cluster.description}
                </p>
                <span className="mt-4 text-xs font-bold text-[#14532d]">
                  Open Hub →
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Contextual Amazon Spotlight */}
      <div className="reveal-up mt-14">
        <AmazonProductCard product={getDefaultProductForCluster("seed-mixes-bag-economics")} />
      </div>

      {/* Recent Informational Guides (Clean Typographic Cards — NO Images) */}
      {recentInformational.length > 0 && (
        <section className="reveal-up mt-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#14532d]">
                Consumption Logging &amp; Waste Control
              </span>
              <h2 className="mt-1 text-2xl font-extrabold text-[#111827] sm:text-3xl">
                Practical Feeder Math &amp; Seed-Saving Guides
              </h2>
            </div>
            <Link
              href="/category/feeder-consumption-tracking/"
              className="text-sm font-bold text-[#14532d] hover:underline"
            >
              View Consumption Logging Hub →
            </Link>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {recentInformational.map((art) => (
              <Link
                key={art.slug}
                href={`/${art.slug}/`}
                className="group flex flex-col rounded-2xl border border-[#e5e2d5] bg-white p-5 transition hover:border-[#14532d]"
              >
                <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#6b7280]">
                  <span>{art.readTime}</span>
                  <span className="text-[#14532d]">Guide</span>
                </div>
                <h3 className="mt-2 text-base font-extrabold leading-snug text-[#111827] group-hover:text-[#14532d]">
                  {art.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-sm text-[#4b5563]">
                  {art.metaDescription}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* E-E-A-T Methodology Callout */}
      <section className="reveal-up mt-16 rounded-3xl border border-[#d6d3c4] bg-white p-6 sm:p-8">
        <div className="grid gap-6 md:grid-cols-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#d97706]">
              Editorial Transparency
            </p>
            <h2 className="mt-1 text-xl font-extrabold text-[#111827]">
              How We Research &amp; Evaluate Bird Seed Economics
            </h2>
          </div>
          <div className="md:col-span-2 text-sm leading-relaxed text-[#374151] space-y-3">
            <p>
              Every cost benchmark on {SITE_DOMAIN} normalizes bags by{" "}
              <strong>edible yield per dollar</strong> rather than misleading grocery shelf
              prices. We account for shell weight ratios, filler grain rejection (red milo,
              wheat, oats), feeder port geometry, and documented squirrel theft rates.
            </p>
            <p>
              Our editorial team maintains strict independence from bird food manufacturers.{" "}
              <Link href="/about/" className="font-bold text-[#14532d] underline">
                Read our full Editorial &amp; Testing Methodology →
              </Link>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
