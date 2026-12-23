"use client";

import { useMemo, useState } from "react";
import AmazonBuyButton from "@/components/AmazonBuyButton";
import { openChat } from "@/lib/chat-constants";

interface MixPreset {
  id: string;
  label: string;
  weightLb: number;
  price: number;
  days: number;
  wastePct: number;
  note: string;
}

const MIX_PRESETS: MixPreset[] = [
  {
    id: "economy-mix",
    label: "Economy Grocery Mix (Milo / Millet)",
    weightLb: 20,
    price: 16.99,
    days: 14,
    wastePct: 45,
    note: "High filler kick-out on the ground",
  },
  {
    id: "black-oil",
    label: "Black Oil Sunflower (40 lb Bulk)",
    weightLb: 40,
    price: 33.99,
    days: 38,
    wastePct: 28,
    note: "Thin shells, near-zero rejected seed",
  },
  {
    id: "no-mess",
    label: "Hulled Sunflower Chips (No-Mess)",
    weightLb: 20,
    price: 36.99,
    days: 26,
    wastePct: 4,
    note: "100% edible kernels, zero patio hulls",
  },
  {
    id: "safflower",
    label: "White Safflower (Squirrel-Resistant)",
    weightLb: 20,
    price: 29.99,
    days: 24,
    wastePct: 24,
    note: "Cardinals love it; squirrels avoid it",
  },
];

const SECOND_FEEDER_OPTIONS = [
  {
    id: "none",
    label: "Keep 1 Feeder (Current Baseline)",
    multiplier: 1.0,
    desc: "Shows your exact current single-feeder monthly and annual spend.",
  },
  {
    id: "matching-hopper",
    label: "Add 2nd Matching Tube / Hopper (+85% use)",
    multiplier: 1.85,
    desc: "Doubles perching space and draws larger flocks across both stations.",
  },
  {
    id: "nyjer-tube",
    label: "Add 2nd Nyjer Goldfinch Tube (+30% spend)",
    multiplier: 1.3,
    desc: "Small-port Nyjer seed depletes slowly while expanding finch visits.",
  },
  {
    id: "suet-cage",
    label: "Add 2nd Suet Cake Cage (+25% spend)",
    multiplier: 1.25,
    desc: "Attracts woodpeckers and nuthatches for ~$1.25 per suet cake.",
  },
  {
    id: "squirrel-proof",
    label: "Swap to Squirrel-Proof Feeder (-28% waste)",
    multiplier: 0.72,
    desc: "Weight-activated shroud eliminates weekly squirrel raids.",
  },
];

