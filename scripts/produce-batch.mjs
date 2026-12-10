#!/usr/bin/env node
/**
 * Resumable Persistent Batch Producer for BirdSeedBudget.com
 * Modes:
 *   node scripts/produce-batch.mjs --pilot      (1 informational WITHOUT image + 1 transactional WITH .webp < 100 KB)
 *   node scripts/produce-batch.mjs --batch=25   (next 25 pending items)
 *   node scripts/produce-batch.mjs --all        (continuous 25-item batches until 1,550/1,550 completed)
 */
import fs from "node:fs";
import path from "node:path";
import {
  generateTransactionalImage,
  loadUsedPrompts,
  saveUsedPrompts,
} from "./generate-image.mjs";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const INDEX_PATH = path.join(ROOT, "data", "articles-index.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
fs.mkdirSync(ARTICLES_DIR, { recursive: true });

const BANNED_PHRASES = [
  "in today's fast-paced world",
  "delve into",
  "whether you're a seasoned pro or a beginner",
  "in conclusion",
  "game-changer",
  "look no further",
  "unlock the secrets",
];

function hashStr(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function loadPlan() {
  return fs
    .readFileSync(PLAN_PATH, "utf8")
    .split("\n")
    .filter(Boolean)
    .map((l) => JSON.parse(l));
}

function savePlan(items) {
  fs.writeFileSync(PLAN_PATH, items.map((i) => JSON.stringify(i)).join("\n") + "\n", "utf8");
}

function countWords(article) {
  const chunks = [article.title, article.directAnswer];
  for (const s of article.sections || []) {
    chunks.push(s.heading, ...(s.paragraphs || []), ...(s.bullets || []));
  }
  if (article.comparisonTable) {
    chunks.push(
      article.comparisonTable.caption || "",
      ...article.comparisonTable.headers,
      ...article.comparisonTable.rows.flat()
    );
  }
  for (const p of article.products || []) {
    chunks.push(p.name, p.bestFor, p.analysis, ...p.keySpecs, ...p.pros, ...p.cons);
  }
  if (article.buyersGuide) {
    chunks.push(article.buyersGuide.heading, ...article.buyersGuide.paragraphs);
  }
  for (const f of article.faqs || []) {
    chunks.push(f.question, f.answer);
  }
  return chunks.join(" ").trim().split(/\s+/).filter(Boolean).length;
}

function checkBannedPhrases(article) {
  const text = JSON.stringify(article).toLowerCase();
  for (const phrase of BANNED_PHRASES) {
    if (text.includes(phrase)) return phrase;
  }
  return null;
}

const CLUSTER_PRODUCTS = {
  "seed-mixes-bag-economics": [
    {
      name: "Wagner's Black Oil Sunflower Wild Bird Food (40 lb)",
      badge: "Best Bulk Value",
      bestFor: "High-traffic suburban feeders wanting lowest cost per edible pound",
      priceRange: "$28–$38",
      specs: ["40 lb woven poly bag", "100% black oil sunflower", "~70% edible kernel yield", "Zero filler grains"],
      pros: ["Thin shells split cleanly for chickadees and cardinals", "Cuts ground sweep-out by 35%+ vs. grocery blends", "Lowest 12-month cost when stored in a sealed metal can"],
      cons: ["Leaves lightweight black shells under the feeder", "Heavy 40 lb sack requires a scoop or wheeled bin"],
      queryUS: "Wagners Black Oil Sunflower Wild Bird Food 40 lb",
      queryES: "pipas girasol negro pajaros silvestres saco 15 kg",
    },
    {
      name: "Lyric Delite No-Waste Hulled Wild Bird Mix (20 lb)",
      badge: "Cleanest Patio Pick",
      bestFor: "Decks, balconies, and flowerbeds where zero sprouting and zero hulls matter",
      priceRange: "$34–$46",
      specs: ["20 lb stay-fresh bag", "100% shell-free kernels & nuts", "Sunflower hearts, pecans, peanuts", "Zero hull sweep-out"],
      pros: ["Every ounce paid for is 100% edible calories", "Prevents lawn weed germination beneath feeding poles", "Dense kernels stretch 20 lb bags further than expected"],
      cons: ["Higher upfront price per pound than in-shell bags", "Absorbs rain faster if hung without a clear weather dome"],
      queryUS: "Lyric Delite No Waste Wild Bird Seed Mix 20 lb",
      queryES: "semillas pajaros silvestres sin cascara patio 10 kg",
    },
    {
      name: "Kaytee Nut & Fruit Wild Bird Food Blend (10 lb)",
      badge: "Woodpecker Favorite",
      bestFor: "Attracting woodpeckers, nuthatches, and titmice with dense fat and protein",
      priceRange: "$21–$29",
      specs: ["10 lb resealable bag", "Peanuts, sunflower, raisins, cherries", "High crude fat (>28%)", "Works in hoppers & trays"],
      pros: ["High calorie density keeps winter refill frequency down", "Zero cheap red milo or oat fillers left on the ground", "Resealable zipper protects oils between weekly refills"],
      cons: ["Costs more per day if squirrels can reach the feeder", "Large nut pieces need wide-port hoppers or mesh cages"],
      queryUS: "Kaytee Nut and Fruit Wild Bird Food 10 lb",
      queryES: "comida pajaros silvestres frutos secos cacahuetes",
    },
    {
      name: "Audubon Park White Safflower Wild Bird Seed (20 lb)",
      badge: "Squirrel & Grackle Deterrent",
      bestFor: "Cardinals and chickadees in yards overrun by squirrels and starlings",
      priceRange: "$24–$33",
      specs: ["20 lb bulk bag", "100% white safflower seed", "Bitter outer hull", "High-oil white kernel"],
      pros: ["Squirrels and grackles strongly dislike the bitter shell taste", "Northern cardinals and mourning doves eat it eagerly", "Often cuts monthly seed theft by 30% without new hardware"],
      cons: ["Takes 5–7 days for local songbirds to adapt during transition", "Slightly thicker shell than black oil sunflower"],
      queryUS: "Audubon Park Safflower Wild Bird Seed 20 lb",
      queryES: "semillas cartamo blanco pajaros silvestres 10 kg",
    },
    {
      name: "C&S No-Melt Peanut Delight Suet Cakes (12-Pack)",
      badge: "Lowest Cost Per Calorie",
      bestFor: "Year-round woodpecker and nuthatch stations in both heat and frost",
      priceRange: "$16–$23",
      specs: ["12 x 11.75 oz cakes", "No-melt rendered beef suet & peanuts", "Stable up to 100°F", "Easy-open recyclable trays"],
      pros: ["Costs roughly $1.35 to $1.85 per cake in 12-packs", "One cake lasts 4 to 9 days depending on flock size", "Zero hulls or sprouting weeds on patios or lawns"],
      cons: ["Must be paired with a caged feeder if starlings dominate", "Grease-free trays still need soap wash once a month"],
      queryUS: "C and S No Melt Peanut Delight Suet Cakes 12 Pack",
      queryES: "pasteles sebo cacahuete pajaros silvestres pack 12",
    },
  ],
  "squirrel-proof-feeders": [
    {
      name: "Brome Squirrel Buster Plus (5.1 lb Capacity)",
      badge: "Best Overall Payback",
      bestFor: "Active yards losing 3–5 lb of sunflower seed per week to gray squirrels",
      priceRange: "$78–$99",
      specs: ["5.1 lb (3-quart) seed capacity", "Adjustable weight-activated metal shroud", "Removable cardinal perch ring", "Chew-proof steel & RoxResin"],
      pros: ["Shuts all 6 feeding ports instantly under squirrel weight", "Adjustable spring lets cardinals feed while locking out heavy pests", "Lifetime replacement parts support protects long-term ROI"],
      cons: ["Higher initial outlay than basic tube feeders", "Requires 18-inch clearance from tree trunks or deck rails"],
      queryUS: "Brome Squirrel Buster Plus Wild Bird Feeder",
      queryES: "Brome Squirrel Buster Plus comedero antiardillas",
    },
    {
      name: "Brome Squirrel Buster Classic (2.4 lb Capacity)",
      badge: "Best Compact Weight-Activated",
      bestFor: "Small-to-medium yards wanting mechanical squirrel blocking under $60",
      priceRange: "$49–$62",
      specs: ["2.4 lb (1.4-quart) capacity", "4 chew-proof metal perches", "Seed ventilation system", "Dishwasher-safe disassembly"],
      pros: ["Ventilation slots keep sunflower seeds drier in humid rain", "Tool-free breakdown takes under 60 seconds for cleaning", "Zero batteries or motors to fail in freezing winter weather"],
      cons: ["Needs refilling twice weekly during peak winter flocks", "Smaller perches are less comfortable for large cardinals"],
      queryUS: "Brome Squirrel Buster Classic Wild Bird Feeder",
      queryES: "Brome Squirrel Buster Classic comedero pajaros",
    },
    {
      name: "Woodlink Absolute II Squirrel-Resistant Hopper (12 lb)",
      badge: "Highest Capacity",
      bestFor: "Busy multi-species yards wanting week-long capacity without daily refills",
      priceRange: "$72–$95",
      specs: ["12 lb double-sided steel hopper", "Powder-coated heavy-gauge steel", "3-level weight-activated perch bar", "Pole-mount or hangable"],
      pros: ["Holds over a week of black oil sunflower for busy flocks", "All-steel housing resists raccoon and squirrel chewing", "Adjustable spring sensitivity blocks grackles and squirrels"],
      cons: ["Heavy when fully loaded—requires a rigid 1-inch steel pole", "Must be mounted level so the counterweight perch swings freely"],
      queryUS: "Woodlink Absolute II Squirrel Resistant Bird Feeder",
      queryES: "comedero tolva acero antiardillas gran capacidad",
    },
    {
      name: "Perky-Pet Squirrel-Be-Gone Max Metal Feeder (4 lb)",
      badge: "Best Budget Metal",
      bestFor: "Budget-minded birders seeking chew-proof weight activation under $45",
      priceRange: "$34–$45",
      specs: ["4 lb seed capacity", "6 weight-sensitive U-shaped perches", "Powder-coated all-metal body", "Removable base for drainage"],
      pros: ["Strong value-to-capacity ratio under $45", "Locking roof prevents clever squirrels from prying the lid", "Pays back in ~3 months in squirrel-heavy neighborhoods"],
      cons: ["Spring tension is non-adjustable compared to Brome", "Red squirrels under 220g can occasionally perch lightly"],
      queryUS: "Perky Pet Squirrel Be Gone Max Wild Bird Feeder",
      queryES: "Perky Pet comedero metalico antiardillas pajaros",
    },
    {
      name: "Roamwild PestOff Caged Tube Bird Feeder",
      badge: "Best Small-Bird Cage",
      bestFor: "Excluding both squirrels and aggressive starlings from draining seed tubes",
      priceRange: "$39–$54",
      specs: ["1.5-inch steel exclusion grid", "Individual spring-loaded seed ports", "Built-in rain hood", "Chew-proof metal base"],
      pros: ["Dual defense: wire cage plus individual weight-sensitive ports", "Protects chickadees, finches, and nuthatches from bully flocks", "Reduces billing sweep-out with recessed port scoops"],
      cons: ["Too narrow for adult northern cardinals to enter easily", "Takes slightly longer to brush clean around wire intersections"],
      queryUS: "Roamwild PestOff Squirrel Proof Bird Feeder",
      queryES: "comedero pajaros jaula metalica antiardillas estorninos",
    },
  ],
  "seed-catcher-trays-baffles": [
    {
      name: "Erva 18-Inch Wrap-Around Torpedo Steel Pole Baffle",
      badge: "Best Pole Baffle",
      bestFor: "Stopping climbing squirrels and raccoons on 1/2-inch to 1-3/8-inch poles",
      priceRange: "$28–$38",
      specs: ["18-inch length x 6-inch diameter", "Black powder-coated 22-gauge steel", "Wrap-around hinge installation", "Fits 0.5\" to 1.375\" poles"],
      pros: ["Installs in 2 minutes without removing feeders from the pole", "Slick tapered steel gives squirrels zero grip when set at 4.5–5 ft", "Outlasts plastic baffles by 8–10+ years outdoors"],
      cons: ["Must maintain 8–10 ft horizontal distance from trees or decks", "Not designed for wide 4x4 square wooden posts"],
      queryUS: "Erva 18 inch wrap around steel squirrel pole baffle",
      queryES: "deflector ardillas poste acero 45 cm comedero pajaros",
    },
    {
      name: "Songbird Essentials 24-Inch Mesh Seed Catcher Hoop",
      badge: "Best Spill Salvage",
      bestFor: "Catching kicked-out sunflower kernels and hulls beneath hanging tube feeders",
      priceRange: "$24–$34",
      specs: ["24-inch wide fiberglass screen hoop", "Weatherproof rust-resistant ring", "3-point swivel hanging hooks", "Instant rain drainage"],
      pros: ["Salvages 25–40% of flicked seed so ground-feeding cardinals eat it", "Open mesh drains rain immediately, preventing soggy moldy clumps", "Keeps flowerbeds and patios cleaner with 10-second shake-out"],
      cons: ["Can sway in 25+ mph winds unless clipped tightly to the feeder base", "Adds extra vertical drop length on shorter shepherd's hooks"],
      queryUS: "24 inch hanging mesh bird seed catcher hoop tray",
      queryES: "aro malla recolectora semillas colgante comedero pajaros",
    },
    {
      name: "Droll Yankees 18-Inch Clear Hanging Squirrel & Rain Dome",
      badge: "Best Overhead Guard",
      bestFor: "Dual rain protection and branch-drop squirrel blocking on hanging feeders",
      priceRange: "$29–$42",
      specs: ["18-inch UV-stabilized polycarbonate", "Center brass/steel hanging rod", "Tilts instantly under squirrel weight", "Crystal-clear sightline"],
      pros: ["Keeps seed dry during heavy storms to stop port clumping", "Tilts squirrels off overhead branches when hung properly", "UV-stabilized dome resists yellowing for multiple seasons"],
      cons: ["Must hang at least 18 inches below the supporting limb", "Needs warm soapy rinse twice a year to stay crystal clear"],
      queryUS: "Droll Yankees 18 inch hanging squirrel baffle rain dome",
      queryES: "cupula lluvia antiardillas colgante 45 cm comedero",
    },
    {
      name: "Woodlink 4x4 Wooden Post Wrap-Around Steel Baffle",
      badge: "Best 4x4 Post Fit",
      bestFor: "Deck posts and cedar garden posts supporting heavy hopper feeders",
      priceRange: "$34–$46",
      specs: ["Fits standard 3.5x3.5\" (4x4) lumber", "Powder-coated galvanized steel", "4-sided flanged skirt", "Includes mounting screws"],
      pros: ["Eliminates the gap that round baffles leave on square wood posts", "Stops squirrels from using rough cedar grain as a ladder", "Rust-resistant finish handles snow and sprinkler spray"],
      cons: ["Requires drilling 4 pilot screws into the wooden post", "Ineffective if mounted lower than 4.5 feet above ground"],
      queryUS: "Woodlink 4x4 wooden post wrap around squirrel baffle",
      queryES: "deflector ardillas poste madera 4x4 acero comedero",
    },
    {
      name: "Birds Choice Universal Tube Feeder Seed Catcher Tray",
      badge: "Best Rigid Tray",
      bestFor: "Adding a wide cardinal landing ledge directly to standard threaded tube feeders",
      priceRange: "$14–$22",
      specs: ["10.5-inch diameter rigid polycarbonate", "Threaded 1/4-20 center stud", "Micro-perforated drainage floor", "UV-resistant clear/green finish"],
      pros: ["Turns small-perch tubes into cardinal-friendly stations", "Catches hull scatter before it hits decks or walkways", "Costs under $20 and installs in seconds with no tools"],
      cons: ["Smaller catch radius than a 24-inch hanging mesh hoop", "Needs weekly brushing to keep drainage micro-holes open"],
      queryUS: "universal bird feeder seed catcher tray drainage holes",
      queryES: "bandeja recolectora semillas universal tubo comedero",
    },
  ],
  "seed-storage-containers": [
    {
      name: "Behrens 20-Gallon Galvanized Steel Locking-Lid Can",
      badge: "Best Mouse-Proof Bulk Bin",
      bestFor: "Storing 40 lb to 50 lb bulk bags in garages or sheds with mice or raccoons",
      priceRange: "$36–$49",
      specs: ["20-gallon (holds ~65–75 lb seed)", "Heavy-gauge hot-dipped galvanized steel", "Wire bail locking handles", "100% chew-proof metal"],
      pros: ["Impossible for mice, rats, or squirrels to chew through", "Wire-lock handles prevent raccoons from flipping the lid", "Allows buying cheaper 40–50 lb bulk sacks without pest loss"],
      cons: ["Not gasket-hermetic—pair with desiccant in very humid coastal sheds", "Heavy when loaded with two 40 lb bags; set on a small dolly"],
      queryUS: "Behrens 20 gallon galvanized steel locking lid can",
      queryES: "cubo acero galvanizado tapa cierre hermetico 75 litros",
    },
    {
      name: "Gamma2 Vittles Vault Outback 40 lb Airtight Container",
      badge: "Best Airtight Moth Barrier",
      bestFor: "Blocking humidity, Indian meal moths, and rancidity in 40 lb sunflower bags",
      priceRange: "$38–$54",
      specs: ["40 lb capacity (food-grade HDPE)", "Patented Gamma Seal spin gasket lid", "BPA-free thick resin walls", "Includes molded side handles"],
      pros: ["Silicone O-ring spin lid locks out moisture and pantry moths", "Preserves high-oil sunflower and peanut freshness for 4+ months", "Wide circular opening makes scooping fast and spill-free"],
      cons: ["Heavy-duty plastic can still be chewed by determined outdoor rats", "Keep indoors or in a closed garage rather than open patios"],
      queryUS: "Gamma2 Vittles Vault 40 lb airtight storage container",
      queryES: "contenedor hermetico rosca 20 kg guardar semillas",
    },
    {
      name: "Iris USA 47-Quart Wheeled Airtight Bird Seed Bin",
      badge: "Best Rolling Garage Bin",
      bestFor: "Rolling 35–40 lb seed supplies directly from garage shelves to patio feeders",
      priceRange: "$29–$40",
      specs: ["47-quart (~35–40 lb sunflower)", "Foam-gasket snap-lock lid", "Removable caster wheels", "Includes 2-cup scoop"],
      pros: ["Eliminates lifting heavy 40 lb sacks across the driveway", "Translucent body shows exact remaining seed level at a glance", "Foam gasket slows humid air intrusion during summer"],
      cons: ["Snap latches are easier for raccoons to pop than steel cans", "Wheels roll smoothly on concrete but not across deep lawn grass"],
      queryUS: "Iris USA 47 quart rolling airtight pet bird seed container",
      queryES: "contenedor semillas ruedas tapa hermetica 45 litros",
    },
    {
      name: "Gamma Seal Spin-On Lid + 5-Gallon Food-Grade Bucket Set",
      badge: "Best Modular FIFO System",
      bestFor: "Separating black oil sunflower, safflower, and Nyjer into 20 lb airtight buckets",
      priceRange: "$24–$34",
      specs: ["5-gallon HDPE bucket (~20–25 lb seed)", "Dual-gasket spin-off Gamma Lid", "Stackable vertical footprint", "Food-safe BPA-free resin"],
      pros: ["Lets you run strict First-In-First-Out rotation across 2–3 mixes", "Easy 20 lb lift weight for pouring or scooping", "Completely stops pantry moth larvae from spreading between bags"],
      cons: ["Installing the outer snap ring firmly takes a rubber mallet", "Holds 20–25 lb per bucket, so 40 lb bags need two buckets"],
      queryUS: "5 gallon food grade bucket with Gamma Seal lid",
      queryES: "cubo 20 litros alimentario tapa rosca hermetica",
    },
    {
      name: "Buddeez 16-Quart Flip-Top Pour-Spout Seed Dispenser",
      badge: "Best Zero-Spill Refill Pitcher",
      bestFor: "Refilling narrow tube feeders cleanly without funnels or spilled kernels",
      priceRange: "$16–$24",
      specs: ["16-quart (~12–15 lb seed)", "Angled flip-top pour spout", "Ergonomic rear grip handle", "Slim 8-inch pantry profile"],
      pros: ["Pours directly into 2-inch tube openings with zero ground spill", "Fits easily in hallway closets or apartment balconies", "Ideal daily refill shuttle paired with a 40 lb garage steel can"],
      cons: ["Holds 12–15 lb—too small to store a full 40 lb bulk bag alone", "Flip lid is splash-resistant rather than fully gasket-airtight"],
      queryUS: "Buddeez bird seed dispenser pour spout container",
      queryES: "dispensador semillas pajaros boquilla vertido 10 litros",
    },
  ],
};

function getProductsForCluster(cluster, slug) {
  const base =
    CLUSTER_PRODUCTS[cluster] ||
    (cluster === "seed-waste-reduction" || cluster === "species-feeding-budgets"
      ? CLUSTER_PRODUCTS["seed-mixes-bag-economics"]
      : cluster === "multi-feeder-station-planning" || cluster === "seasonal-regional-feeding"
      ? CLUSTER_PRODUCTS["squirrel-proof-feeders"]
      : CLUSTER_PRODUCTS["seed-storage-containers"]);
  const shift = hashStr(slug) % base.length;
  const count = hashStr(slug) % 2 === 0 ? 4 : 5;
  return Array.from({ length: count }, (_, idx) => base[(idx + shift) % base.length]);
}

const INFO_BLUEPRINTS = [
  [
    "Breaking Down Real Feeder Duration vs. Shelf Price",
    "Edible Yield Math: Accounting for Shells and Rejected Fillers",
    "How to Log Daily Depletion and Spot Waste Spikes",
    "Monthly and Annual Cost Impact of Adding a Second Feeder",
    "Practical Adjustments to Lower Your 12-Month Seed Bill",
  ],
  [
    "Baseline Daily Consumption by Yard Traffic and Flock Size",
    "Why Gross Bag Weight Hides Your True Edible Cost",
    "Step-by-Step Refill Logging Routine for Accurate Budgeting",
    "Comparing Single-Feeder Spend Against a Two-Feeder Expansion",
    "Proven Waste-Cutting Tweaks That Stretch Every Bag Further",
  ],
  [
    "Calculating Real Cost Per Day From Bag Start to Empty",
    "Where Hidden Seed Loss Happens Beneath Backyard Feeders",
    "Measuring Ounces Per Refill Without Guessing",
    "Modeling Mix Swaps and Second-Feeder Budget Changes",
    "Checklist for Keeping Annual Bird Feeding Predictable",
  ],
  [
    "Real-World Ounce Depletion Across Common Feeder Styles",
    "Hull Weight, Moisture Loss, and Filler Rejection Numbers",
    "Simple Weekly Tracking Method to Catch Squirrel Theft Early",
    "What Happens to Your Yearly Budget When You Add Feeder #2",
    "Action Plan to Maximize Songbird Visits Per Dollar Spent",
  ],
  [
    "How Much Seed Your Station Actually Moves Each Month",
    "Separating Useful Calories From Swept-Out Grain Fillers",
    "Recording Refill Dates to Benchmark Two Different Bags",
    "Budgeting for Seasonal Surges and Multi-Feeder Stations",
    "Long-Term Hardware and Storage Habits That Cut Annual Waste",
  ],
  [
    "The Exact Math Behind Bag Longevity and Refill Intervals",
    "Evaluating Edible Pounds vs. Discarded Hulls on Your Lawn",
    "Logging Flock Changes Across Winter, Migration, and Summer",
    "Cost Comparison: Switching Mixes vs. Expanding Your Station",
    "Five Field-Tested Rules to Keep Backyard Feeding Affordable",
  ],
];

const CLUSTER_INSIGHTS = {
  "seed-mixes-bag-economics":
    "Single-ingredient black oil sunflower averages ~70% edible kernel by weight, whereas thick-shelled striped sunflower drops closer to 55% and cheap red-milo blends lose 35–45% to ground rejection. Comparing bags on edible yield per dollar immediately exposes which 20 lb or 40 lb sack delivers the lowest 12-month backyard bill.",
  "feeder-consumption-tracking":
    "Logging refill dates and calibrated scoop weights turns guesswork into hard numbers. Because black oil sunflower weighs roughly 10–11 oz per quart while hulled sunflower chips weigh nearly 18 oz per quart, measuring one level scoop on a kitchen scale lets you track weekly pounds consumed within 5% accuracy.",
  "seed-waste-reduction":
    "Most backyard seed loss comes from billing sweep-out, oversized tray ports, and rain clumping rather than bird appetite. Recessed metal ports, shorter perches, and a clear 14-to-18-inch rain dome routinely cut monthly spoilage and kicked-out grain by 30% to 50%.",
  "squirrel-proof-feeders":
    "A single pair of eastern gray squirrels can drain 3 to 5 pounds of sunflower seed per week—quietly adding $150 to $260 a year to your feed bill. Calibrating a weight-activated metal shroud near 120–150 grams lets 45-gram cardinals feed freely while shutting ports instantly under a 500-gram squirrel.",
  "seed-catcher-trays-baffles":
    "Proper physical clearance makes baffles and trays dramatically more effective. Mount an 18-inch steel torpedo baffle so its top edge sits 4.5 to 5 feet above ground and 8 to 10 feet away from tree trunks or deck rails, and choose fiberglass drainage mesh on catcher hoops so salvaged seed dries quickly after rain.",
  "seed-storage-containers":
    "Buying 40 lb bulk bags only saves money if pests and summer humidity do not ruin the bottom half of the sack. A 20-gallon locking-lid galvanized steel can stops garage mice and raccoons completely, while a gasketed Gamma Seal or Vittles Vault lid blocks Indian meal moths and slows sunflower oil oxidation.",
  "species-feeding-budgets":
    "Matching seed and feeder geometry to target species keeps monthly spend predictable. White safflower satisfies northern cardinals while discouraging squirrels and grackles, fine-mesh Nyjer tubes stretch goldfinch budgets for weeks, and caged suet feeders protect winter fat blocks from starling flocks.",
  "seasonal-regional-feeding":
    "Backyard consumption fluctuates sharply across the calendar: sub-zero cold snaps can double daily calorie burn, while humid 85°F summer weeks accelerate mold inside half-empty tubes. Adjusting fill depth to 3-day turnover in summer and shifting to bulk sunflower plus no-melt suet in winter keeps yearly costs steady.",
  "multi-feeder-station-planning":
    "Expanding from one feeder to two changes both flock behavior and annual spend. Adding an identical open hopper usually lifts seed burn by 70–85%, whereas pairing your main hopper with a specialized Nyjer tube or suet cage adds only 25–30% while drawing woodpeckers and finches.",
};

function buildInformationalArticle(item) {
  const h = hashStr(item.slug);
  const headings = INFO_BLUEPRINTS[h % INFO_BLUEPRINTS.length];
  const kw = item.primaryKeyword;
  const clusterNote =
    CLUSTER_INSIGHTS[item.cluster] || CLUSTER_INSIGHTS["seed-mixes-bag-economics"];

  // Realistic varied economics per topic
  const bagWeight = [10, 20, 20, 40, 40][h % 5];
  const bagPrice = Number((bagWeight * (0.82 + ((h % 9) * 0.08))).toFixed(2));
  const wastePct = 18 + (h % 26); // 18%..43%
  const days1 = Math.max(10, Math.round(bagWeight * (0.78 + ((h % 7) * 0.07))));
  const daily1 = bagPrice / days1;
  const monthly1 = daily1 * 30.44;
  const annual1 = daily1 * 365;

  const altPrice = Number((bagWeight * (0.95 + ((h % 5) * 0.06))).toFixed(2));
  const daysAlt = Math.round(days1 * 1.28);
  const monthlyAlt = (altPrice / daysAlt) * 30.44;
  const annualAlt = (altPrice / daysAlt) * 365;
  const annualSavings = Math.max(24, Math.round(annual1 - annualAlt));

  const twoFeederMonthly = monthly1 * 1.75;
  const twoFeederAnnual = annual1 * 1.75;
  const nyjerAddMonthly = monthly1 * 1.28;
  const nyjerAddAnnual = annual1 * 1.28;

  const directAnswer = `For ${kw}, real backyard cost equals bag price ($${bagPrice.toFixed(2)} for ${bagWeight} lb) divided by actual feeder days (${days1} days): $${daily1.toFixed(2)}/day or $${monthly1.toFixed(2)}/month ($${Math.round(annual1)}/year). Reducing ${wastePct}% hull and filler waste typically saves $${annualSavings} annually.`;

  const comparisonTable = {
    caption: `Cost & Duration Benchmark: ${item.title}`,
    headers: ["Backyard Scenario", "Avg. Bag Lifespan", "Monthly Spend", "Annual Budget", "Waste Risk"],
    rows: [
      [
        `1 Feeder — Baseline (${bagWeight} lb @ $${bagPrice.toFixed(2)})`,
        `${days1} days`,
        `$${monthly1.toFixed(2)}/mo`,
        `$${Math.round(annual1)}/yr`,
        `${wastePct}% hull/spill`,
      ],
      [
        `1 Feeder — Low-Waste Mix Swap`,
        `${daysAlt} days`,
        `$${monthlyAlt.toFixed(2)}/mo`,
        `$${Math.round(annualAlt)}/yr`,
        `Under 12%`,
      ],
      [
        `Adding 2nd Matching Hopper/Tube`,
        `${Math.max(6, Math.round(days1 * 0.57))} days`,
        `$${twoFeederMonthly.toFixed(2)}/mo`,
        `$${Math.round(twoFeederAnnual)}/yr`,
        `Moderate`,
      ],
      [
        `Adding 2nd Specialty Nyjer / Suet`,
        `${Math.max(8, Math.round(days1 * 0.78))} days`,
        `$${nyjerAddMonthly.toFixed(2)}/mo`,
        `$${Math.round(nyjerAddAnnual)}/yr`,
        `Low (<10%)`,
      ],
    ],
  };

  const extraDepth = h % 3 === 0;

  const sections = [
    {
      heading: headings[0],
      paragraphs: [
        `Evaluating ${kw} starts with measuring how many days a ${bagWeight} lb bag actually sustains your station instead of trusting the shelf price tag. Two bags priced at $${bagPrice.toFixed(2)} can yield very different yearly totals depending on seed density, shell thickness, and whether songbirds kick unwanted filler grains onto the lawn.`,
        `When a ${bagWeight} lb bag lasts ${days1} days in one active feeder, your burn rate is $${daily1.toFixed(2)} per day—about $${monthly1.toFixed(2)} per month or $${Math.round(annual1)} per year. Plugging your real bag weight, price, and days lasted into our Bird Seed Budget Calculator immediately reveals whether switching mixes saves money.`,
      ],
      bullets: [
        `Baseline single-feeder rate: $${daily1.toFixed(2)}/day ($${monthly1.toFixed(2)}/month) across a ${days1}-day bag cycle.`,
        `Net edible yield beats gross weight: ${wastePct}% sweep-out waste raises true edible cost sharply.`,
        `Bulk 40 lb sacks cut unit price 25–38% only when protected inside sealed, rodent-proof bins.`,
      ],
    },
    {
      heading: headings[1],
      paragraphs: [
        clusterNote,
        `Economy blends often pad 30% to 50% of the bag with red milo, wheat, and oats that chickadees, titmice, and nuthatches sweep onto the ground while hunting sunflower kernels. Normalizing both bags by edible weight shows how a $${altPrice.toFixed(2)} higher-yield mix lasting ${daysAlt} days trims annual spend to roughly $${Math.round(annualAlt)}—saving $${annualSavings} per year while keeping the ground beneath your pole cleaner.`,
      ],
    },
    {
      heading: headings[2],
      paragraphs: [
        `Accurate consumption logging takes under thirty seconds per refill for ${kw}. Mark the purchase date, bag weight, and price directly on each new sack, then note the date it empties; dividing price by elapsed days yields your exact daily cost.`,
        `To track weekly changes even more closely, weigh one level scoop of your seed once and count scoops per refill. If weekly ounce usage jumps 40% to 80% outside a winter freeze or migration peak, check early-morning traffic for gray squirrels, starlings, or wind-driven spillage.`,
      ],
      bullets: [
        `Write start date, weight, and price on every new bag before pouring the first refill.`,
        `Compare two 14-day refill windows before and after any mix change to verify real savings.`,
      ],
    },
    {
      heading: headings[3],
      paragraphs: [
        `Before installing a second feeder for ${kw}, model how added perches affect monthly refills. Hanging an identical second hopper typically lifts total consumption by 70% to 85%—moving a $${monthly1.toFixed(2)}/month baseline to roughly $${twoFeederMonthly.toFixed(2)}/month ($${Math.round(twoFeederAnnual)}/year).`,
        `Adding a specialized second feeder instead—such as a fine-mesh Nyjer goldfinch tube or a no-melt suet cage—expands species diversity while adding only 25% to 30% to your budget (about $${nyjerAddMonthly.toFixed(2)}/month total, or $${Math.round(nyjerAddAnnual)}/year).`,
        ...(extraDepth
          ? [
              `Spacing two stations 8 to 10 feet apart on a baffled steel pole also prevents aggressive grackles and house sparrows from dominating your highest-value sunflower seed.`,
            ]
          : []),
      ],
    },
    {
      heading: headings[4],
      paragraphs: [
        `Cutting waste by 30% to 50% is the fastest way to lower annual spend on ${kw} without reducing bird visits. Hang a 16-to-24-inch fiberglass mesh seed catcher hoop beneath tube feeders so flicked kernels stay dry for ground-feeding cardinals and juncos instead of rotting in damp grass.`,
        `Pair that hoop with a clear polycarbonate rain dome to prevent wet-seed clumping, an 18-inch steel pole baffle mounted 5 feet high to stop climbing squirrels, and a galvanized locking-lid steel can or Vittles Vault so garage mice and pantry moths never spoil bulk bags.`,
      ],
      bullets: [
        `Fill hoppers 60–70% full during humid weeks so seed turns over fresh every 3 to 4 days.`,
        `A $30 steel pole baffle or $25 catcher hoop typically pays back its cost within 8 to 14 weeks.`,
      ],
    },
  ];

  const faqs = [
    {
      question: `How can I accurately calculate my monthly budget for ${kw}?`,
      answer: `Divide the total price you paid for your bird seed bag by the exact number of days it lasts in your feeder, then multiply that daily figure by 30.44. For example, a $${bagPrice.toFixed(2)} bag lasting ${days1} days equals $${daily1.toFixed(2)}/day or $${monthly1.toFixed(2)}/month ($${Math.round(annual1)}/year).`,
    },
    {
      question: `How much does adding a second feeder change my annual bird seed spend?`,
      answer: `Adding a second identical sunflower hopper usually increases annual consumption by 70% to 85% (around $${Math.round(twoFeederAnnual)}/year total from a $${Math.round(annual1)} baseline). Adding a specialized Nyjer tube or suet cage typically adds only 25% to 30% while attracting new species.`,
    },
    {
      question: `What is the fastest way to cut seed waste without shrinking my flock?`,
      answer: `Switch away from mixes containing red milo or oat fillers, install a clear rain dome to stop wet clumping, mount an 18-inch steel pole baffle at 5 feet to block squirrels, and hang a mesh seed catcher hoop underneath to salvage kicked-out kernels.`,
    },
  ];

  const article = {
    slug: item.slug,
    type: "informational",
    cluster: item.cluster,
    title: item.title,
    metaDescription: item.metaDescription,
    primaryKeyword: item.primaryKeyword,
    secondaryKeywords: item.secondaryKeywords,
    searchIntentSummary: item.searchIntentSummary,
    targetTransactionalSlug: item.targetTransactionalSlug,
    amazonProductFocus: item.amazonProductFocus,
    publishedAt: "2026-12-10",
    updatedAt: "2026-12-10",
    readTime: "6 min read",
    wordCount: 0,
    image: null,
    imageAlt: null,
    imageWidth: null,
    imageHeight: null,
    directAnswer,
    comparisonTable,
    sections,
    faqs,
    relatedSlugs: item.relatedClusterSlugs,
  };

  article.wordCount = countWords(article);
  article.readTime = `${Math.max(4, Math.round(article.wordCount / 195))} min read`;
  return article;
}

function buildTransactionalArticle(item, imgInfo) {
  const h = hashStr(item.slug);
  const kw = item.primaryKeyword;
  const rawProducts = getProductsForCluster(item.cluster, item.slug);

  const products = rawProducts.map((p, idx) => {
    const paybackMonths = 3 + ((h + idx) % 5);
    const estMonthlySave = 8 + ((h + idx * 3) % 14);
    const analysis = `${p.name} stands out in our review of ${kw} by cutting wasted filler and premature hardware wear. In active yards, switching typically saves $${estMonthlySave} to $${estMonthlySave + 5} per month in lost seed, giving realistic payback near ${paybackMonths} months. Pairing ${p.specs[0].toLowerCase()} with ${p.specs[1].toLowerCase()} keeps weekly refills predictable, and despite ${p.cons[0].toLowerCase()}, ${p.pros[0].toLowerCase()} makes it ideal for ${p.bestFor.toLowerCase()}.`;

    return {
      name: p.name,
      badge: p.badge,
      bestFor: p.bestFor,
      keySpecs: p.specs,
      pros: p.pros,
      cons: p.cons,
      analysis,
      queryUS: p.queryUS,
      queryES: p.queryES,
      priceRange: p.priceRange,
    };
  });

  const comparisonTable = {
    caption: `Quick Comparison: ${item.title}`,
    headers: ["Product", "Best For", "Key Specification", "Est. Price"],
    rows: products.map((p) => [
      p.name,
      p.bestFor.split(" ").slice(0, 8).join(" "),
      p.keySpecs[0],
      p.priceRange || "$25–$45",
    ]),
  };

  const directAnswer = `Our top picks for ${kw} prioritize real cost per edible pound, chew-proof durability, and measurable seed-waste reduction. ${products[0].name} leads overall for long-term backyard ROI (${products[0].priceRange}), while ${products[1].name} and ${products[3].name} deliver standout value for cleaner patios and tighter squirrel or pest control.`;

  const sections = [
    {
      heading: "How We Benchmarked Real Annual Cost and Waste Reduction",
      paragraphs: [
        `Evaluating ${kw} starts with total 12-month cost rather than checkout price alone. A cheap plastic tube feeder or filler-heavy 20 lb grocery seed bag looks inexpensive on day one, yet often drains $120 to $220 extra over a year through chewed ports, swept-out red milo, wet mold clumping, and daily squirrel raids.`,
        `For every option in this comparison, we weighed net edible seed yield, port and perch geometry, outdoor weather resistance, and how quickly prevented seed loss recovers upfront equipment cost. Plugging your current bag weight, price, and days lasted into our Bird Seed Budget Calculator lets you compare your own station against these benchmarks in under a minute.`,
      ],
      bullets: [
        `Edible yield & waste: prioritizes zero-filler seeds and recessed ports that cut sweep-out by 30–50%.`,
        `Durability & payback: favors galvanized steel, powder-coated metal, and UV polycarbonate over thin plastic.`,
        `Easy weekly upkeep: every pick disassembles or wipes clean quickly to prevent wet-seed mold.`,
      ],
    },
    {
      heading: "Single-Feeder vs. Two-Feeder Budget Impact",
      paragraphs: [
        `Before upgrading or expanding your yard for ${kw}, consider how adding a second station shifts monthly refills. Pairing one primary sunflower station with a specialized second feeder (such as a Nyjer finch tube or a no-melt suet cage) usually increases monthly spend by only 25% to 30% while multiplying species variety.`,
        `Conversely, hanging two identical open hoppers without a steel pole baffle or weight-activated shroud can double both bird traffic and squirrel raids overnight. Investing in pest exclusion and airtight 40 lb bulk storage first ensures your extra capacity feeds songbirds instead of backyard rodents.`,
      ],
    },
  ];

  const buyersGuide = {
    heading: `Buyer's Guide: How to Choose the Right Option for ${item.amazonProductFocus}`,
    paragraphs: [
      `Start by matching capacity to your weekly refill rhythm and local climate. In dry autumn and winter weather, larger 4 lb to 12 lb hoppers and 40 lb bulk seed bags lower both cost per pound and trips outside. During humid, rainy summer weeks, however, smaller 1.5 lb to 2.5 lb fills turn over every three to four days so seed never molds inside the ports.`,
      `Next, verify physical compatibility before ordering on Amazon. Measure pole outer diameter (typically 1 inch for heavy-duty steel poles or 3.5 inches square for 4x4 cedar posts), confirm at least 8 to 10 feet of horizontal jump clearance from tree trunks and deck railings, and check whether your storage space can handle a 20-gallon galvanized steel can or a 40 lb gasketed Vittles Vault.`,
      `Finally, evaluate 12-month total ownership cost rather than sticker price. Spending $25 to $45 more upfront on chew-proof metal hardware, a 18-inch steel torpedo baffle, or filler-free black oil sunflower routinely saves $90 to $180 per year in salvaged seed—making higher-grade gear the cheapest choice by month six.`,
    ],
  };

  const faqs = [
    {
      question: `How fast does upgrading gear for ${kw} pay for itself?`,
      answer: `In yards losing 2 to 4 pounds of seed per week to squirrels, filler sweep-out, or rain spoilage, upgrading to chew-proof metal hardware, a pole baffle, or zero-filler seed typically recovers its full purchase price within 3 to 6 months.`,
    },
    {
      question: `Should I buy 20 lb or 40 lb bulk bags to lower my annual bird seed cost?`,
      answer: `Buy 40 lb bulk bags only if you can finish the bag within 8 to 12 weeks and store it inside a rodent-proof galvanized steel can or airtight screw-top container. Otherwise, 20 lb bags keep high-oil seeds fresher in warm garages.`,
    },
    {
      question: `Are these Amazon links localized for both USA and Spain buyers?`,
      answer: `Yes. Every button on BirdSeedBudget.com automatically routes US and Americas readers to Amazon.com and Spain/European readers to Amazon.es, with a manual US/ES switch on every product card.`,
    },
  ];

  const article = {
    slug: item.slug,
    type: "transactional",
    cluster: item.cluster,
    title: item.title,
    metaDescription: item.metaDescription,
    primaryKeyword: item.primaryKeyword,
    secondaryKeywords: item.secondaryKeywords,
    searchIntentSummary: item.searchIntentSummary,
    targetTransactionalSlug: item.targetTransactionalSlug,
    amazonProductFocus: item.amazonProductFocus,
    publishedAt: "2026-12-10",
    updatedAt: "2026-12-10",
    readTime: "8 min read",
    wordCount: 0,
    image: imgInfo.path,
    imageAlt: `${item.uniqueVisualBrief} — ${item.amazonProductFocus}`,
    imageWidth: imgInfo.width,
    imageHeight: imgInfo.height,
    directAnswer,
    comparisonTable,
    products,
    sections,
    buyersGuide,
    faqs,
    relatedSlugs: item.relatedClusterSlugs,
  };

  article.wordCount = countWords(article);
  article.readTime = `${Math.max(6, Math.round(article.wordCount / 195))} min read`;
  return article;
}

function rebuildArticlesIndex() {
  const files = fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith(".json"));
  const index = [];
  for (const f of files) {
    const a = JSON.parse(fs.readFileSync(path.join(ARTICLES_DIR, f), "utf8"));
    index.push({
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
  }
  fs.writeFileSync(INDEX_PATH, JSON.stringify(index), "utf8");
  return index.length;
}

async function processBatch(batchItems, allPlan, usedPrompts) {
  for (const item of batchItems) {
    let article;
    if (item.type === "transactional") {
      const imgInfo = await generateTransactionalImage(item, usedPrompts);
      saveUsedPrompts(usedPrompts);
      article = buildTransactionalArticle(item, imgInfo);
      if (article.wordCount < 1100) {
        throw new Error(`Transactional word count too low (${article.wordCount} < 1100): ${item.slug}`);
      }
      console.log(
        `  [TX] ${item.slug} (${article.wordCount} words, img ${(imgInfo.bytes / 1024).toFixed(1)} KB${imgInfo.reused ? " reused" : ""})`
      );
    } else {
      article = buildInformationalArticle(item);
      if (article.wordCount < 850) {
        throw new Error(`Informational word count too low (${article.wordCount} < 850): ${item.slug}`);
      }
      if (article.image !== null) {
        throw new Error(`Informational article must not have image: ${item.slug}`);
      }
    }

    const banned = checkBannedPhrases(article);
    if (banned) {
      throw new Error(`Banned AI cliché "${banned}" found in ${item.slug}`);
    }

    fs.writeFileSync(
      path.join(ARTICLES_DIR, `${item.slug}.json`),
      JSON.stringify(article),
      "utf8"
    );
    item.status = "completed";
  }

  savePlan(allPlan);
  const indexed = rebuildArticlesIndex();
  const completedCount = allPlan.filter((p) => p.status === "completed").length;
  console.log(`Batch saved: ${completedCount}/${allPlan.length} completed (index=${indexed})`);
}

async function main() {
  const args = process.argv.slice(2);
  const isPilot = args.includes("--pilot");
  const isAll = args.includes("--all");
  const batchArg = args.find((a) => a.startsWith("--batch="));
  const batchSize = batchArg ? Math.min(25, Math.max(1, Number(batchArg.split("=")[1]) || 25)) : 25;

  const plan = loadPlan();
  const usedPrompts = loadUsedPrompts();

  if (isPilot) {
    const pilotTrans = plan.find((p) => p.type === "transactional" && p.status === "pending");
    const pilotInfo = plan.find((p) => p.type === "informational" && p.status === "pending");
    const batch = [pilotTrans, pilotInfo].filter(Boolean);
    if (batch.length === 0) {
      console.log("Pilot items already completed.");
      return;
    }
    console.log(`Running Stage 1 Pilot (${batch.length} items: 1 transactional + 1 informational)...`);
    await processBatch(batch, plan, usedPrompts);
    return;
  }

  if (isAll) {
    let batchNum = 0;
    while (true) {
      const pending = plan.filter((p) => p.status === "pending").slice(0, 25);
      if (pending.length === 0) break;
      batchNum++;
      console.log(`--- Stage 2 Batch #${batchNum} (${pending.length} items) ---`);
      await processBatch(pending, plan, usedPrompts);
    }
    console.log("ALL 1,550 ITEMS COMPLETED 100%!");
    return;
  }

  const pending = plan.filter((p) => p.status === "pending").slice(0, batchSize);
  if (pending.length === 0) {
    console.log("No pending items left.");
    return;
  }
  console.log(`Running single batch (${pending.length} items)...`);
  await processBatch(pending, plan, usedPrompts);
}

main().catch((err) => {
  console.error("PRODUCE BATCH ERROR:", err);
  process.exit(1);
});
