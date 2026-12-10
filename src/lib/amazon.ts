export const AMAZON_TAG_US = "birdseedbudget-20";
export const AMAZON_TAG_ES = "birdseedbudget-21";

export type AmazonStoreRegion = "US" | "ES";

export interface AmazonProductRecommendation {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  features: string[];
  cluster: string;
  asinUS?: string;
  asinES?: string;
  queryUS: string;
  queryES: string;
  ctaLabel: string;
  priceRange?: string;
}

/**
 * Generates an official Amazon Associates link with automatic geolocation store support:
 * - USA & Americas (US): amazon.com with tag=birdseedbudget-20
 * - Spain & Europe (ES): amazon.es with tag=birdseedbudget-21
 */
export function buildAmazonUrl(
  product: Pick<AmazonProductRecommendation, "asinUS" | "asinES" | "queryUS" | "queryES">,
  region: AmazonStoreRegion
): string {
  if (region === "ES") {
    if (product.asinES) {
      return `https://www.amazon.es/dp/${product.asinES}?tag=${AMAZON_TAG_ES}`;
    }
    const q = encodeURIComponent(product.queryES);
    return `https://www.amazon.es/s?k=${q}&tag=${AMAZON_TAG_ES}`;
  }

  if (product.asinUS) {
    return `https://www.amazon.com/dp/${product.asinUS}?tag=${AMAZON_TAG_US}`;
  }
  const q = encodeURIComponent(product.queryUS);
  return `https://www.amazon.com/s?k=${q}&tag=${AMAZON_TAG_US}`;
}

export function buildAmazonSearchUrl(query: string, region: AmazonStoreRegion): string {
  const q = encodeURIComponent(query);
  if (region === "ES") {
    return `https://www.amazon.es/s?k=${q}&tag=${AMAZON_TAG_ES}`;
  }
  return `https://www.amazon.com/s?k=${q}&tag=${AMAZON_TAG_US}`;
}

/**
 * Detects whether the user is browsing from Spain/Europe or US/Americas.
 * SSR fallback is "US" since BirdSeedBudget.com targets English-speaking birders.
 */
export function detectUserAmazonRegion(): AmazonStoreRegion {
  if (typeof window === "undefined") {
    return "US";
  }
  try {
    const saved = window.localStorage.getItem("bsb_amazon_region");
    if (saved === "US" || saved === "ES") return saved;
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    const lang = (navigator.language || "").toLowerCase();
    if (tz.startsWith("Europe/Madrid") || tz.startsWith("Atlantic/Canary") || lang === "es-es") {
      return "ES";
    }
    return "US";
  } catch {
    return "US";
  }
}

