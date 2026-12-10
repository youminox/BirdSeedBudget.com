#!/usr/bin/env node
/**
 * Deep SEO & Anti-Cannibalization Audit for data/seo-plan.json
 * Verifies:
 * - Exact counts: 50 transactional + 1,500 informational = 1,550 total
 * - 0 duplicate slugs, 0 duplicate primaryKeywords, 0 duplicate titles, 0 duplicate metaDescriptions
 * - Strict image policy: requiresImage=true ONLY on transactional, false & uniqueVisualBrief=null on informational
 * - Zero orphan pages in internal link graph
 */
import fs from "node:fs";
import path from "node:path";

const PLAN_PATH = path.join(process.cwd(), "data", "seo-plan.json");
const lines = fs.readFileSync(PLAN_PATH, "utf8").split("\n").filter(Boolean);
const items = lines.map((l) => JSON.parse(l));

const errors = [];
const trans = items.filter((i) => i.type === "transactional");
const info = items.filter((i) => i.type === "informational");

if (items.length !== 1550) errors.push(`Expected 1550 total items, got ${items.length}`);
if (trans.length !== 50) errors.push(`Expected 50 transactional items, got ${trans.length}`);
if (info.length !== 1500) errors.push(`Expected 1500 informational items, got ${info.length}`);

const slugs = new Set();
const kws = new Set();
const titles = new Set();
const metas = new Set();
const inbound = new Map();

for (const item of items) {
  inbound.set(item.slug, 0);
  if (slugs.has(item.slug)) errors.push(`Duplicate slug: ${item.slug}`);
  slugs.add(item.slug);

  if (/\b20\d\d\b/.test(item.slug)) errors.push(`Year found in slug: ${item.slug}`);

  const kw = item.primaryKeyword.trim().toLowerCase();
  if (kws.has(kw)) errors.push(`Duplicate primaryKeyword: ${kw}`);
  kws.add(kw);

  const title = item.title.trim().toLowerCase();
  if (titles.has(title)) errors.push(`Duplicate title: ${item.title}`);
  titles.add(title);

  const meta = item.metaDescription.trim().toLowerCase();
  if (metas.has(meta)) errors.push(`Duplicate metaDescription: ${item.metaDescription}`);
  metas.add(meta);

  if (item.type === "informational") {
    if (item.requiresImage !== false) errors.push(`Informational requiresImage must be false: ${item.slug}`);
    if (item.uniqueVisualBrief !== null) errors.push(`Informational uniqueVisualBrief must be null: ${item.slug}`);
    if (item.minWords < 850) errors.push(`Informational minWords < 850: ${item.slug}`);
    if (/^best\s/i.test(item.title)) errors.push(`Informational has commercial 'Best' title: ${item.title}`);
  } else if (item.type === "transactional") {
    if (item.requiresImage !== true) errors.push(`Transactional requiresImage must be true: ${item.slug}`);
    if (!item.uniqueVisualBrief) errors.push(`Transactional missing uniqueVisualBrief: ${item.slug}`);
    if (item.minWords < 1100) errors.push(`Transactional minWords < 1100: ${item.slug}`);
  }
}

for (const item of items) {
  for (const rel of item.relatedClusterSlugs || []) {
    if (!slugs.has(rel)) {
      errors.push(`Broken relatedClusterSlug ${rel} in ${item.slug}`);
    } else {
      inbound.set(rel, (inbound.get(rel) || 0) + 1);
    }
  }
  if (item.targetTransactionalSlug && slugs.has(item.targetTransactionalSlug) && item.targetTransactionalSlug !== item.slug) {
    inbound.set(item.targetTransactionalSlug, (inbound.get(item.targetTransactionalSlug) || 0) + 1);
  }
}

const orphans = [...inbound.entries()].filter(([, count]) => count === 0).map(([s]) => s);
if (orphans.length > 0) {
  errors.push(`Found ${orphans.length} orphan pages: ${orphans.slice(0, 5).join(", ")}`);
}

if (errors.length > 0) {
  console.error("SEO PLAN VALIDATION FAILED:");
  for (const e of errors.slice(0, 30)) console.error(" -", e);
  console.error(`Total errors: ${errors.length}`);
  process.exit(1);
}

console.log("SEO PLAN VALIDATION PASSED 100%:");
console.log(` - Total: ${items.length} (Transactional: ${trans.length}, Informational: ${info.length})`);
console.log(" - Unique slugs, primaryKeywords, titles, metaDescriptions: OK");
console.log(" - Image flags (50 transactional=true, 1500 informational=false): OK");
console.log(" - Orphan pages: 0");
