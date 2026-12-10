"use client";

import { useEffect, useState } from "react";
import {
  buildAmazonUrl,
  detectUserAmazonRegion,
  type AmazonProductRecommendation,
  type AmazonStoreRegion,
} from "@/lib/amazon";

export default function AmazonProductCard({
  product,
  compact = false,
}: {
  product: AmazonProductRecommendation;
  compact?: boolean;
}) {
  const [region, setRegion] = useState<AmazonStoreRegion>("US");

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  const href = buildAmazonUrl(product, region);

  function switchRegion(next: AmazonStoreRegion) {
    setRegion(next);
    try {
      window.localStorage.setItem("bsb_amazon_region", next);
    } catch {
      // ignore
    }
  }

  return (
    <aside className="my-7 rounded-2xl border border-[#d6d3c4] bg-gradient-to-br from-[#faf8f1] to-[#f1f6f1] p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center rounded-full bg-[#14532d] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
          {product.badge}
        </span>
        <div className="flex items-center gap-2 text-xs text-[#4b5563]">
          {product.priceRange && (
            <span className="font-semibold text-[#14532d]">
              Est. {product.priceRange}
            </span>
          )}
          <div className="inline-flex rounded-lg border border-[#d6d3c4] bg-white p-0.5 text-[11px]">
            <button
              type="button"
              onClick={() => switchRegion("US")}
              className={`rounded-md px-2 py-0.5 font-semibold cursor-pointer ${
                region === "US" ? "bg-[#14532d] text-white" : "text-[#4b5563]"
              }`}
            >
              US
            </button>
            <button
              type="button"
              onClick={() => switchRegion("ES")}
              className={`rounded-md px-2 py-0.5 font-semibold cursor-pointer ${
                region === "ES" ? "bg-[#14532d] text-white" : "text-[#4b5563]"
              }`}
            >
              ES
            </button>
          </div>
        </div>
      </div>

      <h3 className="mt-3 text-lg font-extrabold text-[#111827]">{product.title}</h3>
      <p className="mt-1 text-sm text-[#374151]">{product.subtitle}</p>

      {!compact && product.features.length > 0 && (
        <ul className="mt-3 space-y-1.5 text-sm text-[#1f2937]">
          {product.features.map((feat) => (
            <li key={feat} className="flex items-start gap-2">
              <span className="mt-0.5 font-bold text-[#14532d]">✓</span>
              <span>{feat}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <a
          href={href}
          target="_blank"
          rel="nofollow sponsored"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#d97706] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#b45309]"
        >
          <span>{product.ctaLabel}</span>
          <span className="text-[11px] opacity-90">
            ({region === "ES" ? "Amazon.es" : "Amazon.com"})
          </span>
        </a>
        <span className="text-[11px] text-[#6b7280]">
          Amazon Associate link — we may earn a commission at no extra cost to you.
        </span>
      </div>
    </aside>
  );
}
