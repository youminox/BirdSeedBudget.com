"use client";

import { useEffect, useState } from "react";
import {
  buildAmazonUrl,
  detectUserAmazonRegion,
  type AmazonStoreRegion,
} from "@/lib/amazon";

interface AmazonBuyButtonProps {
  queryUS: string;
  queryES: string;
  asinUS?: string;
  asinES?: string;
  label?: string;
  className?: string;
}

export default function AmazonBuyButton({
  queryUS,
  queryES,
  asinUS,
  asinES,
  label = "Check Price on Amazon",
  className = "",
}: AmazonBuyButtonProps) {
  const [region, setRegion] = useState<AmazonStoreRegion>("US");

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  const href = buildAmazonUrl({ asinUS, asinES, queryUS, queryES }, region);

  return (
    <a
      href={href}
      target="_blank"
      rel="nofollow sponsored"
      className={
        className ||
        "inline-flex items-center justify-center gap-2 rounded-xl bg-[#d97706] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#b45309]"
      }
    >
      <span>{label}</span>
      <span className="text-[11px] font-semibold opacity-90">
        ({region === "ES" ? "Amazon.es" : "Amazon.com"})
      </span>
    </a>
  );
}
