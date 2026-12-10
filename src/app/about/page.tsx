import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "About Us & Editorial Methodology",
  description: `Learn how ${SITE_DOMAIN} measures wild bird seed bag duration, edible calorie yield, hull waste, and squirrel-proof feeder payback periods.`,
  alternates: { canonical: `${SITE_URL}/about/` },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <nav aria-label="Breadcrumb" className="text-xs font-semibold text-[#4b5563]">
        <Link href="/" className="hover:text-[#14532d]">Home</Link>
        <span className="mx-2">/</span>
        <span className="text-[#14532d]">About Us &amp; Methodology</span>
      </nav>

      <article className="mt-5 rounded-3xl border border-[#e5e2d5] bg-white p-6 shadow-sm sm:p-10 space-y-6 text-[#374151] leading-relaxed">
        <h1 className="text-3xl font-extrabold text-[#111827]">
          About {SITE_DOMAIN} &amp; How We Research Products
        </h1>

        <p>
          <strong>{SITE_DOMAIN}</strong> was created to solve a simple frustration every
          backyard birder encounters: cheap grocery bags of wild bird seed rarely cost less
          over a full year. Once you weigh rejected red milo, cracked corn fillers, hull sweep-out,
          rain clumping, and daily squirrel raids, a &ldquo;budget&rdquo; bag often costs 35% to
          50% more per edible pound than single-ingredient black oil sunflower or hulled chips.
        </p>

        <section className="space-y-3">
          <h2 className="text-xl font-extrabold text-[#111827]">
            How We Research &amp; Evaluate Products
          </h2>
          <p>
            Every buying guide and calculator model on {SITE_DOMAIN} follows a four-step
            quantitative review process:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-sm">
            <li>
              <strong>Edible Yield Normalization:</strong> We evaluate seed mixes by net edible
              kernel weight rather than gross bag weight, factoring in shell percentages (e.g.,
              black oil sunflower ~30% hull vs. striped sunflower ~45% hull vs. hulled chips 0%).
            </li>
            <li>
              <strong>Feeder Duration &amp; Refill Logging:</strong> We calculate depletion
              rates in ounces per day across common feeder capacities (1-quart tubes, 4-lb
              hoppers, suet cages, and platform trays) and model the exact financial delta of
              adding a 2nd feeder.
            </li>
            <li>
              <strong>Hardware Payback Math:</strong> Squirrel-proof feeders, wrap-around pole
              baffles, seed catcher hoops, and rodent-proof galvanized storage cans are scored
              by how many months of prevented seed loss it takes to recover their purchase price.
            </li>
            <li>
              <strong>Editorial Independence:</strong> Manufacturers cannot pay for rankings or
              favorable reviews. Affiliate commissions never alter our cost-per-day math.
            </li>
          </ul>
        </section>

        <section className="space-y-2 border-t border-[#ece9dd] pt-5 text-sm">
          <h2 className="text-lg font-extrabold text-[#111827]">Publisher Information</h2>
          <p>
            {SITE_DOMAIN} is owned and published by <strong>{LEGAL_OWNER.name}</strong>,
            domiciled in <strong>{LEGAL_OWNER.location}</strong>. For editorial inquiries,
            corrections, or data questions, email{" "}
            <a
              href={`mailto:${LEGAL_OWNER.email}`}
              className="font-bold text-[#14532d] underline"
            >
              {LEGAL_OWNER.email}
            </a>
            .
          </p>
        </section>
      </article>
    </div>
  );
}
