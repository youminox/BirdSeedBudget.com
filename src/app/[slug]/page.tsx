import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AmazonBuyButton from "@/components/AmazonBuyButton";
import AmazonProductCard from "@/components/AmazonProductCard";
import ReadingProgress from "@/components/ReadingProgress";
import { getDefaultProductForCluster } from "@/lib/amazon";
import {
  getAllArticleSlugs,
  getArticleBySlug,
  getArticleIndexMap,
  slugifyAnchor,
  type ArticleIndexEntry,
} from "@/lib/articles";
import { getClusterMeta, LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const dynamicParams = false;

export async function generateStaticParams() {
  return getAllArticleSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) return {};

  const canonicalUrl = `${SITE_URL}/${article.slug}/`;
  return {
    title: article.title,
    description: article.metaDescription,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      type: "article",
      url: canonicalUrl,
      title: article.title,
      description: article.metaDescription,
      ...(article.type === "transactional" && article.image
        ? { images: [{ url: `${SITE_URL}${article.image}` }] }
        : {}),
    },
    twitter: {
      card:
        article.type === "transactional" && article.image
          ? "summary_large_image"
          : "summary",
      title: article.title,
      description: article.metaDescription,
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) notFound();

  const clusterMeta = getClusterMeta(article.cluster);
  const indexMap = getArticleIndexMap();
  const isTransactional = article.type === "transactional";

  const targetPillar: ArticleIndexEntry | null =
    !isTransactional && article.targetTransactionalSlug
      ? indexMap.get(article.targetTransactionalSlug) || null
      : null;

  const relatedEntries: ArticleIndexEntry[] = [];
  for (const relSlug of article.relatedSlugs || []) {
    if (relSlug === article.slug) continue;
    const found = indexMap.get(relSlug);
    if (found) relatedEntries.push(found);
  }

  const tocItems: Array<{ id: string; label: string }> = [];
  if (isTransactional && article.comparisonTable) {
    tocItems.push({ id: "quick-comparison", label: "Quick Comparison Table" });
  }
  if (isTransactional && article.products && article.products.length > 0) {
    tocItems.push({ id: "product-reviews", label: "Detailed Product Breakdown" });
  }
  for (const sec of article.sections || []) {
    tocItems.push({
      id: sec.id || slugifyAnchor(sec.heading),
      label: sec.heading,
    });
  }
  if (isTransactional && article.buyersGuide) {
    tocItems.push({ id: "buyers-guide", label: article.buyersGuide.heading });
  }
  if (article.faqs && article.faqs.length > 0) {
    tocItems.push({ id: "faqs", label: "Frequently Asked Questions" });
  }

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      {
        "@type": "ListItem",
        position: 2,
        name: clusterMeta?.name || article.cluster,
        item: `${SITE_URL}/category/${article.cluster}/`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: article.title,
        item: `${SITE_URL}/${article.slug}/`,
      },
    ],
  };

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.metaDescription,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    mainEntityOfPage: `${SITE_URL}/${article.slug}/`,
    author: {
      "@type": "Organization",
      name: `${SITE_DOMAIN} Editorial Research Team`,
      url: `${SITE_URL}/about/`,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_DOMAIN,
      url: `${SITE_URL}/`,
    },
    ...(isTransactional && article.image
      ? { image: [`${SITE_URL}${article.image}`] }
      : {}),
  };

  const faqSchema =
    article.faqs && article.faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: article.faqs.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: f.answer,
            },
          })),
        }
      : null;

  const itemListSchema =
    isTransactional && article.products && article.products.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: article.title,
          itemListOrder: "https://schema.org/ItemListOrderDescending",
          numberOfItems: article.products.length,
          itemListElement: article.products.map((p, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: p.name,
            description: p.bestFor,
          })),
        }
      : null;

  const clusterProduct = getDefaultProductForCluster(article.cluster);

  return (
    <>
      <ReadingProgress />
      <article className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
        />
        {faqSchema && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
          />
        )}
        {itemListSchema && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
          />
        )}

        {/* Breadcrumbs */}
        <nav aria-label="Breadcrumb" className="text-xs font-semibold text-[#4b5563]">
          <Link href="/" className="hover:text-[#14532d]">
            Home
          </Link>
          <span className="mx-2">/</span>
          <Link href={`/category/${article.cluster}/`} className="hover:text-[#14532d]">
            {clusterMeta?.name || article.cluster}
          </Link>
          <span className="mx-2">/</span>
          <span className="text-[#14532d]">{article.primaryKeyword}</span>
        </nav>

        {/* Visible Affiliate Disclosure near top */}
        <div className="mt-4 rounded-xl border border-[#e5e2d5] bg-[#f6f4eb] px-4 py-2 text-xs text-[#4b5563]">
          <strong>Affiliate Disclosure:</strong> {SITE_DOMAIN} is reader-supported. When you
          buy through Amazon links on this page, we may earn an affiliate commission at no
          extra cost to you.{" "}
          <Link href="/affiliate-disclosure/" className="font-semibold underline">
            Learn more
          </Link>
          .
        </div>

        {/* Article Header */}
        <header className="mt-5 rounded-3xl border border-[#e5e2d5] bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <span
              className={`rounded-full px-3 py-1 uppercase tracking-wider ${
                isTransactional
                  ? "bg-[#fef3c7] text-[#92400e]"
                  : "bg-[#dcfce7] text-[#14532d]"
              }`}
            >
              {isTransactional ? "Product Comparison & Buying Guide" : "Feeder Cost & Waste Guide"}
            </span>
            <span className="text-[#6b7280]">{article.readTime}</span>
            <span className="text-[#6b7280]">•</span>
            <span className="text-[#6b7280]">Updated {article.updatedAt}</span>
          </div>

          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#111827] sm:text-4xl">
            {article.title}
          </h1>

          {/* Direct Answer (Featured Snippet / AI Overview Optimized) */}
          <div className="mt-5 rounded-2xl border-l-4 border-[#14532d] bg-[#f0fdf4] p-4 text-sm leading-relaxed text-[#1f2937] sm:text-base">
            <p className="font-semibold text-[#14532d] text-xs uppercase tracking-wider mb-1">
              Quick Answer
            </p>
            <p>{article.directAnswer}</p>
          </div>

          {/* Author / Editorial Review Trust Bar */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#ece9dd] pt-4 text-xs text-[#4b5563]">
            <span>
              Researched by{" "}
              <Link href="/about/" className="font-bold text-[#14532d] hover:underline">
                {SITE_DOMAIN} Backyard Economics Team
              </Link>{" "}
              ({LEGAL_OWNER.name})
            </span>
            <Link href="/#calculator" className="font-bold text-[#d97706] hover:underline">
              Open Seed Bag Calculator →
            </Link>
          </div>
        </header>

        {/* Table of Contents (Jump Links) */}
        {tocItems.length > 0 && (
          <nav
            aria-label="Table of Contents"
            className="mt-6 rounded-2xl border border-[#e5e2d5] bg-white p-5"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-[#14532d]">
              In This Guide
            </p>
            <ol className="mt-2.5 grid gap-1.5 text-sm sm:grid-cols-2">
              {tocItems.map((item, idx) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className="text-[#374151] hover:text-[#14532d] hover:underline"
                  >
                    {idx + 1}. {item.label}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}

        {/* TRANSACTIONAL ABOVE-THE-FOLD: Realistic .webp (<100 KB) + Quick Comparison Table */}
        {isTransactional && article.image && (
          <figure className="mt-7 overflow-hidden rounded-2xl border border-[#e5e2d5] bg-white shadow-sm">
            <img
              src={article.image}
              alt={article.imageAlt || article.title}
              width={article.imageWidth || 960}
              height={article.imageHeight || 640}
              className="w-full h-auto object-cover"
            />
            {article.imageAlt && (
              <figcaption className="border-t border-[#ece9dd] px-4 py-2 text-xs text-[#4b5563]">
                {article.imageAlt}
              </figcaption>
            )}
          </figure>
        )}

        {article.comparisonTable && (
          <section id="quick-comparison" className="mt-8">
            <h2 className="text-xl font-extrabold text-[#111827] sm:text-2xl">
              {article.comparisonTable.caption || "Side-by-Side Comparison"}
            </h2>
            <div className="article-table-wrap mt-3">
              <table>
                <thead>
                  <tr>
                    {article.comparisonTable.headers.map((h) => (
                      <th key={h}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {article.comparisonTable.rows.map((row, rIdx) => (
                    <tr key={rIdx}>
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className={cIdx === 0 ? "font-bold text-[#111827]" : ""}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* TRANSACTIONAL PRODUCT REVIEWS (4-6 Concrete Products) */}
        {isTransactional && article.products && article.products.length > 0 && (
          <section id="product-reviews" className="mt-10 space-y-6">
            <h2 className="text-2xl font-extrabold text-[#111827]">
              Top Tested Picks: Real-World Cost &amp; Durability Breakdown
            </h2>
            {article.products.map((prod, idx) => (
              <div
                key={prod.name}
                className="rounded-2xl border border-[#e5e2d5] bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-[#dcfce7] px-3 py-1 text-xs font-bold text-[#14532d]">
                    #{idx + 1} {prod.badge || "Editor Pick"}
                  </span>
                  {prod.priceRange && (
                    <span className="text-sm font-extrabold text-[#14532d]">
                      Typical Price: {prod.priceRange}
                    </span>
                  )}
                </div>

                <h3 className="mt-3 text-xl font-extrabold text-[#111827]">
                  {prod.name}
                </h3>
                <p className="mt-1 text-sm font-semibold text-[#b45309]">
                  Best For: {prod.bestFor}
                </p>

                <p className="mt-3 text-sm leading-relaxed text-[#374151] sm:text-base">
                  {prod.analysis}
                </p>

                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-xl bg-[#faf8f1] p-3.5">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#111827]">
                      Key Specifications
                    </p>
                    <ul className="mt-2 space-y-1 text-xs text-[#374151]">
                      {prod.keySpecs.map((s) => (
                        <li key={s}>• {s}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-xl bg-[#f0fdf4] p-3.5">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#14532d]">
                      Pros
                    </p>
                    <ul className="mt-2 space-y-1 text-xs text-[#1f2937]">
                      {prod.pros.map((p) => (
                        <li key={p}>✓ {p}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-xl bg-[#fef2f2] p-3.5">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#991b1b]">
                      Cons
                    </p>
                    <ul className="mt-2 space-y-1 text-xs text-[#1f2937]">
                      {prod.cons.map((c) => (
                        <li key={c}>✕ {c}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-5">
                  <AmazonBuyButton
                    queryUS={prod.queryUS}
                    queryES={prod.queryES}
                    asinUS={prod.asinUS}
                    asinES={prod.asinES}
                    label={`Check ${prod.name.split(" ").slice(0, 3).join(" ")} on Amazon`}
                  />
                </div>
              </div>
            ))}
          </section>
        )}

        {/* Main Editorial Sections */}
        <div className="mt-9 space-y-8">
          {(article.sections || []).map((sec, idx) => {
            const secId = sec.id || slugifyAnchor(sec.heading);
            return (
              <section key={secId} id={secId}>
                <h2 className="text-xl font-extrabold text-[#111827] sm:text-2xl">
                  {sec.heading}
                </h2>
                <div className="mt-3 space-y-3.5 text-base leading-relaxed text-[#374151]">
                  {(sec.paragraphs || []).map((p, pIdx) => (
                    <p key={pIdx}>{p}</p>
                  ))}
                </div>
                {sec.bullets && sec.bullets.length > 0 && (
                  <ul className="mt-4 space-y-2 rounded-2xl border border-[#e5e2d5] bg-white p-5 text-sm text-[#1f2937]">
                    {sec.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2.5">
                        <span className="mt-0.5 font-bold text-[#d97706]">▸</span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {/* Insert contextual Amazon Product Card mid-article */}
                {idx === 1 && <AmazonProductCard product={clusterProduct} />}
              </section>
            );
          })}
        </div>

        {/* Fallback Amazon Product Card if fewer than 2 sections */}
        {(article.sections || []).length < 2 && (
          <AmazonProductCard product={clusterProduct} />
        )}

        {/* Transactional Buyer's Guide (~250 words) */}
        {isTransactional && article.buyersGuide && (
          <section
            id="buyers-guide"
            className="mt-10 rounded-3xl border border-[#d6d3c4] bg-white p-6 sm:p-8"
          >
            <h2 className="text-2xl font-extrabold text-[#111827]">
              {article.buyersGuide.heading}
            </h2>
            <div className="mt-3 space-y-3.5 text-base leading-relaxed text-[#374151]">
              {article.buyersGuide.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </section>
        )}

        {/* Internal Pillar Link from Informational -> Cluster Transactional Money Page */}
        {targetPillar && (
          <aside className="mt-9 rounded-2xl border border-[#bbf7d0] bg-[#f0fdf4] p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#14532d]">
              Recommended Product Comparison
            </p>
            <p className="mt-1.5 text-base font-extrabold text-[#111827]">
              Ready to compare top-rated gear for this setup?
            </p>
            <Link
              href={`/${targetPillar.slug}/`}
              className="mt-2 inline-block text-sm font-bold text-[#14532d] underline hover:text-[#166534]"
            >
              Read: {targetPillar.title} →
            </Link>
          </aside>
        )}

        {/* FAQs Section */}
        {article.faqs && article.faqs.length > 0 && (
          <section id="faqs" className="mt-10">
            <h2 className="text-2xl font-extrabold text-[#111827]">
              Frequently Asked Questions
            </h2>
            <div className="mt-4 space-y-3">
              {article.faqs.map((faq) => (
                <div
                  key={faq.question}
                  className="rounded-2xl border border-[#e5e2d5] bg-white p-5"
                >
                  <h3 className="text-base font-extrabold text-[#111827]">
                    {faq.question}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#374151]">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Cluster Internal Linking (Zero Orphan Pages) */}
        {relatedEntries.length > 0 && (
          <section className="mt-12 border-t border-[#e5e2d5] pt-8">
            <h2 className="text-lg font-extrabold text-[#111827]">
              Related Guides in {clusterMeta?.name || article.cluster}
            </h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {relatedEntries.map((rel) => (
                <li
                  key={rel.slug}
                  className="rounded-xl border border-[#e5e2d5] bg-white p-4 transition hover:border-[#14532d]"
                >
                  <Link
                    href={`/${rel.slug}/`}
                    className="block text-sm font-bold text-[#111827] hover:text-[#14532d]"
                  >
                    {rel.title}
                  </Link>
                  <p className="mt-1 text-xs text-[#6b7280]">
                    {rel.type === "transactional" ? "Buyer's Comparison" : "Budget Guide"} •{" "}
                    {rel.readTime}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>
    </>
  );
}
