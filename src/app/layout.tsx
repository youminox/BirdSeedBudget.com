import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import ChatWidget from "@/components/ChatWidget";
import ClientEffects from "@/components/ClientEffects";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import SmoothScroll from "@/components/SmoothScroll";
import { ADSENSE_CLIENT, SITE_DOMAIN, SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/site";
import "./globals.css";
import AmazonClickTracker from "./AmazonClickTracker";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_DOMAIN} — ${SITE_TAGLINE}`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "Compare bird seed bags by weight, price, and real feeder duration. Calculate monthly and annual spend, 2nd-feeder cost changes, and waste-cutting feeder gear.",
  alternates: {
    canonical: `${SITE_URL}/`,
  },
  openGraph: {
    type: "website",
    url: `${SITE_URL}/`,
    siteName: SITE_DOMAIN,
    title: `${SITE_DOMAIN} — ${SITE_TAGLINE}`,
    description:
      "Compare bird seed bags by weight, price, and feeder duration. See monthly & annual budgets, 2nd-feeder deltas, and squirrel-proof gear comparisons.",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_DOMAIN} — Bird Seed Bag Cost & Waste Calculator`,
    description:
      "Calculate real monthly and annual bird feeding budgets, compare seed mixes, and cut hull and squirrel waste.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={plusJakarta.variable}>
      <head>
        <script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
          crossOrigin="anonymous"
        />
      </head>
      <body className="min-h-screen flex flex-col bg-[#faf8f1] text-[#111827]">
        <SmoothScroll />
        <ClientEffects />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <ChatWidget />
              <AmazonClickTracker />
      </body>
    </html>
  );
}
