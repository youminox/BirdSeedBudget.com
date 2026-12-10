#!/usr/bin/env node
/**
 * Automated Realistic Image Pipeline (< 100 KB WebP) for BirdSeedBudget.com
 * STRICT RULE: ONLY runs for items with type === "transactional" and requiresImage === true.
 * Calls Supabase Edge Function `birdseedbudget-images` (gpt-image-2.5-flare, quality="low", output_format="webp"),
 * compresses with `sharp` strictly < 100 KB (< 102,400 bytes), and enforces anti-similarity in data/used-image-prompts.json.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const ENDPOINT = "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/birdseedbudget-images";
const TOKEN = "bsb-img-2026";
const MAX_BYTES = 100 * 1024; // 102,400 bytes strict ceiling (< 100 KB)

const OUT_DIR = path.join(ROOT, "public", "images", "articles");
const USED_PROMPTS_PATH = path.join(ROOT, "data", "used-image-prompts.json");
const SEO_PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(path.dirname(USED_PROMPTS_PATH), { recursive: true });

const CAMERA_ANGLES = [
  "35mm documentary eye-level shot across a sunlit suburban backyard garden",
  "50mm shallow depth-of-field close-up focusing on crisp wild bird seed and metal feeder hardware",
  "three-quarter wide angle showing a tidy cedar deck and pole-mounted feeding station",
  "diagonal candid framing from a backyard flagstone path toward a hanging bird feeder",
  "low-angle shot looking up past a sleek pole baffle toward a filled hopper feeder",
  "overhead 45-degree editorial flat-lay of seed scoop, kernels, and feeder gear on weathered wood",
  "40mm clean garage utility corner framing a galvanized rodent-proof seed storage station",
  "tight 85mm telephoto detail of natural seed textures and sturdy metal perches",
  "eye-level side profile of a multi-arm feeding station against soft evergreen shrubs",
  "natural 28mm wide backyard framing with morning dew on the lawn and clean patio stones",
];

const LIGHTINGS = [
  "soft golden morning sunlight filtering through maple leaves",
  "crisp neutral overcast daylight with gentle natural outdoor shadows",
  "warm late-afternoon sunbeams across cedar wood and green lawn",
  "bright clear midday shade beneath a backyard oak canopy",
  "cool crisp early-winter daylight with soft blue-gray skies",
  "balanced bright garage window daylight on matte steel surfaces",
  "soft post-rain daylight with rich saturated garden greens",
];

const SETTINGS = [
  "tidy North American suburban backyard with oak trees and mowed lawn",
  "clean cedar backyard deck overlooking perennial flowerbeds",
  "sunlit stone garden patio beside ornamental shrubs",
  "organized homeowner garage corner with wooden workbench and concrete floor",
  "quiet woodland-edge backyard with mature pines and split-rail fence",
  "compact townhouse balcony with clean railing and potted herbs",
  "backyard garden shed porch with neatly arranged birding gear",
  "frost-kissed late-autumn garden clearing with evergreens",
];

const PALETTES = [
  "forest emerald green, sunflower gold, weathered cedar, crisp stone",
  "matte charcoal, brushed galvanized steel, natural kraft tan, sage",
  "warm terracotta, deep pine green, rich sunflower black, cream",
  "slate blue-gray, natural walnut wood, golden ochre, soft ivory",
  "olive metal, warm copper accent, pale birch, bright foliage green",
  "gunmetal steel, warm sandstone, crisp white, dark chestnut",
];

const COMPOSITIONS = [
  "balanced rule-of-thirds hero subject with clean uncluttered background",
  "neatly staged comparison layout showing real outdoor scale",
  "authentic mid-refill moment with metal scoop and dry seed",
  "clean weather-protected installation showing sturdy hardware details",
  "tidy low-waste station highlighting spotless ground perimeter",
];

export function loadUsedPrompts() {
  if (!fs.existsSync(USED_PROMPTS_PATH)) return [];
  try {
    const raw = JSON.parse(fs.readFileSync(USED_PROMPTS_PATH, "utf8"));
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export function saveUsedPrompts(list) {
  fs.writeFileSync(USED_PROMPTS_PATH, JSON.stringify(list, null, 2) + "\n");
}

function pickUniqueCombo(item, usedList) {
  const usedSignatures = new Set(usedList.map((u) => u.signature));
  const totalCombos =
    CAMERA_ANGLES.length * LIGHTINGS.length * SETTINGS.length * PALETTES.length * COMPOSITIONS.length;

  for (let offset = 0; offset < totalCombos; offset++) {
    const idx = item.id * 7 + offset;
    const camera = CAMERA_ANGLES[idx % CAMERA_ANGLES.length];
    const lighting = LIGHTINGS[Math.floor(idx / CAMERA_ANGLES.length) % LIGHTINGS.length];
    const setting = SETTINGS[Math.floor(idx / (CAMERA_ANGLES.length * LIGHTINGS.length)) % SETTINGS.length];
    const palette =
      PALETTES[
        Math.floor(idx / (CAMERA_ANGLES.length * LIGHTINGS.length * SETTINGS.length)) % PALETTES.length
      ];
    const composition =
      COMPOSITIONS[
        Math.floor(
          idx / (CAMERA_ANGLES.length * LIGHTINGS.length * SETTINGS.length * PALETTES.length)
        ) % COMPOSITIONS.length
      ];
    const signature = `${camera}|${lighting}|${setting}|${palette}|${composition}`;
    if (!usedSignatures.has(signature)) {
      return { camera, lighting, setting, palette, composition, signature };
    }
  }
  return {
    camera: CAMERA_ANGLES[item.id % CAMERA_ANGLES.length],
    lighting: LIGHTINGS[item.id % LIGHTINGS.length],
    setting: SETTINGS[item.id % SETTINGS.length],
    palette: PALETTES[item.id % PALETTES.length],
    composition: COMPOSITIONS[item.id % COMPOSITIONS.length],
    signature: `unique-${item.id}-${Date.now()}`,
  };
}

async function compressUnder100KB(rawBuffer) {
  let width = 960;
  let quality = 76;
  let buf = await sharp(rawBuffer)
    .resize({ width, withoutEnlargement: true })
    .webp({ quality, effort: 5 })
    .toBuffer();

  while (buf.length >= MAX_BYTES && (quality > 34 || width > 640)) {
    if (quality > 44) {
      quality -= 8;
    } else {
      width = Math.max(640, Math.round(width * 0.85));
      quality = 66;
    }
    buf = await sharp(rawBuffer)
      .resize({ width, withoutEnlargement: true })
      .webp({ quality, effort: 6 })
      .toBuffer();
  }

  const meta = await sharp(buf).metadata();
  return {
    buffer: buf,
    width: meta.width || width,
    height: meta.height || Math.round(width * 0.667),
    bytes: buf.length,
  };
}

export async function generateTransactionalImage(item, usedList) {
  if (item.type !== "transactional" || !item.requiresImage) {
    throw new Error(`STRICT BLOCK: Refusing image generation for informational item: ${item.slug}`);
  }

  const outFile = path.join(OUT_DIR, `${item.slug}.webp`);
  if (fs.existsSync(outFile)) {
    const stat = fs.statSync(outFile);
    if (stat.size > 0 && stat.size < MAX_BYTES) {
      const meta = await sharp(outFile).metadata();
      return {
        slug: item.slug,
        path: `/images/articles/${item.slug}.webp`,
        width: meta.width || 960,
        height: meta.height || 640,
        bytes: stat.size,
        reused: true,
      };
    }
  }

  const combo = pickUniqueCombo(item, usedList);
  const subject = item.uniqueVisualBrief || `${item.amazonProductFocus} backyard birding setup`;
  const prompt = `${subject}, ${combo.composition}, ${combo.camera}, ${combo.lighting}, in a ${combo.setting}, color palette ${combo.palette}`;

  let lastErr = null;
  for (let attempt = 1; attempt <= 6; attempt++) {
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-bsb-token": TOKEN,
        },
        body: JSON.stringify({
          slug: item.slug,
          prompt,
          size: "landscape",
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok || !json.b64_json) {
        const msg = String(json.error || `HTTP ${res.status}`);
        if (res.status === 429 || /rate limit/i.test(msg)) {
          const delay = Math.min(20000, 3000 * attempt) + Math.floor(Math.random() * 800);
          await new Promise((r) => setTimeout(r, delay));
          lastErr = new Error(msg);
          continue;
        }
        throw new Error(msg);
      }

      const rawBuf = Buffer.from(json.b64_json, "base64");
      const optimized = await compressUnder100KB(rawBuf);
      if (optimized.bytes >= MAX_BYTES) {
        throw new Error(`Compressed image still >= 100KB (${optimized.bytes} bytes)`);
      }

      fs.writeFileSync(outFile, optimized.buffer);

      usedList.push({
        id: item.id,
        slug: item.slug,
        subject,
        action: combo.composition,
        setting: combo.setting,
        lighting: combo.lighting,
        palette: combo.palette,
        cameraAngle: combo.camera,
        signature: combo.signature,
        bytes: optimized.bytes,
        createdAt: new Date().toISOString(),
      });

      return {
        slug: item.slug,
        path: `/images/articles/${item.slug}.webp`,
        width: optimized.width,
        height: optimized.height,
        bytes: optimized.bytes,
        reused: false,
      };
    } catch (err) {
      lastErr = err;
      const delay = Math.min(20000, 2500 * attempt) + Math.floor(Math.random() * 800);
      await new Promise((r) => setTimeout(r, delay));
    }
  }

  throw new Error(`Failed generating image for ${item.slug}: ${lastErr?.message || lastErr}`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const slugArg = process.argv[2];
  if (!slugArg) {
    console.error("Usage: node scripts/generate-image.mjs <transactional-slug>");
    process.exit(1);
  }
  const lines = fs.readFileSync(SEO_PLAN_PATH, "utf8").split("\n").filter(Boolean);
  const plan = lines.map((l) => JSON.parse(l));
  const item = plan.find((p) => p.slug === slugArg);
  if (!item) {
    console.error("Slug not found in data/seo-plan.json:", slugArg);
    process.exit(1);
  }
  const usedList = loadUsedPrompts();
  generateTransactionalImage(item, usedList)
    .then((res) => {
      saveUsedPrompts(usedList);
      console.log("Generated:", res);
    })
    .catch((e) => {
      console.error(e);
      process.exit(1);
    });
}