export const CLUSTER_PRODUCT_DEFAULTS: Record<string, AmazonProductRecommendation> = {
  "seed-mixes-bag-economics": {
    id: "bsb-seed-default",
    badge: "Best Edible Yield",
    title: "Wagner's Black Oil Sunflower Wild Bird Food (40 lb Bulk Bag)",
    subtitle: "High-fat, thin-shelled single-ingredient seed with zero filler milo waste",
    features: [
      "Attracts cardinals, chickadees, nuthatches, finches, and titmice year-round",
      "Thin shells split cleanly—eliminates the 35–45% sweep-out of cheap grocery mixes",
      "Bulk 40 lb bag cuts cost per edible pound by 28–38% vs. 5–10 lb bags",
    ],
    cluster: "seed-mixes-bag-economics",
    queryUS: "Wagners Black Oil Sunflower Wild Bird Seed 40 lb",
    queryES: "pipas girasol negro pajaros silvestres saco 15 kg",
    ctaLabel: "Check Black Oil Sunflower on Amazon",
    priceRange: "$26–$38",
  },
  "feeder-consumption-tracking": {
    id: "bsb-track-default",
    badge: "Precision Logging",
    title: "Digital Hanging Seed Scale + Heavy-Duty 4-Cup Measuring Scoop",
    subtitle: "Log exact ounce depletion per refill to calculate true monthly and annual spend",
    features: [
      "Measures feeder fill weight down to 0.1 oz before and after weekly cycles",
      "Wide-mouth aluminum scoop eliminates pouring spills around narrow tube collars",
      "Helps pinpoint seasonal spikes and quantify 2nd-feeder cost changes accurately",
    ],
    cluster: "feeder-consumption-tracking",
    queryUS: "digital hanging luggage scale bird seed scoop measuring cup",
    queryES: "bascula digital colgar pala medidora semillas pajaros",
    ctaLabel: "Check Scales & Scoops on Amazon",
    priceRange: "$14–$24",
  },
  "seed-waste-reduction": {
    id: "bsb-waste-default",
    badge: "Zero-Hull Patio Pick",
    title: "Lyric Delite / Kaytee Waste-Free Hulled Sunflower & Nut Blend (20 lb)",
    subtitle: "100% edible shell-free kernels that eliminate sprouting weeds and patio cleanup",
    features: [
      "Zero hulls left on decks, balconies, or flowerbeds beneath the feeder",
      "Every ounce paid for is edible calories—no red milo or cracked corn fillers",
      "Pairs cleanly with small-port tube feeders and rain domes to stop clumping",
    ],
    cluster: "seed-waste-reduction",
    queryUS: "Lyric Delite No Waste Wild Bird Seed Mix 20 lb hulled sunflower",
    queryES: "semillas pajaros silvestres sin cascara sin desperdicio",
    ctaLabel: "Check No-Mess Seed on Amazon",
    priceRange: "$32–$46",
  },
  "squirrel-proof-feeders": {
    id: "bsb-squirrel-default",
    badge: "Top Squirrel Payback",
    title: "Brome Squirrel Buster Plus Weight-Activated Bird Feeder (5.1 lb)",
    subtitle: "Adjustable weight-sensitive shroud closes ports instantly under squirrel weight",
    features: [
      "Stops gray squirrels from draining 3–5 lb of sunflower seed per week",
      "Chew-proof metal shroud, cardinal ring, and lifetime parts support",
      "Often pays for itself in saved seed within 4 to 6 months in active yards",
    ],
    cluster: "squirrel-proof-feeders",
    queryUS: "Brome Squirrel Buster Plus Wild Bird Feeder",
    queryES: "comedero pajaros silvestres antiardillas metalico peso",
    ctaLabel: "Check Squirrel-Proof Feeders on Amazon",
    priceRange: "$75–$99",
  },
  "seed-catcher-trays-baffles": {
    id: "bsb-tray-default",
    badge: "Spill & Pest Guard",
    title: "Hanging Mesh Seed Catcher Hoop + 18-Inch Wrap-Around Torpedo Pole Baffle",
    subtitle: "Captures kicked-out kernels mid-air while blocking climbing squirrels from below",
    features: [
      "Fiberglass drainage mesh keeps salvaged seed dry instead of molding in rain",
      "18-inch black powder-coated steel pole baffle stops squirrels on 1-inch poles",
      "Cuts lawn clean-up and ground-rodent attraction beneath high-traffic stations",
    ],
    cluster: "seed-catcher-trays-baffles",
    queryUS: "bird feeder seed catcher hoop tray and 18 inch wrap around pole baffle",
    queryES: "bandeja recolectora semillas comedero pajaros deflector ardillas",
    ctaLabel: "Check Trays & Baffles on Amazon",
    priceRange: "$22–$42",
  },
  "seed-storage-containers": {
    id: "bsb-storage-default",
    badge: "Rodent & Moth Proof",
    title: "Behrens 20-Gallon Galvanized Steel Locking-Lid Can / Vittles Vault 40 lb",
    subtitle: "Chew-proof metal or gasketed screw-top storage built for 40–50 lb bulk seed bags",
    features: [
      "Locks out garage mice, chipmunks, raccoons, and Indian meal moths",
      "Airtight moisture barrier preserves high-oil sunflower freshness for months",
      "Enables buying 40 lb bulk bags safely without losing half the bag to pests",
    ],
    cluster: "seed-storage-containers",
    queryUS: "Vittles Vault 40 lb airtight bird seed storage container galvanized steel can",
    queryES: "contenedor hermetico metalico guardar semillas pajaros 20 kg",
    ctaLabel: "Check Storage Bins on Amazon",
    priceRange: "$35–$58",
  },
  "species-feeding-budgets": {
    id: "bsb-species-default",
    badge: "Species Targeted",
    title: "Safflower Wild Bird Seed (20 lb) + Micro-Mesh Nyjer Goldfinch Feeder",
    subtitle: "Attract cardinals and goldfinches while discouraging starlings and grackles",
    features: [
      "Bitter-tasting white safflower shells are loved by cardinals but avoided by squirrels",
      "Fine-mesh Nyjer tube feeds goldfinches slowly at a fraction of hopper seed volume",
      "Prevents bully flocks from doubling your monthly backyard bird seed bill",
    ],
    cluster: "species-feeding-budgets",
    queryUS: "safflower wild bird seed 20 lb cardinal nyjer finch tube feeder",
    queryES: "semillas cartamo cardenales comedero jilgueros malla fina",
    ctaLabel: "Check Species Gear on Amazon",
    priceRange: "$24–$44",
  },
  "seasonal-regional-feeding": {
    id: "bsb-seasonal-default",
    badge: "4-Season Efficiency",
    title: "High-Fat No-Melt Suet Cakes (12-Pack) + Weather-Guard Feeder Dome",
    subtitle: "Deliver dense winter calories per dollar and shield summer seed from rain",
    features: [
      "No-melt suet packs deliver concentrated winter energy at under $1.25 per cake",
      "Clear polycarbonate rain dome prevents wet seed clumping and mold waste",
      "Stabilizes annual feeding costs across freezing winters and humid summers",
    ],
    cluster: "seasonal-regional-feeding",
    queryUS: "no melt wild bird suet cakes 12 pack clear weather guard baffle dome",
    queryES: "bolas grasa sebo pajaros silvestres invierno cupula lluvia comedero",
    ctaLabel: "Check Seasonal Gear on Amazon",
    priceRange: "$18–$34",
  },
  "multi-feeder-station-planning": {
    id: "bsb-multi-default",
    badge: "2nd Feeder Upgrade",
    title: "Heavy-Duty Multi-Arm Bird Feeding Station Pole Kit with Stabilizer Base",
    subtitle: "Add a specialized 2nd or 3rd feeder cleanly with baffle-ready pole clearance",
    features: [
      "Separates sunflower hopper, Nyjer finch tube, and suet cage on one baffled pole",
      "5-prong base anchors securely in soft lawn soil without leaning in wind",
      "Lets you expand species diversity while controlling total monthly seed spend",
    ],
    cluster: "multi-feeder-station-planning",
    queryUS: "heavy duty bird feeding station pole kit multi arm squirrel baffle",
    queryES: "estacion comederos pajaros jardin poste varios brazos resistente",
    ctaLabel: "Check Multi-Feeder Poles on Amazon",
    priceRange: "$42–$68",
  },
};

export function getDefaultProductForCluster(cluster: string): AmazonProductRecommendation {
  return CLUSTER_PRODUCT_DEFAULTS[cluster] || CLUSTER_PRODUCT_DEFAULTS["seed-mixes-bag-economics"];
}
