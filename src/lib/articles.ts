import fs from "node:fs";
import path from "node:path";

export interface ArticleFaq {
  question: string;
  answer: string;
}

export interface ArticleProduct {
  name: string;
  badge?: string;
  bestFor: string;
  keySpecs: string[];
  pros: string[];
  cons: string[];
  analysis: string;
  queryUS: string;
  queryES: string;
  asinUS?: string;
  asinES?: string;
  priceRange?: string;
}

export interface ArticleSection {
  id?: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface ArticleTable {
  caption?: string;
  headers: string[];
  rows: string[][];
}

export interface ArticleData {
  slug: string;
  type: "informational" | "transactional";
  cluster: string;
  title: string;
  metaDescription: string;
  primaryKeyword: string;
  secondaryKeywords?: string[];
  searchIntentSummary: string;
  targetTransactionalSlug: string;
  amazonProductFocus: string;
  publishedAt: string;
  updatedAt: string;
  readTime: string;
  wordCount: number;
  image?: string | null;
  imageAlt?: string | null;
  imageWidth?: number | null;
  imageHeight?: number | null;
  directAnswer: string;
  comparisonTable?: ArticleTable;
  products?: ArticleProduct[];
  sections: ArticleSection[];
  buyersGuide?: {
    heading: string;
    paragraphs: string[];
  };
  faqs: ArticleFaq[];
  relatedSlugs?: string[];
}

export interface ArticleIndexEntry {
  slug: string;
  type: "informational" | "transactional";
  cluster: string;
  title: string;
  metaDescription: string;
  primaryKeyword: string;
  targetTransactionalSlug: string;
  wordCount: number;
  image?: string | null;
  imageAlt?: string | null;
  imageWidth?: number | null;
  imageHeight?: number | null;
  readTime: string;
  updatedAt: string;
}

const ARTICLES_DIR = path.join(process.cwd(), "src", "content", "articles");
const INDEX_PATH = path.join(process.cwd(), "data", "articles-index.json");

let cachedIndex: ArticleIndexEntry[] | null = null;
let cachedIndexMap: Map<string, ArticleIndexEntry> | null = null;

export function getAllArticleIndex(): ArticleIndexEntry[] {
  if (cachedIndex) return cachedIndex;

  if (fs.existsSync(INDEX_PATH)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(INDEX_PATH, "utf8")) as ArticleIndexEntry[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        cachedIndex = parsed;
        return cachedIndex;
      }
    } catch {
      // Fallback to directory scan
    }
  }

  if (!fs.existsSync(ARTICLES_DIR)) {
    cachedIndex = [];
    return cachedIndex;
  }

  const files = fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith(".json"));
  const list: ArticleIndexEntry[] = [];
  for (const file of files) {
    try {
      const a = JSON.parse(fs.readFileSync(path.join(ARTICLES_DIR, file), "utf8")) as ArticleData;
      list.push({
        slug: a.slug,
        type: a.type,
        cluster: a.cluster,
        title: a.title,
        metaDescription: a.metaDescription,
        primaryKeyword: a.primaryKeyword,
        targetTransactionalSlug: a.targetTransactionalSlug,
        wordCount: a.wordCount,
        image: a.type === "transactional" ? a.image || null : null,
        imageAlt: a.type === "transactional" ? a.imageAlt || null : null,
        imageWidth: a.type === "transactional" ? a.imageWidth || null : null,
        imageHeight: a.type === "transactional" ? a.imageHeight || null : null,
        readTime: a.readTime,
        updatedAt: a.updatedAt,
      });
    } catch {
      // Skip malformed file
    }
  }
  cachedIndex = list;
  return list;
}

export function getArticleIndexMap(): Map<string, ArticleIndexEntry> {
  if (cachedIndexMap) return cachedIndexMap;
  const map = new Map<string, ArticleIndexEntry>();
  for (const entry of getAllArticleIndex()) {
    map.set(entry.slug, entry);
  }
  cachedIndexMap = map;
  return map;
}

export function getAllArticleSlugs(): string[] {
  return getAllArticleIndex().map((a) => a.slug);
}

export function getArticleBySlug(slug: string): ArticleData | null {
  const filePath = path.join(ARTICLES_DIR, `${slug}.json`);
  if (!fs.existsSync(filePath)) return null;
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8")) as ArticleData;
  } catch {
    return null;
  }
}

export function getArticlesByCluster(cluster: string): ArticleIndexEntry[] {
  return getAllArticleIndex().filter((a) => a.cluster === cluster);
}

export function getFeaturedTransactionalArticles(limit = 6): ArticleIndexEntry[] {
  const all = getAllArticleIndex().filter((a) => a.type === "transactional" && a.image);
  const seen = new Set<string>();
  const picked: ArticleIndexEntry[] = [];
  for (const a of all) {
    if (!seen.has(a.cluster)) {
      seen.add(a.cluster);
      picked.push(a);
      if (picked.length >= limit) return picked;
    }
  }
  for (const a of all) {
    if (!picked.some((p) => p.slug === a.slug)) {
      picked.push(a);
      if (picked.length >= limit) return picked;
    }
  }
  return picked;
}

export function slugifyAnchor(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
