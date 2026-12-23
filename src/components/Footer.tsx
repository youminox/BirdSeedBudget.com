import Link from "next/link";
import { CLUSTERS, LEGAL_OWNER, SITE_DOMAIN } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-[#e5e2d5] bg-[#112419] text-[#d1d5db]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <p className="text-lg font-extrabold text-white">
              BirdSeedBudget<span className="text-[#f59e0b]">.com</span>
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#a7b9ae]">
              Independent backyard bird feeding budget calculators, real-world consumption
              logging guides, and zero-waste feeder comparisons.
            </p>
            <p className="mt-4 text-xs text-[#869b8e]">
              {LEGAL_OWNER.location} —{" "}
              <a
                href={`mailto:${LEGAL_OWNER.email}`}
                className="underline hover:text-white"
              >
                {LEGAL_OWNER.email}
              </a>
            </p>
          </div>

          <div className="md:col-span-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#f59e0b]">
              Topic Hubs
            </h2>
            <ul className="mt-3 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
              {CLUSTERS.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/category/${c.slug}/`}
                    className="text-[#d1d5db] transition hover:text-white"
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#f59e0b]">
              Trust &amp; Legal
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/about/" className="hover:text-white">
                  About Us &amp; Methodology
                </Link>
              </li>
              <li>
                <Link href="/carlos-eden-lingan-borja/" className="hover:text-white">
                  Site Owner (Charlie Lingan)
                </Link>
              </li>
              <li>
                <Link href="/affiliate-disclosure/" className="hover:text-white">
                  Amazon Affiliate Disclosure
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy/" className="hover:text-white">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms-of-service/" className="hover:text-white">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/legal-notice/" className="hover:text-white">
                  Legal Notice
                </Link>
              </li>
              <li>
                <Link href="/contact/" className="hover:text-white">
                  Contact
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 text-xs text-[#869b8e]">
          <p>
            As an Amazon Associate, {SITE_DOMAIN} earns from qualifying purchases. Product
            prices and availability are accurate as of the date/time indicated and are subject
            to change.
          </p>
          <p className="mt-2">
            © {new Date().getFullYear()} {SITE_DOMAIN}. This website is owned by{" "}
            <Link
              href="/carlos-eden-lingan-borja/"
              className="font-semibold text-white underline decoration-[#f59e0b]/60 underline-offset-2 hover:text-[#f59e0b] transition-colors"
            >
              CARLOS EDEN LINGAN BORJA
            </Link>
            . All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
