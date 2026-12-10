import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

const SUB_SITEMAPS = [
  "core.xml",
  "transactional.xml",
  "informational-1.xml",
  "informational-2.xml",
  "informational-3.xml",
];

export async function GET() {
  const now = new Date().toISOString();
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${SUB_SITEMAPS.map(
  (file) => `  <sitemap>
    <loc>${SITE_URL}/sitemaps/${file}</loc>
    <lastmod>${now}</lastmod>
  </sitemap>`
).join("\n")}
</sitemapindex>
`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