export default function BirdSeedBudgetCalculator() {
  const [unit, setUnit] = useState<"lb" | "kg">("lb");

  // Bag A (Current)
  const [weightA, setWeightA] = useState(20);
  const [priceA, setPriceA] = useState(16.99);
  const [daysA, setDaysA] = useState(14);
  const [wasteA, setWasteA] = useState(45);

  // Bag B (Alternative Mix)
  const [weightB, setWeightB] = useState(40);
  const [priceB, setPriceB] = useState(33.99);
  const [daysB, setDaysB] = useState(38);
  const [wasteB, setWasteB] = useState(28);

  const [secondFeederId, setSecondFeederId] = useState("matching-hopper");

  const secondFeeder =
    SECOND_FEEDER_OPTIONS.find((o) => o.id === secondFeederId) ||
    SECOND_FEEDER_OPTIONS[0];

  function applyPreset(target: "A" | "B", preset: MixPreset) {
    const w = unit === "kg" ? Number((preset.weightLb * 0.4536).toFixed(1)) : preset.weightLb;
    if (target === "A") {
      setWeightA(w);
      setPriceA(preset.price);
      setDaysA(preset.days);
      setWasteA(preset.wastePct);
    } else {
      setWeightB(w);
      setPriceB(preset.price);
      setDaysB(preset.days);
      setWasteB(preset.wastePct);
    }
  }

  const calc = useMemo(() => {
    const safeDaysA = Math.max(1, daysA);
    const safeDaysB = Math.max(1, daysB);
    const safeWeightA = Math.max(0.5, weightA);
    const safeWeightB = Math.max(0.5, weightB);

    const dailyA = priceA / safeDaysA;
    const monthlyA = dailyA * 30.4375;
    const annualA = dailyA * 365;
    const edibleFactorA = Math.max(0.1, (100 - wasteA) / 100);
    const costPerEdibleUnitA = priceA / (safeWeightA * edibleFactorA);

    const dailyB = priceB / safeDaysB;
    const monthlyB = dailyB * 30.4375;
    const annualB = dailyB * 365;
    const edibleFactorB = Math.max(0.1, (100 - wasteB) / 100);
    const costPerEdibleUnitB = priceB / (safeWeightB * edibleFactorB);

    const switchAnnualDelta = annualA - annualB; // positive = B saves money
    const secondMonthlyA = monthlyA * secondFeeder.multiplier;
    const secondAnnualA = annualA * secondFeeder.multiplier;
    const secondMonthlyDeltaA = secondMonthlyA - monthlyA;
    const secondAnnualDeltaA = secondAnnualA - annualA;

    const secondAnnualB = annualB * secondFeeder.multiplier;

    return {
      dailyA,
      monthlyA,
      annualA,
      costPerEdibleUnitA,
      dailyB,
      monthlyB,
      annualB,
      costPerEdibleUnitB,
      switchAnnualDelta,
      secondMonthlyA,
      secondAnnualA,
      secondMonthlyDeltaA,
      secondAnnualDeltaA,
      secondAnnualB,
    };
  }, [weightA, priceA, daysA, wasteA, weightB, priceB, daysB, wasteB, secondFeeder]);

  const unitLabel = unit === "lb" ? "lb" : "kg";

  return (
    <section
      id="calculator"
      className="rounded-3xl border border-[#d6d3c4] bg-white p-5 shadow-lg sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#ece9dd] pb-5">
        <div>
          <span className="inline-block rounded-full bg-[#dcfce7] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#14532d]">
            Interactive Seed Bag &amp; 2nd-Feeder Calculator
          </span>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#111827] sm:text-3xl">
            Compare Two Bird Seed Bags by Real Feeder Duration
          </h2>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[#d6d3c4] bg-[#faf8f1] p-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => setUnit("lb")}
            className={`rounded-lg px-3 py-1.5 cursor-pointer ${
              unit === "lb" ? "bg-[#14532d] text-white" : "text-[#4b5563]"
            }`}
          >
            Pounds (lb)
          </button>
          <button
            type="button"
            onClick={() => setUnit("kg")}
            className={`rounded-lg px-3 py-1.5 cursor-pointer ${
              unit === "kg" ? "bg-[#14532d] text-white" : "text-[#4b5563]"
            }`}
          >
            Kilograms (kg)
          </button>
        </div>
      </div>

      {/* Side-by-side bag inputs */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* Bag A */}
        <div className="rounded-2xl border border-[#e5e2d5] bg-[#faf8f1] p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-[#111827]">
              Bag A — Your Current Seed Mix
            </h3>
            <span className="rounded-md bg-white px-2.5 py-1 text-xs font-bold text-[#4b5563] border border-[#e5e2d5]">
              ${calc.monthlyA.toFixed(2)} / mo
            </span>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {MIX_PRESETS.slice(0, 2).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset("A", p)}
                className="rounded-full border border-[#d6d3c4] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#374151] hover:border-[#14532d] cursor-pointer"
              >
                {p.label.split("(")[0].trim()}
              </button>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3.5">
            <label className="text-xs font-semibold text-[#374151]">
              Bag Weight ({unitLabel})
              <input
                type="number"
                min={1}
                max={100}
                step={0.5}
                value={weightA}
                onChange={(e) => setWeightA(Number(e.target.value) || 1)}
                className="mt-1 w-full rounded-xl border border-[#d6d3c4] bg-white px-3 py-2 text-sm font-bold text-[#111827]"
              />
            </label>
            <label className="text-xs font-semibold text-[#374151]">
              Bag Price ($)
              <input
                type="number"
                min={1}
                max={200}
                step={0.5}
                value={priceA}
                onChange={(e) => setPriceA(Number(e.target.value) || 1)}
                className="mt-1 w-full rounded-xl border border-[#d6d3c4] bg-white px-3 py-2 text-sm font-bold text-[#111827]"
              />
            </label>
            <label className="text-xs font-semibold text-[#374151]">
              Days Bag Lasts in Feeder
              <input
                type="number"
                min={1}
                max={180}
                value={daysA}
                onChange={(e) => setDaysA(Number(e.target.value) || 1)}
                className="mt-1 w-full rounded-xl border border-[#d6d3c4] bg-white px-3 py-2 text-sm font-bold text-[#111827]"
              />
            </label>
            <label className="text-xs font-semibold text-[#374151]">
              Est. Hull / Filler Waste (%)
              <input
                type="number"
                min={0}
                max={75}
                value={wasteA}
                onChange={(e) => setWasteA(Number(e.target.value) || 0)}
                className="mt-1 w-full rounded-xl border border-[#d6d3c4] bg-white px-3 py-2 text-sm font-bold text-[#111827]"
              />
            </label>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-white p-3 text-center border border-[#ece9dd]">
            <div>
              <p className="text-[11px] text-[#6b7280]">Cost / Day</p>
              <p className="text-base font-extrabold text-[#111827]">
                ${calc.dailyA.toFixed(2)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#6b7280]">Edible / {unitLabel}</p>
              <p className="text-base font-extrabold text-[#111827]">
                ${calc.costPerEdibleUnitA.toFixed(2)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#6b7280]">Annual Spend</p>
              <p className="text-base font-extrabold text-[#b45309]">
                ${Math.round(calc.annualA)}
              </p>
            </div>
          </div>
        </div>

        {/* Bag B */}
        <div className="rounded-2xl border border-[#bbf7d0] bg-[#f0fdf4]/70 p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-[#14532d]">
              Bag B — Alternative Mix Comparison
            </h3>
            <span className="rounded-md bg-white px-2.5 py-1 text-xs font-bold text-[#14532d] border border-[#bbf7d0]">
              ${calc.monthlyB.toFixed(2)} / mo
            </span>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {MIX_PRESETS.slice(1).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset("B", p)}
                className="rounded-full border border-[#86efac] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#14532d] hover:bg-[#dcfce7] cursor-pointer"
              >
                {p.label.split("(")[0].trim()}
              </button>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3.5">
            <label className="text-xs font-semibold text-[#14532d]">
              Bag Weight ({unitLabel})
              <input
                type="number"
                min={1}
                max={100}
                step={0.5}
                value={weightB}
                onChange={(e) => setWeightB(Number(e.target.value) || 1)}
                className="mt-1 w-full rounded-xl border border-[#86efac] bg-white px-3 py-2 text-sm font-bold text-[#111827]"
              />
            </label>
            <label className="text-xs font-semibold text-[#14532d]">
              Bag Price ($)
              <input
                type="number"
                min={1}
                max={200}
                step={0.5}
                value={priceB}
                onChange={(e) => setPriceB(Number(e.target.value) || 1)}
                className="mt-1 w-full rounded-xl border border-[#86efac] bg-white px-3 py-2 text-sm font-bold text-[#111827]"
              />
            </label>
            <label className="text-xs font-semibold text-[#14532d]">
              Days Bag Lasts in Feeder
              <input
                type="number"
                min={1}
                max={180}
                value={daysB}
                onChange={(e) => setDaysB(Number(e.target.value) || 1)}
                className="mt-1 w-full rounded-xl border border-[#86efac] bg-white px-3 py-2 text-sm font-bold text-[#111827]"
              />
            </label>
            <label className="text-xs font-semibold text-[#14532d]">
              Est. Hull / Filler Waste (%)
              <input
                type="number"
                min={0}
                max={75}
                value={wasteB}
                onChange={(e) => setWasteB(Number(e.target.value) || 0)}
                className="mt-1 w-full rounded-xl border border-[#86efac] bg-white px-3 py-2 text-sm font-bold text-[#111827]"
              />
            </label>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-white p-3 text-center border border-[#bbf7d0]">
            <div>
              <p className="text-[11px] text-[#4b5563]">Cost / Day</p>
              <p className="text-base font-extrabold text-[#14532d]">
                ${calc.dailyB.toFixed(2)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#4b5563]">Edible / {unitLabel}</p>
              <p className="text-base font-extrabold text-[#14532d]">
                ${calc.costPerEdibleUnitB.toFixed(2)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#4b5563]">Annual Spend</p>
              <p className="text-base font-extrabold text-[#14532d]">
                ${Math.round(calc.annualB)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Second Feeder Impact Simulator */}
      <div className="mt-6 rounded-2xl border border-[#e5e2d5] bg-[#14532d] p-5 text-white">
        <div className="grid gap-5 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#fde68a]">
              Simulate Adding a 2nd Feeder or Upgrade
            </label>
            <select
              value={secondFeederId}
              onChange={(e) => setSecondFeederId(e.target.value)}
              className="mt-2 w-full rounded-xl border border-white/20 bg-white px-3.5 py-2.5 text-sm font-bold text-[#111827]"
            >
              {SECOND_FEEDER_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
            <p className="mt-2 text-xs text-[#d1fae5]">{secondFeeder.desc}</p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:col-span-7">
            <div className="rounded-xl bg-white/10 p-3.5">
              <p className="text-[11px] font-semibold text-[#bbf7d0]">
                Switch Bag A → Bag B
              </p>
              <p className="mt-1 text-xl font-extrabold text-white">
                {calc.switchAnnualDelta >= 0
                  ? `Save $${Math.round(calc.switchAnnualDelta)}/yr`
                  : `+$${Math.round(Math.abs(calc.switchAnnualDelta))}/yr`}
              </p>
              <p className="text-[11px] text-[#d1fae5]">
                (${Math.abs(calc.monthlyA - calc.monthlyB).toFixed(2)}/mo difference)
              </p>
            </div>

            <div className="rounded-xl bg-white/10 p-3.5">
              <p className="text-[11px] font-semibold text-[#fde68a]">
                2nd-Feeder Impact (Bag A)
              </p>
              <p className="mt-1 text-xl font-extrabold text-white">
                ${calc.secondMonthlyA.toFixed(2)}/mo
              </p>
              <p className="text-[11px] text-[#fef3c7]">
                {calc.secondAnnualDeltaA >= 0 ? "+" : "-"}$
                {Math.round(Math.abs(calc.secondAnnualDeltaA))}/yr (
                ${Math.round(calc.secondAnnualA)} total)
              </p>
            </div>

            <div className="rounded-xl bg-white/10 p-3.5">
              <p className="text-[11px] font-semibold text-[#bbf7d0]">
                2nd-Feeder With Bag B
              </p>
              <p className="mt-1 text-xl font-extrabold text-white">
                ${Math.round(calc.secondAnnualB)}/yr
              </p>
              <p className="text-[11px] text-[#d1fae5]">
                Best combined 12-month budget
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4">
          <div className="flex flex-wrap items-center gap-3">
            <AmazonBuyButton
              queryUS="Wagners Black Oil Sunflower Wild Bird Seed 40 lb"
              queryES="pipas girasol negro pajaros silvestres saco 15 kg"
              label="Shop Bulk Black Oil Sunflower"
            />
            <button
              type="button"
              onClick={() =>
                openChat(
                  `My current ${weightA} ${unitLabel} bag costs $${priceA} and lasts ${daysA} days (${wasteA}% waste). How can I lower my $${Math.round(
                    calc.annualA
                  )}/year bird seed spend if I add a 2nd feeder?`
                )
              }
              className="rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-white/20 cursor-pointer"
            >
              Ask AI About My Numbers
            </button>
          </div>
          <span className="text-[11px] text-[#a7f3d0]">
            Amazon affiliate links — auto-localized US/ES at no extra cost to you.
          </span>
        </div>
      </div>
    </section>
  );
}
