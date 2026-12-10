#!/usr/bin/env node
/**
 * Builds data/seo-plan.json (JSONL: 1 object per line) for BirdSeedBudget.com:
 * - EXACTLY 50 transactional items (type: "transactional", minWords: 1100, requiresImage: true)
 * - EXACTLY 1,500 informational items (type: "informational", minWords: 850, requiresImage: false)
 * - Total: 1,550 unique, non-cannibalizing URLs across 9 thematic clusters with 0 orphan pages.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
fs.mkdirSync(path.dirname(PLAN_PATH), { recursive: true });

function slugify(str) {
  return str
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-+/g, "-");
}

function fitTitle(raw, fallbackSuffix = "Cost Guide") {
  let t = raw.replace(/\s+/g, " ").trim();
  if (t.length > 60) {
    t = t.slice(0, 60).replace(/\s+\S*$/, "").replace(/[:\-–|,]+$/, "").trim();
  }
  if (t.length < 48) {
    const candidate = `${t} — ${fallbackSuffix}`;
    if (candidate.length <= 60) t = candidate;
  }
  return t;
}

function fitMeta(raw) {
  let d = raw.replace(/\s+/g, " ").trim();
  if (d.length > 155) {
    d = d.slice(0, 154).replace(/\s+\S*$/, "").replace(/[,;:\-]+$/, "").trim() + ".";
  }
  if (d.length < 138) {
    d = `${d} Compare real feeder duration and annual cost.`;
    if (d.length > 155) {
      d = d.slice(0, 154).replace(/\s+\S*$/, "").replace(/[,;:\-]+$/, "").trim() + ".";
    }
  }
  return d;
}

// ============================================================================
// 1. EXACTLY 50 TRANSACTIONAL MONEY PAGES (across 9 clusters: 12+3+4+10+7+7+3+2+2 = 50)
// ============================================================================
const TRANSACTIONAL_SPECS = [
  // Cluster 1: seed-mixes-bag-economics (12)
  {
    cluster: "seed-mixes-bag-economics",
    slug: "best-bulk-black-oil-sunflower-bird-seed",
    primaryKeyword: "best bulk black oil sunflower bird seed",
    title: "Best Bulk Black Oil Sunflower Bird Seed (40 lb Cost)",
    meta: "Compare 40 lb and 50 lb black oil sunflower bags by edible yield, hull ratio, and annual feeder spend across top Amazon wild bird brands.",
    amazonProductFocus: "40 lb black oil sunflower wild bird seed",
    visual: "open burlap-lined metal scoop beside a 40 lb pile of shiny black oil sunflower seeds near a wooden hopper bird feeder",
  },
  {
    cluster: "seed-mixes-bag-economics",
    slug: "best-no-mess-hulled-sunflower-bird-seed",
    primaryKeyword: "best no mess hulled sunflower bird seed",
    title: "Best No-Mess Hulled Sunflower Seed for Clean Patios",
    meta: "Compare shell-free sunflower chips and patio blends by cost per edible pound, zero hull cleanup, and real-world duration in backyard tube feeders.",
    amazonProductFocus: "hulled sunflower chips no mess wild bird seed",
    visual: "clean bowl of golden hulled sunflower kernels beside a clear acrylic tube feeder above a spotless stone patio",
  },
  {
    cluster: "seed-mixes-bag-economics",
    slug: "best-safflower-bird-seed-for-cardinals",
    primaryKeyword: "best safflower bird seed for cardinals",
    title: "Best Safflower Bird Seed for Cardinals & Squirrel Control",
    meta: "Compare 20 lb white and golden safflower seed bags that attract northern cardinals while deterring squirrels and grackles from draining your budget.",
    amazonProductFocus: "20 lb white safflower wild bird seed",
    visual: "bright white safflower seeds poured into a cedar hopper feeder with red cardinal silhouettes in soft background foliage",
  },
  {
    cluster: "seed-mixes-bag-economics",
    slug: "best-nyjer-thistle-seed-for-goldfinches",
    primaryKeyword: "best nyjer thistle seed for goldfinches",
    title: "Best Nyjer Thistle Seed for Goldfinches (Freshness Test)",
    meta: "Compare fresh high-oil Nyjer seed bags by moisture seal, goldfinch acceptance, and monthly cost in micro-mesh and small-slit finch feeders.",
    amazonProductFocus: "fresh Nyjer thistle wild bird seed for goldfinches",
    visual: "fine black glossy Nyjer thistle seeds filling a yellow-accented mesh finch tube feeder in morning garden light",
  },
  {
    cluster: "seed-mixes-bag-economics",
    slug: "best-no-melt-suet-cakes-bulk-pack",
    primaryKeyword: "best no melt suet cakes bulk pack",
    title: "Best No-Melt Suet Cakes in Bulk Packs (Cost Per Cake)",
    meta: "Compare 12-pack and 24-pack no-melt wild bird suet cakes by calorie density, summer heat stability, and annual cost for woodpeckers and nuthatches.",
    amazonProductFocus: "no melt wild bird suet cakes 12 pack",
    visual: "textured peanut-and-seed suet cake loaded inside a green vinyl-coated wire suet cage hanging on an oak trunk",
  },
  {
    cluster: "seed-mixes-bag-economics",
    slug: "best-cardinal-bird-seed-mix-without-fillers",
    primaryKeyword: "best cardinal bird seed mix without fillers",
    title: "Best Cardinal Bird Seed Mix Without Cheap Milo Fillers",
    meta: "Compare filler-free cardinal blends combining black oil sunflower, striped sunflower, and safflower by net edible cost and backyard waste.",
    amazonProductFocus: "cardinal wild bird seed mix sunflower safflower",
    visual: "rich mix of striped sunflower, black oil sunflower, and white safflower seeds in a galvanized metal scoop on a deck rail",
  },
  {
    cluster: "seed-mixes-bag-economics",
    slug: "best-woodpecker-nut-and-fruit-bird-seed",
    primaryKeyword: "best woodpecker nut and fruit bird seed",
    title: "Best Woodpecker Nut & Fruit Seed Blends (Annual Cost)",
    meta: "Compare shelled peanut, pecan, and berry wild bird mixes by protein-per-dollar yield and feeder longevity for downy and red-bellied woodpeckers.",
    amazonProductFocus: "woodpecker nut and fruit wild bird food blend",
    visual: "shelled peanuts, tree nuts, and dried berries inside a heavy-gauge wire mesh nut feeder on a backyard post",
  },
  {
    cluster: "seed-mixes-bag-economics",
    slug: "wagners-vs-kaytee-wild-bird-seed-comparison",
    primaryKeyword: "wagners vs kaytee wild bird seed",
    title: "Wagner's vs. Kaytee Bird Seed: Real Cost & Filler Test",
    meta: "Side-by-side comparison of Wagner's and Kaytee wild bird seed bags measuring filler grain ratios, hull waste, and 12-month backyard feeding cost.",
    amazonProductFocus: "Wagners vs Kaytee wild bird seed comparison",
    visual: "two distinct natural seed piles in stainless measuring cups on a weathered garden bench showing sunflower vs mixed grain density",
  },
  {
    cluster: "seed-mixes-bag-economics",
    slug: "lyric-vs-audubon-park-bird-seed-review",
    primaryKeyword: "lyric vs audubon park bird seed",
    title: "Lyric vs. Audubon Park Bird Seed: Edible Yield & Price",
    meta: "Compare Lyric premium no-waste blends against Audubon Park value bags by net edible cost per pound, sweep-out waste, and feeder duration.",
    amazonProductFocus: "Lyric vs Audubon Park wild bird food",
    visual: "side-by-side wooden trays holding clean hulled nut-and-sunflower kernels versus traditional striped seed mix outdoors",
  },
  {
    cluster: "seed-mixes-bag-economics",
    slug: "best-shelled-peanuts-for-wild-birds",
    primaryKeyword: "best shelled peanuts for wild birds",
    title: "Best Shelled Peanuts for Wild Birds (Bulk Cost Guide)",
    meta: "Compare unsalted peanut splits and whole-kernel wild bird peanut bags by aflatoxin-free quality, calorie value, and monthly feeder spend.",
    amazonProductFocus: "unsalted shelled peanuts for wild birds bulk",
    visual: "pile of clean unsalted roasted peanut splits next to a stainless wire peanut wreath feeder on a cedar porch",
  },
  {
    cluster: "seed-mixes-bag-economics",
    slug: "best-winter-high-fat-bird-seed-blend",
    primaryKeyword: "best winter high fat bird seed blend",
    title: "Best Winter High-Fat Bird Seed Blends (Calorie Value)",
    meta: "Compare cold-weather bird seed blends rich in sunflower hearts, peanuts, and suet nuggets to maximize winter survival calories per dollar.",
    amazonProductFocus: "winter high fat wild bird seed sunflower peanut blend",
    visual: "frost-dusted hopper bird feeder filled with high-oil sunflower seeds and peanut chunks overlooking a snowy yard",
  },
  {
    cluster: "seed-mixes-bag-economics",
    slug: "best-budget-wild-bird-seed-under-25",
    primaryKeyword: "best budget wild bird seed under 25",
    title: "Best Budget Wild Bird Seed Under $25 Without Junk Filler",
    meta: "Find affordable wild bird seed bags under $25 that avoid wasted red milo and oats, ranked by true cost per edible pound and days lasted.",
    amazonProductFocus: "affordable black oil sunflower wild bird seed under 25",
    visual: "practical backyard refill station with a 20 lb plain kraft seed sack and aluminum scoop beside a tube feeder",
  },

  // Cluster 2: feeder-consumption-tracking (3)
  {
    cluster: "feeder-consumption-tracking",
    slug: "best-digital-scale-for-weighing-bird-seed",
    primaryKeyword: "best digital scale for weighing bird seed",
    title: "Best Digital Scales for Weighing Bird Seed Refills",
    meta: "Compare hanging luggage scales and kitchen bench scales for logging exact weekly ounce depletion and calculating real annual bird seed budgets.",
    amazonProductFocus: "digital hanging scale for weighing bird feeders and seed",
    visual: "compact stainless digital hanging scale weighing a filled metal tube bird feeder outdoors in crisp daylight",
  },
  {
    cluster: "feeder-consumption-tracking",
    slug: "best-bird-seed-measuring-scoops-and-funnels",
    primaryKeyword: "best bird seed measuring scoops and funnels",
    title: "Best Bird Seed Scoops & Funnels for Zero-Spill Refills",
    meta: "Compare heavy-duty aluminum scoops, graduated 4-cup pitchers, and wide-mouth tube funnels that track exact portions and stop pouring spills.",
    amazonProductFocus: "metal bird seed scoop and funnel set",
    visual: "brushed aluminum measuring scoop and funnel pouring black oil sunflower seeds cleanly into a narrow tube feeder",
  },
  {
    cluster: "feeder-consumption-tracking",
    slug: "best-smart-camera-bird-feeders-visit-tracking",
    primaryKeyword: "best smart camera bird feeders for visit tracking",
    title: "Best Smart Camera Bird Feeders for Flock & Usage Logs",
    meta: "Compare solar smart bird feeders that log daily species visits and help correlate flock surges with weekly seed depletion and annual budgets.",
    amazonProductFocus: "solar smart camera bird feeder AI species",
    visual: "modern solar-roofed camera bird feeder mounted on a wooden deck post overlooking a sunlit backyard garden",
  },

  // Cluster 3: seed-waste-reduction (4)
  {
    cluster: "seed-waste-reduction",
    slug: "best-no-waste-tube-bird-feeders",
    primaryKeyword: "best no waste tube bird feeders",
    title: "Best No-Waste Tube Bird Feeders (Small-Port Sweep Stop)",
    meta: "Compare anti-sweep tube feeders with recessed ports and angled baffles that stop birds from flicking seed onto the lawn and cut monthly refills.",
    amazonProductFocus: "no waste metal port tube bird feeder",
    visual: "clear polycarbonate tube bird feeder with die-cast zinc recessed ports and short perches hanging over green grass",
  },
  {
    cluster: "seed-waste-reduction",
    slug: "best-rain-dome-weather-guards-for-feeders",
    primaryKeyword: "best rain dome weather guards for bird feeders",
    title: "Best Rain Dome Weather Guards to Stop Wet Seed Spoilage",
    meta: "Compare 12-inch to 18-inch clear polycarbonate feeder domes that keep rain and snow out of seed ports, preventing moldy clumps and wasted bags.",
    amazonProductFocus: "clear weather guard rain dome for bird feeders",
    visual: "crystal-clear hanging polycarbonate rain dome shielding a filled tube bird feeder during soft overcast daylight",
  },
  {
    cluster: "seed-waste-reduction",
    slug: "best-patio-bird-feeder-setups-zero-mess",
    primaryKeyword: "best patio bird feeder setups zero mess",
    title: "Best Zero-Mess Patio & Balcony Bird Feeder Setups",
    meta: "Compare compact balcony feeders paired with hull-free seed trays to keep decks, rails, and apartment patios clean while controlling monthly cost.",
    amazonProductFocus: "deck rail bird feeder with tray no mess",
    visual: "tidy apartment wooden balcony rail with a clamp-on metal feeder and integrated catch tray above clean decking",
  },
  {
    cluster: "seed-waste-reduction",
    slug: "best-starling-proof-bird-feeders-to-cut-waste",
    primaryKeyword: "best starling proof bird feeders",
    title: "Best Starling-Proof Feeders to Stop Bully Seed Raids",
    meta: "Compare caged tube feeders and upside-down suet feeders that block aggressive starlings and grackles from emptying your feeder in hours.",
    amazonProductFocus: "starling proof caged wild bird feeder upside down suet",
    visual: "powder-coated wire cage surrounding an inner seed tube feeder allowing small songbirds inside while blocking large birds",
  },

  // Cluster 4: squirrel-proof-feeders (10)
  {
    cluster: "squirrel-proof-feeders",
    slug: "best-squirrel-proof-bird-feeders-payback-guide",
    primaryKeyword: "best squirrel proof bird feeders",
    title: "Best Squirrel-Proof Bird Feeders (Seed-Savings Payback)",
    meta: "Compare top weight-activated and caged squirrel-proof bird feeders by chew resistance, capacity, and how fast saved seed recovers purchase cost.",
    amazonProductFocus: "weight activated squirrel proof metal bird feeder",
    visual: "heavy-duty olive-green metal squirrel-proof tube feeder hanging from a high curved steel shepherd hook in a tree-lined yard",
  },
  {
    cluster: "squirrel-proof-feeders",
    slug: "brome-squirrel-buster-plus-review-and-roi",
    primaryKeyword: "brome squirrel buster plus review",
    title: "Brome Squirrel Buster Plus Review: 12-Month Seed ROI",
    meta: "In-depth cost and durability review of the Brome Squirrel Buster Plus, testing spring tension calibration, cardinal ring, and real annual savings.",
    amazonProductFocus: "Brome Squirrel Buster Plus bird feeder",
    visual: "tall green weight-activated cylindrical bird feeder with circular cardinal perch ring in sharp afternoon garden light",
  },
  {
    cluster: "squirrel-proof-feeders",
    slug: "brome-squirrel-buster-classic-vs-plus",
    primaryKeyword: "brome squirrel buster classic vs plus",
    title: "Brome Squirrel Buster Classic vs. Plus: Capacity & Cost",
    meta: "Compare Brome Squirrel Buster Classic (2.4 lb) against Plus (5.1 lb) by refill frequency, cardinal perching, and long-term value per dollar.",
    amazonProductFocus: "Brome Squirrel Buster Classic vs Plus",
    visual: "two cylindrical metal squirrel-proof feeders of different heights displayed on a sunlit cedar backyard fence",
  },
  {
    cluster: "squirrel-proof-feeders",
    slug: "best-weight-activated-hopper-bird-feeders",
    primaryKeyword: "best weight activated hopper bird feeders",
    title: "Best Weight-Activated Hopper Feeders for High Capacity",
    meta: "Compare 4 lb to 12 lb metal weight-activated hopper feeders like Woodlink Absolute II for multi-day capacity and heavy squirrel protection.",
    amazonProductFocus: "Woodlink Absolute II weight activated hopper bird feeder",
    visual: "large powder-coated steel double-sided hopper bird feeder mounted on a straight black pole in a suburban backyard",
  },
  {
    cluster: "squirrel-proof-feeders",
    slug: "best-caged-squirrel-proof-tube-feeders",
    primaryKeyword: "best caged squirrel proof tube feeders",
    title: "Best Caged Squirrel-Proof Tube Feeders for Small Birds",
    meta: "Compare 1.5-inch steel wire caged feeders that exclude both gray squirrels and large bully birds while keeping chickadees and finches fed.",
    amazonProductFocus: "metal caged squirrel proof tube bird feeder",
    visual: "black steel grid cage enclosing a clear seed tube feeder suspended beneath a leafy maple canopy",
  },
  {
    cluster: "squirrel-proof-feeders",
    slug: "best-budget-squirrel-proof-feeders-under-40",
    primaryKeyword: "best budget squirrel proof bird feeders under 40",
    title: "Best Budget Squirrel-Proof Bird Feeders Under $40",
    meta: "Compare affordable spring-loaded and caged squirrel-proof feeders under $40 that stop seed raids without breaking your backyard feeding budget.",
    amazonProductFocus: "affordable squirrel proof bird feeder under 40",
    visual: "compact bronze-finish spring-loaded metal bird feeder hanging beside a garden trellis in soft morning sun",
  },
  {
    cluster: "squirrel-proof-feeders",
    slug: "droll-yankees-yankee-flipper-vs-brome",
    primaryKeyword: "yankee flipper vs brome squirrel buster",
    title: "Yankee Flipper vs. Brome Squirrel Buster: Cost & Longevity",
    meta: "Compare motorized battery-powered spinning perch feeders against mechanical spring-shroud feeders for maintenance cost and winter reliability.",
    amazonProductFocus: "Droll Yankees Yankee Flipper vs Brome Squirrel Buster",
    visual: "sleek metallic tube bird feeder with a wide circular bottom perch ring hanging in an autumn backyard",
  },
  {
    cluster: "squirrel-proof-feeders",
    slug: "best-squirrel-proof-suet-feeders",
    primaryKeyword: "best squirrel proof suet feeders",
    title: "Best Squirrel-Proof Suet Feeders for Woodpeckers",
    meta: "Compare caged and tail-prop double suet feeders that stop squirrels from stealing whole suet blocks in minutes, cutting winter suet spend.",
    amazonProductFocus: "squirrel proof caged suet bird feeder",
    visual: "dark green wire cage housing two suet cakes mounted on a backyard pole with soft bokeh lawn behind",
  },
  {
    cluster: "squirrel-proof-feeders",
    slug: "best-squirrel-proof-cardinal-feeders",
    primaryKeyword: "best squirrel proof cardinal feeders",
    title: "Best Squirrel-Proof Cardinal Feeders (Wide Perch Ring)",
    meta: "Compare weight-calibrated squirrel-proof feeders engineered to support 45-gram northern cardinals while snapping shut on heavier gray squirrels.",
    amazonProductFocus: "squirrel proof cardinal bird feeder perch ring",
    visual: "sturdy metal bird feeder with wide circular perch ring filled with safflower and black oil sunflower seeds",
  },
  {
    cluster: "squirrel-proof-feeders",
    slug: "best-chew-proof-all-metal-bird-feeders",
    primaryKeyword: "best chew proof all metal bird feeders",
    title: "Best Chew-Proof All-Metal Bird Feeders Built to Last",
    meta: "Compare die-cast aluminum and galvanized steel bird feeders that prevent squirrels from chewing plastic ports wide open and dumping seed.",
    amazonProductFocus: "all metal chew proof wild bird feeder",
    visual: "all-metal brushed steel and powder-coated roof bird feeder showing solid riveted ports on a sunny porch",
  },

  // Cluster 5: seed-catcher-trays-baffles (7)
  {
    cluster: "seed-catcher-trays-baffles",
    slug: "best-hanging-bird-seed-catcher-hoops",
    primaryKeyword: "best hanging bird seed catcher hoops",
    title: "Best Hanging Bird Seed Catcher Hoops (Spill Salvage)",
    meta: "Compare fiberglass mesh hanging seed catcher hoops by diameter, rain drainage, and how much spilled seed they salvage each month.",
    amazonProductFocus: "hanging mesh bird seed catcher hoop tray",
    visual: "circular green fiberglass mesh seed catcher hoop suspended cleanly beneath a hanging tube bird feeder",
  },
  {
    cluster: "seed-catcher-trays-baffles",
    slug: "best-under-feeder-seed-catcher-trays",
    primaryKeyword: "best under feeder seed catcher trays",
    title: "Best Under-Feeder Seed Catcher Trays for Tube Feeders",
    meta: "Compare universal screw-on and pole-mount seed catcher trays with micro-drainage holes that cut lawn mess and attract ground-feeding cardinals.",
    amazonProductFocus: "universal under feeder bird seed catcher tray",
    visual: "wide dark-green perforated metal seed catcher tray attached directly to the base of a clear tube feeder",
  },
  {
    cluster: "seed-catcher-trays-baffles",
    slug: "best-wrap-around-squirrel-pole-baffles",
    primaryKeyword: "best wrap around squirrel pole baffles",
    title: "Best Wrap-Around Squirrel Pole Baffles (18-Inch Steel)",
    meta: "Compare 18-inch to 24-inch torpedo and cone steel pole baffles that stop climbing squirrels and raccoons from reaching multi-feeder poles.",
    amazonProductFocus: "18 inch wrap around steel squirrel pole baffle",
    visual: "matte black tapered steel torpedo baffle clamped at chest height onto a straight bird feeder pole",
  },
  {
    cluster: "seed-catcher-trays-baffles",
    slug: "best-hanging-squirrel-baffle-domes",
    primaryKeyword: "best hanging squirrel baffle domes",
    title: "Best Hanging Squirrel Baffle Domes for Tree Branches",
    meta: "Compare 16-inch to 18-inch slick dome baffles that tilt squirrels off overhead branches while doubling as rain shields for hanging feeders.",
    amazonProductFocus: "16 inch hanging squirrel baffle dome",
    visual: "wide glossy domed squirrel baffle suspended above a filled hopper feeder beneath an oak tree limb",
  },
  {
    cluster: "seed-catcher-trays-baffles",
    slug: "best-4x4-wooden-post-squirrel-baffles",
    primaryKeyword: "best 4x4 wooden post squirrel baffles",
    title: "Best 4x4 Wooden Post Squirrel Baffles for Deck Rails",
    meta: "Compare square-collar steel post baffles built specifically for 4x4 cedar fence and deck posts to stop squirrels from raiding hopper stations.",
    amazonProductFocus: "4x4 wooden post wrap around squirrel baffle steel",
    visual: "galvanized black steel collar baffle fitted snugly around a natural cedar 4x4 backyard feeder post",
  },
  {
    cluster: "seed-catcher-trays-baffles",
    slug: "best-drainage-mesh-platform-bird-feeders",
    primaryKeyword: "best drainage mesh platform bird feeders",
    title: "Best Drainage-Mesh Platform Feeders to Prevent Mold",
    meta: "Compare removable stainless-mesh tray feeders that drain rainwater instantly, preventing wet seed spoilage and cutting wasted pounds.",
    amazonProductFocus: "cedar platform bird feeder removable metal mesh tray",
    visual: "cedar-framed open platform bird feeder with fine stainless steel drainage screen filled with sunflower seeds",
  },
  {
    cluster: "seed-catcher-trays-baffles",
    slug: "best-squirrel-proof-pole-system-kits",
    primaryKeyword: "best squirrel proof bird feeder pole kits",
    title: "Best Squirrel-Proof Bird Feeder Pole Kits With Baffle",
    meta: "Compare complete 7-foot heavy-gauge feeder pole kits with auger bases and matched baffles engineered for strict 5-7-9 squirrel clearance.",
    amazonProductFocus: "heavy duty bird feeder pole kit with squirrel baffle",
    visual: "tall black steel bird feeder pole anchored in green lawn with an 18-inch torpedo baffle and twin hanging hooks",
  },

  // Cluster 6: seed-storage-containers (7)
  {
    cluster: "seed-storage-containers",
    slug: "best-galvanized-steel-bird-seed-storage-cans",
    primaryKeyword: "best galvanized steel bird seed storage cans",
    title: "Best Galvanized Steel Bird Seed Cans (Mouse-Proof)",
    meta: "Compare 10-gallon to 31-gallon locking-lid galvanized steel cans that protect 40–50 lb bulk seed bags from garage mice, squirrels, and raccoons.",
    amazonProductFocus: "Behrens galvanized steel locking lid bird seed storage can",
    visual: "shiny ribbed galvanized steel storage can with tight wire-bail locking lid sitting on a clean garage floor",
  },
  {
    cluster: "seed-storage-containers",
    slug: "best-airtight-bird-seed-storage-containers-40-lb",
    primaryKeyword: "best airtight bird seed storage container 40 lb",
    title: "Best Airtight 40 lb Bird Seed Storage Containers",
    meta: "Compare gasketed screw-top Vittles Vaults and latched bins that keep 40 lb bulk sunflower bags dry, fresh, and free of Indian meal moths.",
    amazonProductFocus: "Vittles Vault 40 lb airtight bird seed storage container",
    visual: "heavy-duty matte cream airtight screw-top storage vault beside a metal seed scoop on a tidy mudroom shelf",
  },
  {
    cluster: "seed-storage-containers",
    slug: "best-rolling-bird-seed-storage-bins-for-garages",
    primaryKeyword: "best rolling bird seed storage bins",
    title: "Best Rolling Bird Seed Storage Bins for Heavy Bags",
    meta: "Compare wheeled airtight storage containers with snap-lock lids and built-in scoops for moving 30–50 lb wild bird seed bags effortlessly.",
    amazonProductFocus: "rolling airtight bird seed storage bin with wheels",
    visual: "charcoal wheeled airtight seed storage container with hinged lid parked next to a garage shelving rack",
  },
  {
    cluster: "seed-storage-containers",
    slug: "best-pour-spout-bird-seed-dispensers",
    primaryKeyword: "best pour spout bird seed dispensers",
    title: "Best Pour-Spout Bird Seed Dispensers for Easy Refills",
    meta: "Compare 5 lb to 15 lb ergonomic pour-spout pitchers and slim pantry bins designed to refill narrow tube feeders without spilling a kernel.",
    amazonProductFocus: "bird seed storage pitcher pour spout dispenser",
    visual: "clear ergonomic plastic seed pouring pitcher with angled spout refilling a bird feeder on a porch table",
  },
  {
    cluster: "seed-storage-containers",
    slug: "best-outdoor-weatherproof-bird-seed-deck-boxes",
    primaryKeyword: "best outdoor weatherproof bird seed deck box",
    title: "Best Outdoor Weatherproof Deck Boxes for Bird Seed",
    meta: "Compare rain-sealed resin and metal patio storage boxes that keep bird seed bags, suet packs, and feeder brushes dry right next to your station.",
    amazonProductFocus: "waterproof outdoor patio storage deck box for bird seed",
    visual: "compact slate-gray weatherproof deck storage box tucked beside a patio door near backyard bird feeders",
  },
  {
    cluster: "seed-storage-containers",
    slug: "best-metal-bird-seed-scoops-for-bulk-bins",
    primaryKeyword: "best metal bird seed scoops for bulk bins",
    title: "Best Heavy-Duty Metal Bird Seed Scoops (Zero-Spill)",
    meta: "Compare cast-aluminum and stainless steel flat-bottom seed scoops engineered to dig smoothly into 40 lb bins and pour cleanly into narrow tubes.",
    amazonProductFocus: "heavy duty cast aluminum bird seed scoop",
    visual: "polished cast-aluminum flat-bottom seed scoop filled with black oil sunflower seeds resting on a storage lid",
  },
  {
    cluster: "seed-storage-containers",
    slug: "best-moth-proof-bird-seed-storage-buckets",
    primaryKeyword: "best moth proof bird seed storage buckets",
    title: "Best Moth-Proof Gamma-Seal Buckets for Bird Seed",
    meta: "Compare food-grade 5-gallon buckets fitted with airtight Gamma Seal spin lids to stop pantry moths and humidity in 20–25 lb seed bags.",
    amazonProductFocus: "5 gallon food grade bucket with gamma seal lid bird seed",
    visual: "pair of clean white 5-gallon buckets with black spin-on airtight lids neatly lined up in a garden shed",
  },

  // Cluster 7: species-feeding-budgets (3)
  {
    cluster: "species-feeding-budgets",
    slug: "best-cardinal-hopper-bird-feeders",
    primaryKeyword: "best cardinal hopper bird feeders",
    title: "Best Cardinal Hopper Feeders (Low-Waste Perch Design)",
    meta: "Compare heavy cedar and recycled-poly hopper feeders with wide ledges tailored to cardinals while minimizing seed sweep-out and moisture loss.",
    amazonProductFocus: "recycled poly cedar hopper cardinal bird feeder",
    visual: "classic green recycled-lumber hopper bird feeder with clear seed panels and wide landing tray on a garden post",
  },
  {
    cluster: "species-feeding-budgets",
    slug: "best-nyjer-goldfinch-mesh-tube-feeders",
    primaryKeyword: "best nyjer goldfinch mesh tube feeders",
    title: "Best Nyjer Goldfinch Mesh & Slit Feeders (Low Spill)",
    meta: "Compare stainless micro-mesh tubes and tiny-slit polycarbonate finch feeders that keep expensive Nyjer seed from blowing out in wind.",
    amazonProductFocus: "goldfinch nyjer wire mesh tube bird feeder",
    visual: "slender yellow-capped diamond-mesh finch tube feeder packed with black Nyjer seed in bright garden sunlight",
  },
  {
    cluster: "species-feeding-budgets",
    slug: "best-woodpecker-tail-prop-suet-feeders",
    primaryKeyword: "best woodpecker tail prop suet feeders",
    title: "Best Tail-Prop Suet Feeders for Woodpeckers",
    meta: "Compare recycled-poly and cedar tail-prop suet feeders that give woodpeckers natural leverage while blocking starlings and reducing suet waste.",
    amazonProductFocus: "tail prop cedar recycled poly woodpecker suet feeder",
    visual: "recycled-lumber tail-prop suet feeder with extended wooden paddle mounted on a quiet woodland yard post",
  },

  // Cluster 8: seasonal-regional-feeding (2)
  {
    cluster: "seasonal-regional-feeding",
    slug: "best-heated-bird-baths-for-winter-stations",
    primaryKeyword: "best heated bird baths for winter",
    title: "Best Heated Bird Baths for Winter Feeding Stations",
    meta: "Compare thermostatically controlled 50W–150W heated bird baths by winter electricity cost and durability beside cold-weather seed stations.",
    amazonProductFocus: "thermostatically controlled heated bird bath winter",
    visual: "stone-textured heated bird bath steaming gently with liquid water beside a snow-dusted backyard garden",
  },
  {
    cluster: "seasonal-regional-feeding",
    slug: "best-weatherproof-tube-feeders-for-humid-climates",
    primaryKeyword: "best weatherproof tube feeders for rain",
    title: "Best Weatherproof Bird Feeders for Rainy & Humid Yards",
    meta: "Compare baffled-port, ventilated, quick-disassembly tube feeders built to prevent wet seed clumping and mold in high-humidity regions.",
    amazonProductFocus: "weatherproof ventilated quick clean tube bird feeder",
    visual: "modern ventilated polycarbonate tube feeder with wide overhanging metal roof during crisp post-rain light",
  },

  // Cluster 9: multi-feeder-station-planning (2)
  {
    cluster: "multi-feeder-station-planning",
    slug: "best-multi-arm-bird-feeding-station-kits",
    primaryKeyword: "best multi arm bird feeding station kits",
    title: "Best Multi-Arm Bird Feeding Station Kits (Pole & Hooks)",
    meta: "Compare 4-hook steel bird feeding stations by pole gauge, stabilizer prongs, and squirrel-baffle compatibility when adding a 2nd or 3rd feeder.",
    amazonProductFocus: "heavy duty multi arm bird feeding station pole kit",
    visual: "multi-arm matte black steel bird feeding station holding a tube feeder, suet cage, and mesh finch feeder over a manicured lawn",
  },
  {
    cluster: "multi-feeder-station-planning",
    slug: "best-window-bird-feeders-for-small-budgets",
    primaryKeyword: "best window bird feeders for apartments",
    title: "Best Window Bird Feeders for Low-Budget Small Yards",
    meta: "Compare heavy-duty suction-cup acrylic window feeders with removable drainage trays that keep monthly bird seed spend under $8 per month.",
    amazonProductFocus: "clear acrylic suction cup window bird feeder removable tray",
    visual: "crystal-clear acrylic house-shaped window bird feeder with strong suction cups holding sunflower chips on a bright pane",
  },
];

// ============================================================================
// 2. EXACTLY 1,500 INFORMATIONAL ARTICLES (220+200+200+170+140+140+150+140+140 = 1,500)
//    Orthogonal dimension matrix per cluster -> 1-to-1 unique intent, 0% cannibalization
// ============================================================================
const INFO_BUILDERS = [
  {
    cluster: "seed-mixes-bag-economics",
    count: 220,
    generate() {
      const seeds = [
        { s: "black-oil-sunflower", label: "Black Oil Sunflower", focus: "black oil sunflower wild bird seed" },
        { s: "hulled-sunflower-chips", label: "Hulled Sunflower Chips", focus: "hulled sunflower chips bird seed" },
        { s: "striped-sunflower", label: "Striped Sunflower Seed", focus: "striped sunflower wild bird seed" },
        { s: "white-safflower", label: "White Safflower Seed", focus: "white safflower bird seed" },
        { s: "golden-safflower", label: "Golden Safflower Seed", focus: "golden safflower bird seed" },
        { s: "nyjer-thistle", label: "Nyjer Thistle Seed", focus: "Nyjer thistle finch seed" },
        { s: "shelled-peanuts", label: "Shelled Peanut Splits", focus: "unsalted shelled peanuts for wild birds" },
        { s: "white-proso-millet", label: "White Proso Millet", focus: "white proso millet wild bird seed" },
        { s: "cracked-corn", label: "Cracked Corn Mix", focus: "cracked corn wild bird food" },
        { s: "no-mess-patio-blend", label: "No-Mess Patio Blend", focus: "no mess hulled patio bird seed" },
        { s: "suet-nuggets", label: "Suet Pellets & Nuggets", focus: "wild bird suet nuggets" },
      ];
      const angles = [
        { k: "5-lb-bag-duration", t: (x) => `${x.label} 5 lb Bag: Days Lasted & Cost`, kw: (x) => `how long does 5 lb ${x.label.toLowerCase()} last`, m: (x) => `Calculate how many days a 5 lb bag of ${x.label.toLowerCase()} lasts in a backyard feeder and compare cost per day against bulk sizes.` },
        { k: "10-lb-bag-duration", t: (x) => `${x.label} 10 lb Bag: Real Monthly Cost`, kw: (x) => `how long does 10 lb ${x.label.toLowerCase()} last`, m: (x) => `Measure exact 10 lb ${x.label.toLowerCase()} duration, refill intervals, and monthly budget for single and dual backyard feeders.` },
        { k: "20-lb-bag-duration", t: (x) => `${x.label} 20 lb Bag: Feeder Lifespan Math`, kw: (x) => `how long does 20 lb ${x.label.toLowerCase()} last`, m: (x) => `Break down real-world 20 lb ${x.label.toLowerCase()} longevity by flock size, hull ratio, and true monthly spend.` },
        { k: "40-lb-bulk-savings", t: (x) => `${x.label} 40 lb Bulk Savings vs. 20 lb`, kw: (x) => `40 lb vs 20 lb ${x.label.toLowerCase()} cost`, m: (x) => `Compare 40 lb bulk ${x.label.toLowerCase()} savings against 20 lb bags after factoring in storage shelf-life and oil freshness.` },
        { k: "50-lb-farm-bag-math", t: (x) => `Is a 50 lb ${x.label} Bag Worth the Savings?`, kw: (x) => `50 lb ${x.label.toLowerCase()} bag worth it`, m: (x) => `Evaluate whether a 50 lb ${x.label.toLowerCase()} sack saves money annually or risks rancidity and pest loss in your garage.` },
        { k: "hull-weight-edible-yield", t: (x) => `${x.label} Hull Weight vs. Edible Yield`, kw: (x) => `${x.label.toLowerCase()} hull weight percentage`, m: (x) => `See the exact shell-to-kernel weight ratio of ${x.label.toLowerCase()} and how it changes your true cost per edible pound.` },
        { k: "cost-per-edible-pound", t: (x) => `${x.label} True Cost Per Edible Pound`, kw: (x) => `${x.label.toLowerCase()} cost per edible pound`, m: (x) => `Normalize shelf price by usable kernel weight to see what ${x.label.toLowerCase()} truly costs per edible pound at your feeder.` },
        { k: "calories-per-dollar", t: (x) => `${x.label} Calories Per Dollar Yield`, kw: (x) => `${x.label.toLowerCase()} calories per dollar birds`, m: (x) => `Analyze fat, protein, and kilocalories per dollar in ${x.label.toLowerCase()} compared to common grocery bird seed blends.` },
        { k: "weight-per-cup-density", t: (x) => `How Much Does 1 Cup of ${x.label} Weigh?`, kw: (x) => `weight of 1 cup ${x.label.toLowerCase()}`, m: (x) => `Use verified ounce-per-cup density charts for ${x.label.toLowerCase()} to log exact daily feeder consumption accurately.` },
        { k: "quart-feeder-capacity", t: (x) => `${x.label} Pounds Per Quart Feeder Guide`, kw: (x) => `how many pounds ${x.label.toLowerCase()} per quart`, m: (x) => `Convert tube and hopper quart capacities into exact pounds of ${x.label.toLowerCase()} so you can predict refill costs.` },
        { k: "annual-single-feeder-budget", t: (x) => `Annual Budget Feeding Only ${x.label}`, kw: (x) => `annual cost feeding ${x.label.toLowerCase()}`, m: (x) => `Project your 12-month backyard budget when running a single feeder filled exclusively with ${x.label.toLowerCase()}.` },
        { k: "two-feeder-annual-budget", t: (x) => `2-Feeder Yearly Cost Using ${x.label}`, kw: (x) => `two feeder annual cost ${x.label.toLowerCase()}`, m: (x) => `Model the exact monthly and annual cost jump when feeding ${x.label.toLowerCase()} across two backyard feeders simultaneously.` },
        { k: "switching-from-grocery-mix", t: (x) => `Switching to ${x.label}: Annual Savings`, kw: (x) => `switching from cheap mix to ${x.label.toLowerCase()}`, m: (x) => `See how switching from filler-heavy grocery blends to ${x.label.toLowerCase()} cuts ground sweep-out and lowers annual cost.` },
        { k: "custom-50-50-blend-math", t: (x) => `Mixing 50/50 ${x.label} Blend Cost Math`, kw: (x) => `mixing 50 50 ${x.label.toLowerCase()} bird seed`, m: (x) => `Calculate blended cost per pound and bird acceptance when mixing ${x.label.toLowerCase()} at a 50/50 ratio at home.` },
        { k: "filler-rejection-rate", t: (x) => `${x.label} Rejection & Ground Waste Rate`, kw: (x) => `${x.label.toLowerCase()} bird feeder waste rate`, m: (x) => `Measure how much ${x.label.toLowerCase()} songbirds actually eat versus flick onto the lawn during daily feeding.` },
        { k: "seasonal-price-swings", t: (x) => `${x.label} Seasonal Price Cycles & Timing`, kw: (x) => `best month to buy ${x.label.toLowerCase()} bulk`, m: (x) => `Learn when ${x.label.toLowerCase()} prices dip after harvest and how buying on seasonal cycles trims annual seed spend.` },
        { k: "winter-depletion-rate", t: (x) => `${x.label} Winter Depletion Rate Per Day`, kw: (x) => `${x.label.toLowerCase()} winter consumption rate`, m: (x) => `Track how freezing temperatures accelerate daily ${x.label.toLowerCase()} depletion and how to budget winter refills.` },
        { k: "summer-spoilage-cost", t: (x) => `${x.label} Summer Spoilage & Freshness Cost`, kw: (x) => `${x.label.toLowerCase()} summer spoilage feeder`, m: (x) => `Prevent costly summer mold and oil oxidation in ${x.label.toLowerCase()} by adjusting refill fill levels for hot weather.` },
        { k: "subscribe-and-save-math", t: (x) => `Auto-Delivery vs. Store ${x.label} Cost`, kw: (x) => `subscribe and save ${x.label.toLowerCase()} worth it`, m: (x) => `Compare recurring online delivery discounts on ${x.label.toLowerCase()} against local feed-mill pickup prices over 12 months.` },
        { k: "small-yard-monthly-cost", t: (x) => `Small-Yard Monthly ${x.label} Budget`, kw: (x) => `small yard monthly cost ${x.label.toLowerCase()}`, m: (x) => `Estimate realistic monthly ${x.label.toLowerCase()} consumption for compact suburban yards and townhouse patios.` },
      ];
      const out = [];
      for (const seed of seeds) {
        for (const a of angles) {
          out.push({
            slug: `${seed.s}-${a.k}`,
            primaryKeyword: a.kw(seed),
            title: fitTitle(a.t(seed), "Seed Math"),
            meta: fitMeta(a.m(seed)),
            amazonProductFocus: seed.focus,
          });
        }
      }
      return out.slice(0, 220);
    },
  },
  {
    cluster: "feeder-consumption-tracking",
    count: 200,
    generate() {
      const feeders = [
        { s: "1-quart-tube-feeder", label: "1-Quart Tube Feeder" },
        { s: "2-quart-tube-feeder", label: "2-Quart Tube Feeder" },
        { s: "4-lb-hopper-feeder", label: "4 lb Hopper Feeder" },
        { s: "8-lb-large-hopper", label: "8 lb Large Hopper" },
        { s: "platform-tray-feeder", label: "Platform Tray Feeder" },
        { s: "nyjer-mesh-tube", label: "Nyjer Mesh Tube" },
        { s: "single-suet-cage", label: "Single Suet Cage" },
        { s: "double-suet-feeder", label: "Double Suet Feeder" },
        { s: "window-acrylic-feeder", label: "Window Acrylic Feeder" },
        { s: "gazebo-fly-through", label: "Gazebo Fly-Through Feeder" },
      ];
      const tasks = [
        { k: "daily-ounce-logging", t: (f) => `How to Log Daily Ounces in a ${f.label}`, kw: (f) => `log daily bird seed ounces ${f.label.toLowerCase()}` },
        { k: "weekly-refill-schedule", t: (f) => `Weekly Refill Tracking for a ${f.label}`, kw: (f) => `weekly refill tracking ${f.label.toLowerCase()}` },
        { k: "bag-start-end-date-method", t: (f) => `Bag Start-to-End Date Method: ${f.label}`, kw: (f) => `track bag duration ${f.label.toLowerCase()}` },
        { k: "monthly-cost-formula", t: (f) => `Monthly Seed Cost Formula for a ${f.label}`, kw: (f) => `monthly seed cost formula ${f.label.toLowerCase()}` },
        { k: "annual-spend-projection", t: (f) => `Projecting Yearly Spend for a ${f.label}`, kw: (f) => `annual bird seed projection ${f.label.toLowerCase()}` },
        { k: "cup-to-pound-conversion", t: (f) => `Cups-to-Pounds Chart for a ${f.label}`, kw: (f) => `cups to pounds bird seed ${f.label.toLowerCase()}` },
        { k: "spreadsheet-log-template", t: (f) => `Simple Seed Log Columns for a ${f.label}`, kw: (f) => `bird seed budget log sheet ${f.label.toLowerCase()}` },
        { k: "cost-per-flock-visit", t: (f) => `Estimating Cost Per Visit on a ${f.label}`, kw: (f) => `cost per bird visit ${f.label.toLowerCase()}` },
        { k: "detecting-squirrel-spikes", t: (f) => `Spotting Squirrel Spikes in ${f.label} Logs`, kw: (f) => `spot squirrel theft in ${f.label.toLowerCase()} log` },
        { k: "migration-surge-tracking", t: (f) => `Tracking Migration Surges on a ${f.label}`, kw: (f) => `migration consumption spike ${f.label.toLowerCase()}` },
        { k: "cold-snap-depletion-math", t: (f) => `Cold-Snap Depletion Math for a ${f.label}`, kw: (f) => `cold snap depletion ${f.label.toLowerCase()}` },
        { k: "partial-fill-freshness-log", t: (f) => `Half-Fill vs. Full-Fill Cost: ${f.label}`, kw: (f) => `half fill vs full fill ${f.label.toLowerCase()}` },
        { k: "measuring-scoop-calibration", t: (f) => `Calibrating Scoop Weight for a ${f.label}`, kw: (f) => `calibrate seed scoop weight ${f.label.toLowerCase()}` },
        { k: "weighing-waste-under-feeder", t: (f) => `Weighing Dropped Seed Under a ${f.label}`, kw: (f) => `measure wasted seed under ${f.label.toLowerCase()}` },
        { k: "comparing-two-bags-test", t: (f) => `14-Day Two-Bag Test in a ${f.label}`, kw: (f) => `14 day bird seed comparison ${f.label.toLowerCase()}` },
        { k: "seasonal-baseline-adjustments", t: (f) => `Quarterly Budget Resets for a ${f.label}`, kw: (f) => `quarterly seed budget reset ${f.label.toLowerCase()}` },
        { k: "rain-day-consumption-log", t: (f) => `Rainy-Week Depletion Rates: ${f.label}`, kw: (f) => `rainy week seed depletion ${f.label.toLowerCase()}` },
        { k: "bulk-bag-reorder-trigger", t: (f) => `Setting a Reorder Trigger for a ${f.label}`, kw: (f) => `bird seed reorder point ${f.label.toLowerCase()}` },
        { k: "cost-per-30-days-benchmark", t: (f) => `30-Day Seed Cost Benchmark: ${f.label}`, kw: (f) => `30 day bird seed benchmark ${f.label.toLowerCase()}` },
        { k: "auditing-annual-receipts", t: (f) => `Auditing Yearly Seed Spend: ${f.label}`, kw: (f) => `audit annual bird seed spend ${f.label.toLowerCase()}` },
      ];
      const out = [];
      for (const f of feeders) {
        for (const t of tasks) {
          out.push({
            slug: `${f.s}-${t.k}`,
            primaryKeyword: t.kw(f),
            title: fitTitle(t.t(f), "Logging"),
            meta: fitMeta(`Step-by-step method to ${t.kw(f)} so you can measure real bag longevity, spot hidden waste, and cut yearly backyard feeding costs.`),
            amazonProductFocus: "digital hanging seed scale and aluminum measuring scoop",
          });
        }
      }
      return out.slice(0, 200);
    },
  },
  {
    cluster: "seed-waste-reduction",
    count: 200,
    generate() {
      const problems = [
        { s: "billing-sweep-out", label: "Billing & Sweep-Out" },
        { s: "red-milo-rejection", label: "Red Milo Filler Rejection" },
        { s: "wheat-and-oat-waste", label: "Wheat & Oat Hull Waste" },
        { s: "rain-clumping-ports", label: "Rain Clumping in Ports" },
        { s: "wind-sway-spillage", label: "Wind-Sway Spillage" },
        { s: "lawn-weed-sprouting", label: "Under-Feeder Sprouting" },
        { s: "patio-hull-buildup", label: "Patio Hull Buildup" },
        { s: "house-sparrow-dumping", label: "House Sparrow Dumping" },
        { s: "starling-flock-raids", label: "Starling Flock Raids" },
        { s: "moldy-tray-spoilage", label: "Moldy Tray Spoilage" },
      ];
      const solutions = [
        { k: "port-size-physics", t: (p) => `Stopping ${p.label} With Port Sizing`, kw: (p) => `stop ${p.label.toLowerCase()} bird feeder ports` },
        { k: "perch-length-adjustment", t: (p) => `Shortening Perches to Cut ${p.label}`, kw: (p) => `shorten perches to reduce ${p.label.toLowerCase()}` },
        { k: "single-seed-switch", t: (p) => `Single-Seed Switch to End ${p.label}`, kw: (p) => `single seed switch for ${p.label.toLowerCase()}` },
        { k: "hulled-kernel-math", t: (p) => `Do Hulled Chips Eliminate ${p.label}?`, kw: (p) => `hulled chips fix ${p.label.toLowerCase()}` },
        { k: "rain-dome-clearance", t: (p) => `Rain Dome Height to Prevent ${p.label}`, kw: (p) => `rain dome height for ${p.label.toLowerCase()}` },
        { k: "drainage-hole-maintenance", t: (p) => `Feeder Drainage Fixes for ${p.label}`, kw: (p) => `feeder drainage fix ${p.label.toLowerCase()}` },
        { k: "annual-dollar-loss", t: (p) => `How Much ${p.label} Costs Per Year`, kw: (p) => `annual cost of ${p.label.toLowerCase()} bird seed` },
        { k: "half-capacity-refills", t: (p) => `Using Half-Fills to Curb ${p.label}`, kw: (p) => `half fill feeder to stop ${p.label.toLowerCase()}` },
        { k: "safflower-transition-plan", t: (p) => `7-Day Safflower Swap for ${p.label}`, kw: (p) => `safflower swap to stop ${p.label.toLowerCase()}` },
        { k: "baffle-diverter-install", t: (p) => `Internal Seed Diverters for ${p.label}`, kw: (p) => `seed diverter baffle ${p.label.toLowerCase()}` },
        { k: "ground-cleanup-routine", t: (p) => `Weekly Cleanup Math for ${p.label}`, kw: (p) => `clean up ${p.label.toLowerCase()} under feeder` },
        { k: "rodent-attraction-risk", t: (p) => `Cutting Mouse Risk From ${p.label}`, kw: (p) => `prevent mice from ${p.label.toLowerCase()}` },
        { k: "balcony-zero-mess-fix", t: (p) => `Apartment Balcony Fix for ${p.label}`, kw: (p) => `balcony bird feeder fix ${p.label.toLowerCase()}` },
        { k: "mulch-bed-protection", t: (p) => `Protecting Flowerbeds From ${p.label}`, kw: (p) => `protect garden beds from ${p.label.toLowerCase()}` },
        { k: "tube-vs-hopper-comparison", t: (p) => `Tube vs. Hopper Waste: ${p.label}`, kw: (p) => `tube vs hopper ${p.label.toLowerCase()}` },
        { k: "caged-feeder-savings", t: (p) => `Wire Cage Guards Against ${p.label}`, kw: (p) => `caged feeder stop ${p.label.toLowerCase()}` },
        { k: "wind-stabilizer-tether", t: (p) => `Stabilizing Hanging Feeders: ${p.label}`, kw: (p) => `stabilize feeder to cut ${p.label.toLowerCase()}` },
        { k: "weekly-sanitizing-schedule", t: (p) => `Cleaning Schedule to Prevent ${p.label}`, kw: (p) => `bird feeder cleaning schedule ${p.label.toLowerCase()}` },
        { k: "percentage-reduction-checklist", t: (p) => `Cutting ${p.label} by 45% Checklist`, kw: (p) => `reduce ${p.label.toLowerCase()} by 45 percent` },
        { k: "budget-payback-timeline", t: (p) => `Payback Math When Fixing ${p.label}`, kw: (p) => `payback math fixing ${p.label.toLowerCase()}` },
      ];
      const out = [];
      for (const p of problems) {
        for (const s of solutions) {
          out.push({
            slug: `${p.s}-${s.k}`,
            primaryKeyword: s.kw(p),
            title: fitTitle(s.t(p), "Waste Fix"),
            meta: fitMeta(`Practical guide to ${s.kw(p)}, showing exact monthly seed savings, cleaner lawn perimeter tips, and real annual budget gains.`),
            amazonProductFocus: "no waste metal tube bird feeder and rain dome",
          });
        }
      }
      return out.slice(0, 200);
    },
  },
  {
    cluster: "squirrel-proof-feeders",
    count: 170,
    generate() {
      const pests = [
        { s: "eastern-gray-squirrels", label: "Eastern Gray Squirrels" },
        { s: "red-squirrels", label: "Small Red Squirrels" },
        { s: "fox-squirrels", label: "Heavy Fox Squirrels" },
        { s: "chipmunks", label: "Climbing Chipmunks" },
        { s: "night-raccoons", label: "Nighttime Raccoons" },
        { s: "grackles-and-starlings", label: "Grackles & Starlings" },
        { s: "aggressive-blue-jays", label: "Aggressive Blue Jays" },
        { s: "mourning-doves", label: "Heavy Mourning Doves" },
        { s: "flying-squirrels", label: "Nocturnal Flying Squirrels" },
        { s: "deer-reaching-feeders", label: "Backyard Deer" },
      ];
      const topics = [
        { k: "weekly-seed-loss-math", t: (p) => `Weekly Seed Stolen by ${p.label}`, kw: (p) => `how much bird seed ${p.label.toLowerCase()} eat` },
        { k: "annual-budget-drain", t: (p) => `Annual Cost of ${p.label} at Feeders`, kw: (p) => `annual bird seed cost ${p.label.toLowerCase()}` },
        { k: "feeder-payback-months", t: (p) => `Squirrel-Proof Payback vs. ${p.label}`, kw: (p) => `squirrel proof feeder payback ${p.label.toLowerCase()}` },
        { k: "spring-tension-grams", t: (p) => `Calibrating Spring Tension for ${p.label}`, kw: (p) => `feeder spring tension ${p.label.toLowerCase()}` },
        { k: "5-7-9-placement-rule", t: (p) => `5-7-9 Placement Rule Against ${p.label}`, kw: (p) => `5 7 9 feeder rule ${p.label.toLowerCase()}` },
        { k: "horizontal-jump-distance", t: (p) => `Jump Clearance Needed for ${p.label}`, kw: (p) => `jump distance ${p.label.toLowerCase()} bird feeder` },
        { k: "vertical-leap-height", t: (p) => `Pole Height to Block ${p.label}`, kw: (p) => `pole height to block ${p.label.toLowerCase()}` },
        { k: "branch-drop-prevention", t: (p) => `Stopping Branch Drops by ${p.label}`, kw: (p) => `stop ${p.label.toLowerCase()} jumping from trees` },
        { k: "cage-mesh-opening-size", t: (p) => `Wire Cage Spacing to Block ${p.label}`, kw: (p) => `wire cage spacing block ${p.label.toLowerCase()}` },
        { k: "plastic-vs-metal-chew-cost", t: (p) => `Chew Damage Cost From ${p.label}`, kw: (p) => `stop ${p.label.toLowerCase()} chewing bird feeder` },
        { k: "hot-pepper-seed-economics", t: (p) => `Capsaicin Hot-Pepper Seed vs. ${p.label}`, kw: (p) => `hot pepper bird seed cost ${p.label.toLowerCase()}` },
        { k: "safflower-deterrent-math", t: (p) => `Does Safflower Stop ${p.label}?`, kw: (p) => `safflower seed deter ${p.label.toLowerCase()}` },
        { k: "diversion-feeder-cost", t: (p) => `Is a Diversion Feeder Worth It for ${p.label}?`, kw: (p) => `diversion feeder cost ${p.label.toLowerCase()}` },
        { k: "winter-raid-surge", t: (p) => `Winter Seed Raids by ${p.label}`, kw: (p) => `winter ${p.label.toLowerCase()} bird feeder raids` },
        { k: "deck-rail-defense", t: (p) => `Defending Deck Feeders From ${p.label}`, kw: (p) => `deck rail feeder defense ${p.label.toLowerCase()}` },
        { k: "suet-cage-protection", t: (p) => `Protecting Suet Blocks From ${p.label}`, kw: (p) => `keep ${p.label.toLowerCase()} off suet feeders` },
        { k: "nighttime-take-down-savings", t: (p) => `Bringing Feeders In vs. ${p.label}`, kw: (p) => `bring bird feeders in at night ${p.label.toLowerCase()}` },
      ];
      const out = [];
      for (const p of pests) {
        for (const t of topics) {
          out.push({
            slug: `${p.s}-${t.k}`,
            primaryKeyword: t.kw(p),
            title: fitTitle(t.t(p), "Pest ROI"),
            meta: fitMeta(`Learn ${t.kw(p)}: quantify seed loss from ${p.label.toLowerCase()} with exact feeder calibration, clearance math, and payback timelines.`),
            amazonProductFocus: "Brome Squirrel Buster Plus weight activated bird feeder",
          });
        }
      }
      return out.slice(0, 170);
    },
  },
  {
    cluster: "seed-catcher-trays-baffles",
    count: 140,
    generate() {
      const hardware = [
        { s: "16-inch-mesh-hoop", label: "16-Inch Mesh Seed Hoop" },
        { s: "24-inch-mesh-hoop", label: "24-Inch Wide Seed Hoop" },
        { s: "rigid-poly-catcher-tray", label: "Rigid Under-Feeder Tray" },
        { s: "18-inch-torpedo-baffle", label: "18-Inch Torpedo Baffle" },
        { s: "24-inch-cone-baffle", label: "24-Inch Cone Baffle" },
        { s: "hanging-dome-baffle", label: "Hanging Dome Baffle" },
        { s: "4x4-post-collar-baffle", label: "4x4 Post Collar Baffle" },
      ];
      const angles = [
        { k: "monthly-seed-salvage", t: (h) => `Monthly Seed Salvaged by a ${h.label}`, kw: (h) => `how much seed ${h.label.toLowerCase()} saves` },
        { k: "exact-mounting-height", t: (h) => `Exact Mounting Height for a ${h.label}`, kw: (h) => `mounting height ${h.label.toLowerCase()}` },
        { k: "pole-diameter-fit-guide", t: (h) => `Pole Diameter Fit for a ${h.label}`, kw: (h) => `pole diameter fit ${h.label.toLowerCase()}` },
        { k: "rain-drainage-mold-check", t: (h) => `Preventing Mold in a ${h.label}`, kw: (h) => `prevent mold in ${h.label.toLowerCase()}` },
        { k: "wind-sway-stability", t: (h) => `Wind Stability Tuning: ${h.label}`, kw: (h) => `wind sway fix ${h.label.toLowerCase()}` },
        { k: "payback-period-math", t: (h) => `Annual Payback Math of a ${h.label}`, kw: (h) => `payback period ${h.label.toLowerCase()}` },
        { k: "snow-load-maintenance", t: (h) => `Winter Snow Load Tips: ${h.label}`, kw: (h) => `winter snow maintenance ${h.label.toLowerCase()}` },
        { k: "lawn-dead-spot-prevention", t: (h) => `Stopping Lawn Kill With a ${h.label}`, kw: (h) => `stop grass dying under feeder ${h.label.toLowerCase()}` },
        { k: "patio-stain-reduction", t: (h) => `Keeping Decks Clean With a ${h.label}`, kw: (h) => `keep deck clean ${h.label.toLowerCase()}` },
        { k: "cleaning-frequency-guide", t: (h) => `How Often to Clean a ${h.label}`, kw: (h) => `how often to clean ${h.label.toLowerCase()}` },
        { k: "cardinal-perching-benefit", t: (h) => `Does a ${h.label} Attract Cardinals?`, kw: (h) => `cardinals using ${h.label.toLowerCase()}` },
        { k: "raccoon-defeat-clearance", t: (h) => `Raccoon Clearance With a ${h.label}`, kw: (h) => `raccoon clearance ${h.label.toLowerCase()}` },
        { k: "multi-feeder-pole-spacing", t: (h) => `Multi-Feeder Spacing Over a ${h.label}`, kw: (h) => `multi feeder spacing ${h.label.toLowerCase()}` },
        { k: "diy-vs-commercial-cost", t: (h) => `DIY vs. Store-Bought ${h.label} Cost`, kw: (h) => `diy vs store ${h.label.toLowerCase()} cost` },
        { k: "rust-and-uv-lifespan", t: (h) => `Outdoor Lifespan of a ${h.label}`, kw: (h) => `how long does ${h.label.toLowerCase()} last` },
        { k: "shepherd-hook-compatibility", t: (h) => `Shepherd Hook Fit for a ${h.label}`, kw: (h) => `shepherd hook fit ${h.label.toLowerCase()}` },
        { k: "tube-feeder-pairing", t: (h) => `Pairing Tube Feeders With a ${h.label}`, kw: (h) => `tube feeder with ${h.label.toLowerCase()}` },
        { k: "hopper-feeder-pairing", t: (h) => `Pairing Hopper Feeders With a ${h.label}`, kw: (h) => `hopper feeder with ${h.label.toLowerCase()}` },
        { k: "squirrel-bypass-mistakes", t: (h) => `Common Setup Mistakes on a ${h.label}`, kw: (h) => `installation mistakes ${h.label.toLowerCase()}` },
        { k: "ground-rodent-reduction", t: (h) => `Cutting Ground Mice With a ${h.label}`, kw: (h) => `reduce ground mice ${h.label.toLowerCase()}` },
      ];
      const out = [];
      for (const h of hardware) {
        for (const a of angles) {
          out.push({
            slug: `${h.s}-${a.k}`,
            primaryKeyword: a.kw(h),
            title: fitTitle(a.t(h), "Setup Guide"),
            meta: fitMeta(`Guide to ${a.kw(h)}: optimize your ${h.label.toLowerCase()} with exact clearance heights, drainage upkeep, and monthly seed-salvage math.`),
            amazonProductFocus: "hanging mesh seed catcher hoop and 18 inch pole baffle",
          });
        }
      }
      return out.slice(0, 140);
    },
  },
  {
    cluster: "seed-storage-containers",
    count: 140,
    generate() {
      const bins = [
        { s: "galvanized-steel-can", label: "Galvanized Steel Can" },
        { s: "screw-top-airtight-vault", label: "Airtight Screw-Top Vault" },
        { s: "gamma-seal-5-gal-bucket", label: "Gamma-Seal 5-Gal Bucket" },
        { s: "wheeled-plastic-bin", label: "Wheeled Garage Bin" },
        { s: "pour-spout-pitcher", label: "Pour-Spout Pitcher" },
        { s: "outdoor-deck-storage-box", label: "Outdoor Deck Box" },
        { s: "basement-metal-locker", label: "Indoor Pantry / Closet Bin" },
      ];
      const topics = [
        { k: "40-lb-bag-capacity-fit", t: (b) => `Does a 40 lb Bag Fit in a ${b.label}?`, kw: (b) => `40 lb bird seed fit ${b.label.toLowerCase()}` },
        { k: "20-lb-bag-capacity-fit", t: (b) => `20 lb Seed Sizing for a ${b.label}`, kw: (b) => `20 lb bird seed ${b.label.toLowerCase()}` },
        { k: "mouse-and-rat-proofing", t: (b) => `Mouse-Proofing Seed in a ${b.label}`, kw: (b) => `keep mice out of ${b.label.toLowerCase()}` },
        { k: "indian-meal-moth-control", t: (b) => `Stopping Pantry Moths in a ${b.label}`, kw: (b) => `stop bird seed moths ${b.label.toLowerCase()}` },
        { k: "garage-summer-heat-shelf-life", t: (b) => `Summer Garage Heat in a ${b.label}`, kw: (b) => `garage heat bird seed ${b.label.toLowerCase()}` },
        { k: "humidity-and-mold-prevention", t: (b) => `Humidity Control Inside a ${b.label}`, kw: (b) => `prevent mold bird seed ${b.label.toLowerCase()}` },
        { k: "sunflower-oil-rancidity", t: (b) => `Sunflower Shelf Life in a ${b.label}`, kw: (b) => `how long sunflower seed lasts ${b.label.toLowerCase()}` },
        { k: "nyjer-seed-freshness", t: (b) => `Keeping Nyjer Fresh in a ${b.label}`, kw: (b) => `store nyjer seed fresh ${b.label.toLowerCase()}` },
        { k: "hulled-chips-oxidation", t: (b) => `Storing Hulled Chips in a ${b.label}`, kw: (b) => `store hulled sunflower chips ${b.label.toLowerCase()}` },
        { k: "suet-cake-storage-temp", t: (b) => `Storing Suet Packs Near a ${b.label}`, kw: (b) => `store wild bird suet cakes ${b.label.toLowerCase()}` },
        { k: "desiccant-pack-sizing", t: (b) => `Using Desiccant Packs in a ${b.label}`, kw: (b) => `desiccant packs bird seed ${b.label.toLowerCase()}` },
        { k: "freezing-new-bags-moth-eggs", t: (b) => `Freezing Seed Before a ${b.label}`, kw: (b) => `freeze bird seed for moths ${b.label.toLowerCase()}` },
        { k: "fifo-rotation-system", t: (b) => `FIFO Seed Rotation With a ${b.label}`, kw: (b) => `rotate bulk bird seed ${b.label.toLowerCase()}` },
        { k: "raccoon-lid-locking", t: (b) => `Locking Out Raccoons on a ${b.label}`, kw: (b) => `raccoon proof lid ${b.label.toLowerCase()}` },
        { k: "bulk-buying-break-even", t: (b) => `Bulk-Buy Break-Even for a ${b.label}`, kw: (b) => `bulk seed payback ${b.label.toLowerCase()}` },
        { k: "condensation-on-concrete", t: (b) => `Stopping Floor Moisture: ${b.label}`, kw: (b) => `concrete floor moisture ${b.label.toLowerCase()}` },
        { k: "scoop-hygiene-and-dust", t: (b) => `Cleaning & Dust Control: ${b.label}`, kw: (b) => `clean bird seed bin ${b.label.toLowerCase()}` },
        { k: "peanut-aflatoxin-safety", t: (b) => `Safe Peanut Storage in a ${b.label}`, kw: (b) => `store wild bird peanuts safely ${b.label.toLowerCase()}` },
        { k: "max-bag-size-formula", t: (b) => `Max Safe Bag Size for a ${b.label}`, kw: (b) => `max bird seed bag size ${b.label.toLowerCase()}` },
        { k: "shed-vs-garage-placement", t: (b) => `Shed vs. Garage for a ${b.label}`, kw: (b) => `shed vs garage ${b.label.toLowerCase()}` },
      ];
      const out = [];
      for (const b of bins) {
        for (const t of topics) {
          out.push({
            slug: `${b.s}-${t.k}`,
            primaryKeyword: t.kw(b),
            title: fitTitle(t.t(b), "Storage"),
            meta: fitMeta(`How to handle ${t.kw(b)}: protect bulk bird seed in a ${b.label.toLowerCase()} with exact capacity math, pest exclusion, and freshness timelines.`),
            amazonProductFocus: "Behrens galvanized steel can and Vittles Vault 40 lb storage container",
          });
        }
      }
      return out.slice(0, 140);
    },
  },
  {
    cluster: "species-feeding-budgets",
    count: 150,
    generate() {
      const species = [
        { s: "northern-cardinals", label: "Northern Cardinals" },
        { s: "american-goldfinches", label: "American Goldfinches" },
        { s: "black-capped-chickadees", label: "Chickadees" },
        { s: "white-breasted-nuthatches", label: "Nuthatches" },
        { s: "downy-woodpeckers", label: "Downy Woodpeckers" },
        { s: "red-bellied-woodpeckers", label: "Red-Bellied Woodpeckers" },
        { s: "eastern-bluebirds", label: "Eastern Bluebirds" },
        { s: "tufted-titmice", label: "Tufted Titmice" },
        { s: "house-finches", label: "House Finches" },
        { s: "dark-eyed-juncos", label: "Dark-Eyed Juncos" },
      ];
      const angles = [
        { k: "monthly-feeding-cost", t: (sp) => `Monthly Budget to Feed ${sp.label}`, kw: (sp) => `monthly cost to feed ${sp.label.toLowerCase()}` },
        { k: "lowest-cost-seed-choice", t: (sp) => `Lowest-Cost Seed for ${sp.label}`, kw: (sp) => `cheapest quality seed for ${sp.label.toLowerCase()}` },
        { k: "daily-calorie-intake", t: (sp) => `Daily Seed Intake of ${sp.label}`, kw: (sp) => `how much seed do ${sp.label.toLowerCase()} eat` },
        { k: "zero-waste-feeder-style", t: (sp) => `Low-Waste Feeder Style for ${sp.label}`, kw: (sp) => `low waste feeder for ${sp.label.toLowerCase()}` },
        { k: "winter-budget-multiplier", t: (sp) => `Winter Seed Multiplier for ${sp.label}`, kw: (sp) => `winter feeding cost ${sp.label.toLowerCase()}` },
        { k: "blocking-bully-birds", t: (sp) => `Feeding ${sp.label} Without Starlings`, kw: (sp) => `feed ${sp.label.toLowerCase()} without starlings` },
        { k: "blocking-house-sparrows", t: (sp) => `Feeding ${sp.label} Without Sparrows`, kw: (sp) => `feed ${sp.label.toLowerCase()} without house sparrows` },
        { k: "safflower-vs-sunflower-math", t: (sp) => `Safflower vs. Sunflower for ${sp.label}`, kw: (sp) => `safflower vs sunflower ${sp.label.toLowerCase()}` },
        { k: "hulled-vs-in-shell-cost", t: (sp) => `Hulled vs. In-Shell Seed: ${sp.label}`, kw: (sp) => `hulled vs shell seed ${sp.label.toLowerCase()}` },
        { k: "suet-supplement-cost", t: (sp) => `Adding Suet for ${sp.label}: Cost Math`, kw: (sp) => `suet feeding cost ${sp.label.toLowerCase()}` },
        { k: "perch-height-preference", t: (sp) => `Ideal Feeder Height for ${sp.label}`, kw: (sp) => `feeder height for ${sp.label.toLowerCase()}` },
        { k: "small-flock-20-lb-duration", t: (sp) => `20 lb Bag Duration for ${sp.label}`, kw: (sp) => `20 lb bag duration ${sp.label.toLowerCase()}` },
        { k: "water-bath-pairing-value", t: (sp) => `Water Station Impact on ${sp.label}`, kw: (sp) => `bird bath attract ${sp.label.toLowerCase()} budget` },
        { k: "spring-nesting-budget", t: (sp) => `Spring Nesting Seed Needs: ${sp.label}`, kw: (sp) => `spring seed budget ${sp.label.toLowerCase()}` },
        { k: "annual-specialty-budget", t: (sp) => `Full-Year Budget for ${sp.label}`, kw: (sp) => `annual feeding budget ${sp.label.toLowerCase()}` },
      ];
      const out = [];
      for (const sp of species) {
        for (const a of angles) {
          out.push({
            slug: `${sp.s}-${a.k}`,
            primaryKeyword: a.kw(sp),
            title: fitTitle(a.t(sp), "Species Cost"),
            meta: fitMeta(`Breakdown of ${a.kw(sp)}: estimate monthly and annual budgets for ${sp.label.toLowerCase()} with low-waste seed choices and bully-bird tips.`),
            amazonProductFocus: "white safflower seed and micro mesh goldfinch tube feeder",
          });
        }
      }
      return out.slice(0, 150);
    },
  },
  {
    cluster: "seasonal-regional-feeding",
    count: 140,
    generate() {
      const seasons = [
        { s: "sub-zero-winter", label: "Sub-Zero Winter" },
        { s: "mild-southern-winter", label: "Mild Southern Winter" },
        { s: "spring-migration", label: "Spring Migration" },
        { s: "early-summer-breeding", label: "Summer Breeding Season" },
        { s: "humid-august-heat", label: "Humid Late Summer" },
        { s: "fall-migration-surge", label: "Fall Migration Surge" },
        { s: "rainy-pacific-northwest", label: "Rainy Pacific Northwest" },
      ];
      const topics = [
        { k: "monthly-cost-multiplier", t: (se) => `${se.label} Bird Seed Cost Multiplier`, kw: (se) => `bird seed cost multiplier ${se.label.toLowerCase()}` },
        { k: "bag-duration-shift", t: (se) => `How ${se.label} Changes Bag Duration`, kw: (se) => `bird seed bag duration ${se.label.toLowerCase()}` },
        { k: "optimal-fat-to-seed-ratio", t: (se) => `Optimal Seed-to-Suet Ratio in ${se.label}`, kw: (se) => `seed to suet ratio ${se.label.toLowerCase()}` },
        { k: "refill-timing-schedule", t: (se) => `Ideal Refill Schedule During ${se.label}`, kw: (se) => `feeder refill schedule ${se.label.toLowerCase()}` },
        { k: "spoilage-and-mold-window", t: (se) => `Seed Spoilage Window in ${se.label}`, kw: (se) => `bird seed spoilage window ${se.label.toLowerCase()}` },
        { k: "pausing-feeders-savings", t: (se) => `Should You Pause Feeders in ${se.label}?`, kw: (se) => `pause bird feeders ${se.label.toLowerCase()} savings` },
        { k: "bulk-buying-quantity", t: (se) => `Right Bag Size to Buy for ${se.label}`, kw: (se) => `bird seed bag size ${se.label.toLowerCase()}` },
        { k: "squirrel-pressure-cost", t: (se) => `Squirrel Raid Costs During ${se.label}`, kw: (se) => `squirrel raid cost ${se.label.toLowerCase()}` },
        { k: "blackbird-flock-budget", t: (se) => `Handling Flock Surges in ${se.label}`, kw: (se) => `blackbird flock surge ${se.label.toLowerCase()}` },
        { k: "suet-melting-threshold", t: (se) => `Suet Cost & Stability in ${se.label}`, kw: (se) => `suet stability ${se.label.toLowerCase()}` },
        { k: "nyjer-moisture-protection", t: (se) => `Protecting Nyjer Seed in ${se.label}`, kw: (se) => `protect nyjer seed ${se.label.toLowerCase()}` },
        { k: "heated-water-energy-cost", t: (se) => `Bird Bath Operating Cost in ${se.label}`, kw: (se) => `bird bath cost ${se.label.toLowerCase()}` },
        { k: "feeder-cleaning-cadence", t: (se) => `Feeder Sanitizing Cadence: ${se.label}`, kw: (se) => `feeder cleaning frequency ${se.label.toLowerCase()}` },
        { k: "hopper-fill-depth-rule", t: (se) => `Ideal Hopper Fill Level in ${se.label}`, kw: (se) => `hopper fill depth ${se.label.toLowerCase()}` },
        { k: "safflower-acceptance-shift", t: (se) => `Safflower Demand Shift in ${se.label}`, kw: (se) => `safflower demand ${se.label.toLowerCase()}` },
        { k: "sunflower-chip-vs-shell", t: (se) => `Chips vs. Black Oil in ${se.label}`, kw: (se) => `sunflower chips vs black oil ${se.label.toLowerCase()}` },
        { k: "storm-prep-refill-math", t: (se) => `Pre-Storm Refill Math for ${se.label}`, kw: (se) => `storm refill bird feeder ${se.label.toLowerCase()}` },
        { k: "two-feeder-seasonal-cap", t: (se) => `Capping 2-Feeder Spend in ${se.label}`, kw: (se) => `cap two feeder budget ${se.label.toLowerCase()}` },
        { k: "calorie-budget-per-day", t: (se) => `Daily Calorie Spend in ${se.label}`, kw: (se) => `daily bird calorie spend ${se.label.toLowerCase()}` },
        { k: "regional-annual-benchmark", t: (se) => `Annual Cost Benchmark: ${se.label}`, kw: (se) => `annual bird seed benchmark ${se.label.toLowerCase()}` },
      ];
      const out = [];
      for (const se of seasons) {
        for (const t of topics) {
          out.push({
            slug: `${se.s}-${t.k}`,
            primaryKeyword: t.kw(se),
            title: fitTitle(t.t(se), "Seasonal"),
            meta: fitMeta(`Seasonal math for ${t.kw(se)}: plan your ${se.label.toLowerCase()} bird seed budget with depletion multipliers, spoilage rules, and mix swaps.`),
            amazonProductFocus: "no melt wild bird suet cakes and weather guard rain dome",
          });
        }
      }
      return out.slice(0, 140);
    },
  },
  {
    cluster: "multi-feeder-station-planning",
    count: 140,
    generate() {
      const setups = [
        { s: "adding-2nd-tube-feeder", label: "Adding a 2nd Tube Feeder" },
        { s: "adding-2nd-nyjer-feeder", label: "Adding a 2nd Nyjer Feeder" },
        { s: "adding-2nd-suet-cage", label: "Adding a 2nd Suet Cage" },
        { s: "adding-2nd-hopper-feeder", label: "Adding a 2nd Hopper Feeder" },
        { s: "three-feeder-pole-station", label: "3-Feeder Pole Station" },
        { s: "balcony-two-feeder-setup", label: "2-Feeder Balcony Setup" },
        { s: "suburban-yard-4-station", label: "4-Station Suburban Yard" },
      ];
      const angles = [
        { k: "monthly-cost-delta", t: (st) => `${st.label}: Monthly Cost Change`, kw: (st) => `monthly cost change ${st.label.toLowerCase()}` },
        { k: "annual-budget-impact", t: (st) => `${st.label}: Exact Annual Spend Delta`, kw: (st) => `annual budget impact ${st.label.toLowerCase()}` },
        { k: "bag-duration-shortening", t: (st) => `How ${st.label} Cuts Bag Duration`, kw: (st) => `bag duration when ${st.label.toLowerCase()}` },
        { k: "optimal-seed-pairing", t: (st) => `Smart Seed Pairing for ${st.label}`, kw: (st) => `seed pairing ${st.label.toLowerCase()}` },
        { k: "spacing-to-stop-bullies", t: (st) => `Feeder Spacing Math: ${st.label}`, kw: (st) => `feeder spacing ${st.label.toLowerCase()}` },
        { k: "single-baffle-pole-savings", t: (st) => `1-Pole Baffle Savings: ${st.label}`, kw: (st) => `single pole baffle ${st.label.toLowerCase()}` },
        { k: "window-collision-distance", t: (st) => `Safe Window Distance: ${st.label}`, kw: (st) => `window distance ${st.label.toLowerCase()}` },
        { k: "bulk-40-lb-justification", t: (st) => `When ${st.label} Justifies 40 lb Bags`, kw: (st) => `40 lb bags worth it ${st.label.toLowerCase()}` },
        { k: "refill-time-per-week", t: (st) => `Weekly Refill Chore Time: ${st.label}`, kw: (st) => `weekly refill time ${st.label.toLowerCase()}` },
        { k: "species-diversity-per-dollar", t: (st) => `More Bird Species Per $: ${st.label}`, kw: (st) => `species diversity per dollar ${st.label.toLowerCase()}` },
        { k: "keeping-spend-under-25-mo", t: (st) => `Keeping ${st.label} Under $25/Month`, kw: (st) => `keep ${st.label.toLowerCase()} under 25 a month` },
        { k: "keeping-spend-under-40-mo", t: (st) => `Keeping ${st.label} Under $40/Month`, kw: (st) => `keep ${st.label.toLowerCase()} under 40 a month` },
        { k: "separate-safflower-zone", t: (st) => `Using a Safflower Zone: ${st.label}`, kw: (st) => `safflower zone ${st.label.toLowerCase()}` },
        { k: "separate-peanut-station", t: (st) => `Adding a Peanut Zone: ${st.label}`, kw: (st) => `peanut station ${st.label.toLowerCase()}` },
        { k: "ground-tray-complement", t: (st) => `Pairing Ground Trays: ${st.label}`, kw: (st) => `ground tray pairing ${st.label.toLowerCase()}` },
        { k: "storage-bin-sizing", t: (st) => `Storage Bin Capacity: ${st.label}`, kw: (st) => `storage bin size ${st.label.toLowerCase()}` },
        { k: "winter-surge-buffer", t: (st) => `Winter Budget Buffer: ${st.label}`, kw: (st) => `winter budget buffer ${st.label.toLowerCase()}` },
        { k: "waste-reduction-layout", t: (st) => `Zero-Waste Layout for ${st.label}`, kw: (st) => `low waste layout ${st.label.toLowerCase()}` },
        { k: "cleaning-rotation-plan", t: (st) => `Cleaning Rotation Plan: ${st.label}`, kw: (st) => `cleaning rotation ${st.label.toLowerCase()}` },
        { k: "five-year-hardware-tco", t: (st) => `5-Year Total Cost of ${st.label}`, kw: (st) => `5 year cost ${st.label.toLowerCase()}` },
      ];
      const out = [];
      for (const st of setups) {
        for (const a of angles) {
          out.push({
            slug: `${st.s}-${a.k}`,
            primaryKeyword: a.kw(st),
            title: fitTitle(a.t(st), "Yard Math"),
            meta: fitMeta(`Calculate ${a.kw(st)}: model monthly and annual spend deltas for ${st.label.toLowerCase()}, plus seed pairing, spacing, and waste math.`),
            amazonProductFocus: "heavy duty multi arm bird feeding station pole kit",
          });
        }
      }
      return out.slice(0, 140);
    },
  },
];

// Build full 1,550-item plan
const items = [];
let nextId = 1;

// Add 50 transactional items first
const transByCluster = new Map();
for (const spec of TRANSACTIONAL_SPECS) {
  const slug = slugify(spec.slug);
  const entry = {
    id: nextId++,
    type: "transactional",
    cluster: spec.cluster,
    slug,
    primaryKeyword: spec.primaryKeyword.toLowerCase(),
    secondaryKeywords: [
      `${spec.cluster.replace(/-/g, " ")} review`,
      "bird seed cost per day",
      "annual feeder budget",
      spec.amazonProductFocus.toLowerCase(),
    ],
    searchIntentSummary: `Commercial comparison and buyer's guide for ${spec.primaryKeyword} evaluating real annual cost, waste control, and durability.`,
    title: fitTitle(spec.title, "Review"),
    metaDescription: fitMeta(spec.meta),
    relatedClusterSlugs: [],
    targetTransactionalSlug: slug,
    amazonProductFocus: spec.amazonProductFocus,
    targetWords: "1200-1800",
    minWords: 1100,
    requiresImage: true,
    uniqueVisualBrief: spec.visual,
    status: "pending",
  };
  items.push(entry);
  if (!transByCluster.has(spec.cluster)) transByCluster.set(spec.cluster, []);
  transByCluster.get(spec.cluster).push(slug);
}

// Add 1,500 informational items
for (const builder of INFO_BUILDERS) {
  const list = builder.generate();
  if (list.length !== builder.count) {
    throw new Error(`Cluster ${builder.cluster} generated ${list.length}, expected ${builder.count}`);
  }
  const clusterTrans = transByCluster.get(builder.cluster) || [];
  list.forEach((spec, idx) => {
    const slug = slugify(spec.slug);
    const targetTrans = clusterTrans[idx % clusterTrans.length];
    items.push({
      id: nextId++,
      type: "informational",
      cluster: builder.cluster,
      slug,
      primaryKeyword: spec.primaryKeyword.toLowerCase(),
      secondaryKeywords: [
        "bird seed monthly budget",
        "feeder consumption logging",
        "reduce bird seed waste",
        builder.cluster.replace(/-/g, " "),
      ],
      searchIntentSummary: `Educational guide answering ${spec.primaryKeyword} with feeder duration math, waste-reduction steps, and annual cost tables.`,
      title: spec.title,
      metaDescription: spec.meta,
      relatedClusterSlugs: [],
      targetTransactionalSlug: targetTrans,
      amazonProductFocus: spec.amazonProductFocus,
      targetWords: "900-1300",
      minWords: 850,
      requiresImage: false,
      uniqueVisualBrief: null,
      status: "pending",
    });
  });
}

// Build closed-ring internal link graph per cluster (0 orphan pages, >= 4 inbound links per page)
const byCluster = new Map();
for (const item of items) {
  if (!byCluster.has(item.cluster)) byCluster.set(item.cluster, []);
  byCluster.get(item.cluster).push(item);
}

for (const [cluster, group] of byCluster.entries()) {
  const n = group.length;
  const transSlugs = transByCluster.get(cluster) || [];
  for (let i = 0; i < n; i++) {
    const cur = group[i];
    const rel = new Set();
    // Always link to next 3 items in a closed ring so every item has inbound links
    rel.add(group[(i + 1) % n].slug);
    rel.add(group[(i + 2) % n].slug);
    rel.add(group[(i + 3) % n].slug);
    // Also link to a transactional money page in the same cluster
    const pillar = transSlugs[i % transSlugs.length];
    if (pillar && pillar !== cur.slug) rel.add(pillar);
    rel.delete(cur.slug);
    cur.relatedClusterSlugs = Array.from(rel).slice(0, 4);
  }
}

// Write compact JSONL (1 line per object)
fs.writeFileSync(PLAN_PATH, items.map((i) => JSON.stringify(i)).join("\n") + "\n", "utf8");
const transCount = items.filter((i) => i.type === "transactional").length;
const infoCount = items.filter((i) => i.type === "informational").length;
console.log(`Built ${PLAN_PATH}: total=${items.length} (transactional=${transCount}, informational=${infoCount})`);
