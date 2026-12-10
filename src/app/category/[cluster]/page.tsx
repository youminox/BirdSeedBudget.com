import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AmazonProductCard from "@/components/AmazonProductCard";
import { getDefaultProductForCluster } from "@/lib/amazon";
import { getArticlesByCluster } from "@/lib/articles";
import { CLUSTERS, getClusterMeta, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const dynamicParams = false;

export async function generateStaticParams() {
  return CLUSTERS.map((c) => ({ cluster: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ cluster: string }>;
}): Promise<Metadata> {
  const { cluster } = await params;
  const meta = getClusterMeta(cluster);
  if (!meta) return {};
  const canonical = `${SITE_URL}/category/${meta.slug}/`;
  return {
    title: `${meta.name} — Guides & Cost Comparisons`,
    description: meta.description,
    alternates: { canonical },
    openGraph: {
      type: "website",
      url: canonical,
      title: `${meta.name} | ${SITE_DOMAIN}`,
      description: meta.description,
    },
  };
}

export default async function ClusterHubPage({
  params,
}: {
  params: Promise<{ cluster: string }>;
}) {
  const { cluster } = await params;
  const meta = getClusterMeta(cluster);
  if (!meta) notFound();

  const articles = getArticlesByCluster(cluster);
  const transactional = articles.filter((a) => a.type === "transactional");
  const informational = articles.filter((a) => a.type === "informational");

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      {
        "@type": "ListItem",
        position: 2,
        name: meta.name,
        item: `${SITE_URL}/category/${meta.slug}/`,
      },
    ],
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <nav aria-label="Breadcrumb" className="text-xs font-semibold text-[#4b5563]">
        <Link href="/" className="hover:text-[#14532d]">
          Home
        </Link>
        <span className="mx-2">/</span>
        <span className="text-[#14532d]">{meta.name}</span>
      </nav>

      <header className="mt-4 rounded-3xl border border-[#e5e2d5] bg-white p-6 shadow-sm sm:p-8">
        <span className="inline-block rounded-full bg-[#dcfce7] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#14532d]">
          Topic Hub • {articles.length} Articles
        </span>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#111827] sm:text-4xl">
          {meta.name}
        </h1>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-[#4b5563]">
          {meta.description}
        </p>
      </header>

      <AmazonProductCard product={getDefaultProductForCluster(meta.slug)} />

      {/* Transactional Buying Comparisons */}
      {transactional.length > 0 && (
        <section className="mt-10">
          <h2 className="text-2xl font-extrabold text-[#111827]">
            Product Comparisons &amp; Buyer&apos;s Guides ({transactional.length})
          </h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {transactional.map((art) => (
              <Link
                key={art.slug}
                href={`/${art.slug}/`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#e5e2d5] bg-white shadow-sm transition hover:border-[#14532d]"
              >
                {art.image && (
                  <div className="aspect-[3/2] w-full overflow-hidden bg-[#ece9dd]">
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
                <div className="flex flex-1 flex-col p-4">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#d97706]">
                    Comparison Review
                  </span>
                  <h3 className="mt-1 text-base font-extrabold text-[#111827] group-hover:text-[#14532d]">
                    {art.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs text-[#4b5563]">
                    {art.metaDescription}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* All Informational Guides (Pure Static HTML Links => 2 Clicks Max From Home, 0 Orphans) */}
      {informational.length > 0 && (
        <section className="mt-12">
          <h2 className="text-2xl font-extrabold text-[#111827]">
            In-Depth Cost &amp; Waste Guides ({informational.length})
          </h2>
          <p className="mt-1 text-sm text-[#4b5563]">
            Every guide below is directly linked in static HTML for instant navigation and
            zero-friction browsing.
          </p>

          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {informational.map((art) => (
              <li
                key={art.slug}
                className="rounded-xl border border-[#e5e2d5] bg-white p-4 transition hover:border-[#14532d]"
              >
                <Link
                  href={`/${art.slug}/`}
                  className="block text-sm font-bold leading-snug text-[#111827] hover:text-[#14532d]"
                >
                  {art.title}
                </Link>
                <p className="mt-1.5 line-clamp-2 text-xs text-[#4b5563]">
                  {art.metaDescription}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
