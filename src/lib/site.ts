export const SITE_DOMAIN = "BirdSeedBudget.com";
export const SITE_NAME = "BirdSeedBudget";
export const SITE_URL = "https://birdseedbudget.com";
export const SITE_TAGLINE =
  "Compare Bird Seed Bags by Weight, Price & Feeder Duration — Cut Annual Waste";
export const ADSENSE_CLIENT = "ca-pub-1070738569472471";

export const LEGAL_OWNER = {
  name: "CARLOS EDEN LINGAN BORJA",
  location: "Lima, Peru",
  email: "info@charlielingan.com",
};

export interface ClusterMeta {
  slug: string;
  name: string;
  shortName: string;
  description: string;
  transactionalTarget: number;
  informationalTarget: number;
}

export const CLUSTERS: ClusterMeta[] = [
  {
    slug: "seed-mixes-bag-economics",
    name: "Bird Seed Mixes & Bag Cost Comparisons",
    shortName: "Seed Mixes & Bags",
    description:
      "Compare black oil sunflower, hulled chips, safflower, Nyjer, suet, and bulk 20–50 lb bags by edible yield, hull waste, and real annual cost.",
    transactionalTarget: 12,
    informationalTarget: 220,
  },
  {
    slug: "feeder-consumption-tracking",
    name: "Feeder Consumption Logging & Cost Math",
    shortName: "Consumption Logging",
    description:
      "Track daily ounce depletion, convert quart/cup feeder capacity to pounds, and project exact monthly and yearly backyard feeding budgets.",
    transactionalTarget: 3,
    informationalTarget: 200,
  },
  {
    slug: "seed-waste-reduction",
    name: "Seed Waste, Hull Mess & Spillage Control",
    shortName: "Waste Reduction",
    description:
      "Stop billing sweep-out, filler rejection, rain clumping, and lawn sprouting so more of every bird seed bag reaches songbirds.",
    transactionalTarget: 4,
    informationalTarget: 200,
  },
  {
    slug: "squirrel-proof-feeders",
    name: "Squirrel-Proof & Weight-Activated Feeders",
    shortName: "Squirrel-Proof Feeders",
    description:
      "Weight-activated tubes, spring-loaded hoppers, and metal caged feeders evaluated by payback period against weekly squirrel seed theft.",
    transactionalTarget: 10,
    informationalTarget: 170,
  },
  {
    slug: "seed-catcher-trays-baffles",
    name: "Seed Catcher Trays, Hoops & Pole Baffles",
    shortName: "Trays & Baffles",
    description:
      "Under-feeder catcher trays, hanging mesh hoops, and wrap-around pole baffles that salvage dropped seed and protect patios and lawns.",
    transactionalTarget: 7,
    informationalTarget: 140,
  },
  {
    slug: "seed-storage-containers",
    name: "Airtight Bird Seed Storage Bins & Scoops",
    shortName: "Seed Storage",
    description:
      "Galvanized rodent-proof cans, screw-top Vittles Vaults, and pour-spout bins that prevent pantry moths, mice, and oil rancidity in bulk bags.",
    transactionalTarget: 7,
    informationalTarget: 140,
  },
  {
    slug: "species-feeding-budgets",
    name: "Species-Specific Bird Feeding Budgets",
    shortName: "Species Budgets",
    description:
      "Calculate real monthly feeding costs for cardinals, goldfinches, chickadees, and woodpeckers while discouraging bully starlings and house sparrows.",
    transactionalTarget: 3,
    informationalTarget: 150,
  },
  {
    slug: "seasonal-regional-feeding",
    name: "Seasonal & Climate Bird Feeding Economics",
    shortName: "Seasonal Budgets",
    description:
      "Plan for winter calorie spikes, migration surges, and humid-summer spoilage thresholds across North American climate zones.",
    transactionalTarget: 2,
    informationalTarget: 140,
  },
  {
    slug: "multi-feeder-station-planning",
    name: "Multi-Feeder Yard Expansion & Layout Math",
    shortName: "Multi-Feeder Math",
    description:
      "Model exact monthly and annual cost deltas before adding a second or third feeder, pairing specialty tubes, or spacing stations across your yard.",
    transactionalTarget: 2,
    informationalTarget: 140,
  },
];

export function getClusterMeta(slug: string): ClusterMeta | undefined {
  return CLUSTERS.find((c) => c.slug === slug);
}
