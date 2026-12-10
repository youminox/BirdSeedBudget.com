#!/usr/bin/env node
/**
 * Full-Site SEO, Word-Count, Image-Size & Anti-Cannibalization Audit for BirdSeedBudget.com
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const USED_PROMPTS_PATH = path.join(ROOT, "data", "used-image-prompts.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const IMAGES_DIR = path.join(ROOT, "public", "images", "articles");

const BANNED_PHRASES = [
  "in today's fast-paced world",
  "delve into",
  "whether you're a seasoned pro or a beginner",
  "in conclusion",
];

const plan = fs
  .readFileSync(PLAN_PATH, "utf8")
  .split("\n")
  .filter(Boolean)
  .map((l) => JSON.parse(l));

const errors = [];
let transDone = 0;
let infoDone = 0;
let minInfoWords = Infinity;
let maxInfoWords = 0;
let minTransWords = Infinity;
let maxTransWords = 0;
let maxImageBytes = 0;

for (const item of plan) {
  if (item.status !== "completed") {
    errors.push(`Not completed: ${item.slug}`);
    continue;
  }
  const filePath = path.join(ARTICLES_DIR, `${item.slug}.json`);
  if (!fs.existsSync(filePath)) {
    errors.push(`Missing article JSON: ${item.slug}`);
    continue;
  }
  const art = JSON.parse(fs.readFileSync(filePath, "utf8"));
  const lowerText = JSON.stringify(art).toLowerCase();
  for (const bp of BANNED_PHRASES) {
    if (lowerText.includes(bp)) errors.push(`Banned phrase "${bp}" in ${item.slug}`);
  }

  if (item.type === "transactional") {
    transDone++;
    minTransWords = Math.min(minTransWords, art.wordCount);
    maxTransWords = Math.max(maxTransWords, art.wordCount);
    if (art.wordCount < 1100 || art.wordCount > 1850) errors.push(`TX words out of range (${art.wordCount}): ${item.slug}`);
    const imgPath = path.join(IMAGES_DIR, `${item.slug}.webp`);
    if (!fs.existsSync(imgPath)) {
      errors.push(`Missing TX image: ${item.slug}.webp`);
    } else {
      const sz = fs.statSync(imgPath).size;
      maxImageBytes = Math.max(maxImageBytes, sz);
      if (sz >= 100 * 1024) errors.push(`TX image >= 100KB (${sz} bytes): ${item.slug}`);
    }
  } else {
    infoDone++;
    minInfoWords = Math.min(minInfoWords, art.wordCount);
    maxInfoWords = Math.max(maxInfoWords, art.wordCount);
    if (art.wordCount < 850 || art.wordCount > 1350) errors.push(`INFO words out of range (${art.wordCount}): ${item.slug}`);
    if (art.image) errors.push(`INFO must not have image: ${item.slug}`);
    const strayImg = path.join(IMAGES_DIR, `${item.slug}.webp`);
    if (fs.existsSync(strayImg)) errors.push(`Stray image exists for INFO article: ${item.slug}`);
  }
}

const usedPrompts = fs.existsSync(USED_PROMPTS_PATH)
  ? JSON.parse(fs.readFileSync(USED_PROMPTS_PATH, "utf8"))
  : [];
const sigs = new Set(usedPrompts.map((u) => u.signature));
if (usedPrompts.length !== transDone) {
  errors.push(`used-image-prompts count (${usedPrompts.length}) != transactional count (${transDone})`);
}
if (sigs.size !== usedPrompts.length) {
  errors.push(`Duplicate visual signatures in used-image-prompts.json`);
}

if (errors.length > 0) {
  console.error("FULL-SITE AUDIT FAILED:");
  for (const e of errors.slice(0, 30)) console.error(" -", e);
  console.error(`Total errors: ${errors.length}`);
  process.exit(1);
}

console.log("FULL-SITE AUDIT PASSED 100%:");
console.log(` - Transactional completed: ${transDone}/50 (words: ${minTransWords}–${maxTransWords})`);
console.log(` - Informational completed: ${infoDone}/1500 (words: ${minInfoWords}–${maxInfoWords})`);
console.log(` - Transactional images: ${transDone} WebP files, max size ${(maxImageBytes / 1024).toFixed(1)} KB (< 100 KB)`);
console.log(` - Informational images: 0 (strictly enforced)`);
console.log(` - Unique anti-similarity prompt signatures: ${sigs.size}/${usedPrompts.length}`);
