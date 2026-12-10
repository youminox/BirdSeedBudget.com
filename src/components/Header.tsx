import Link from "next/link";
import { CLUSTERS, SITE_NAME } from "@/lib/site";

export default function Header() {
  const navClusters = CLUSTERS.slice(0, 5);

  return (
    <header className="sticky top-0 z-40 border-b border-[#e5e2d5] bg-[#faf8f1]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 group">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#14532d] text-lg text-[#fef3c7] shadow-sm transition group-hover:scale-105">
            🌻
          </span>
          <div className="leading-tight">
            <span className="block text-base font-extrabold tracking-tight text-[#111827]">
              {SITE_NAME}
              <span className="text-[#d97706]">.com</span>
            </span>
            <span className="hidden text-[11px] font-medium text-[#4b5563] sm:block">
              Seed Bag Cost &amp; Waste Calculator
            </span>
          </div>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-5 text-sm font-semibold text-[#374151] lg:flex"
        >
          <Link href="/#calculator" className="hover:text-[#14532d]">
            Calculator
          </Link>
          {navClusters.map((c) => (
            <Link
              key={c.slug}
              href={`/category/${c.slug}/`}
              className="hover:text-[#14532d]"
            >
              {c.shortName}
            </Link>
          ))}
          <Link href="/about/" className="hover:text-[#14532d]">
            Methodology
          </Link>
        </nav>

        <Link
          href="/#calculator"
          className="rounded-xl bg-[#14532d] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#166534]"
        >
          Compare Bags
        </Link>
      </div>
    </header>
  );
}
