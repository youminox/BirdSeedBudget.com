import { getAllArticleIndex } from "@/lib/articles";
import { CLUSTERS, SITE_URL } from "@/lib/site";

export const dynamic = "force-static";
export const dynamicParams = false;

export async function generateStaticParams() {
  return [
    { part: "core.xml" },
    { part: "transactional.xml" },
    { part: "informational-1.xml" },
    { part: "informational-2.xml" },
    { part: "informational-3.xml" },
  ];
}

function buildUrlSet(
  entries: Array<{ loc: string; lastmod: string; changefreq: string; priority: string }>
) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(
    (e) => `  <url>
    <loc>${e.loc}</loc>
    <lastmod>${e.lastmod}</lastmod>
    <changefreq>${e.changefreq}</changefreq>
    <priority>${e.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>
`;
}

export async function GET(
  _req: Request,
  context: { params: Promise<{ part: string }> }
) {
  const { part } = await context.params;
  const now = new Date().toISOString();
  const all = getAllArticleIndex();
  const transactional = all.filter((a) => a.type === "transactional");
  const informational = all.filter((a) => a.type === "informational");

  let entries: Array<{ loc: string; lastmod: string; changefreq: string; priority: string }> =
    [];

  if (part === "core.xml") {
    entries = [
      { loc: `${SITE_URL}/`, lastmod: now, changefreq: "daily", priority: "1.0" },
      { loc: `${SITE_URL}/about/`, lastmod: now, changefreq: "monthly", priority: "0.6" },
      { loc: `${SITE_URL}/carlos-eden-lingan-borja/`, lastmod: now, changefreq: "monthly", priority: "0.6" },
      { loc: `${SITE_URL}/affiliate-disclosure/`, lastmod: now, changefreq: "yearly", priority: "0.3" },
      { loc: `${SITE_URL}/privacy-policy/`, lastmod: now, changefreq: "yearly", priority: "0.3" },
      { loc: `${SITE_URL}/terms-of-service/`, lastmod: now, changefreq: "yearly", priority: "0.3" },
      { loc: `${SITE_URL}/legal-notice/`, lastmod: now, changefreq: "yearly", priority: "0.3" },
      { loc: `${SITE_URL}/contact/`, lastmod: now, changefreq: "yearly", priority: "0.4" },
      ...CLUSTERS.map((c) => ({
        loc: `${SITE_URL}/category/${c.slug}/`,
        lastmod: now,
        changefreq: "weekly",
        priority: "0.85",
      })),
    ];
  } else if (part === "transactional.xml") {
    entries = transactional.map((a) => ({
      loc: `${SITE_URL}/${a.slug}/`,
      lastmod: new Date(a.updatedAt || now).toISOString(),
      changefreq: "monthly",
      priority: "0.9",
    }));
  } else if (part === "informational-1.xml") {
    entries = informational.slice(0, 500).map((a) => ({
      loc: `${SITE_URL}/${a.slug}/`,
      lastmod: new Date(a.updatedAt || now).toISOString(),
      changefreq: "monthly",
      priority: "0.75",
    }));
  } else if (part === "informational-2.xml") {
    entries = informational.slice(500, 1000).map((a) => ({
      loc: `${SITE_URL}/${a.slug}/`,
      lastmod: new Date(a.updatedAt || now).toISOString(),
      changefreq: "monthly",
      priority: "0.75",
    }));
  } else if (part === "informational-3.xml") {
    entries = informational.slice(1000).map((a) => ({
      loc: `${SITE_URL}/${a.slug}/`,
      lastmod: new Date(a.updatedAt || now).toISOString(),
      changefreq: "monthly",
      priority: "0.75",
    }));
  }

  return new Response(buildUrlSet(entries), {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
