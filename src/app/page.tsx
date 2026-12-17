import type { Metadata } from "next";
import HomePage from "@/components/HomePage/HomePage";
import { absUrl, organizationLd, pageMetadata, swapLd, websiteLd } from "@/lib/seo";
import { jsonLdScript } from '@/lib/jsonLd';

export const metadata: Metadata = {
  ...pageMetadata({
    lang: "en",
    rest: "",
    title: "Sarraff — Swap KRNT on BNB Chain",
    description:
      "Swap tokens non-custodially across BNB Chain, Ethereum, Polygon, Arbitrum, Base, Optimism, Avalanche, TON and Solana — live aggregated quotes with price-impact warnings and full fee disclosure. KRNT pairs carry no Sarraff fee. Education, not financial advice.",
    langs: ["en"],
    ogImage: "/assets/og/what-is-a-dex.jpg",
  }),
  title: { absolute: "Sarraff — Swap KRNT on BNB Chain" },
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript([
            organizationLd(),
            websiteLd(),
            swapLd(
              "en",
              absUrl("/"),
              "Swap KRNT on BNB Chain",
              "Non-custodial multi-chain token swaps with live aggregated quotes, price-impact warnings and full fee disclosure. Sarraff integrator fee 0.25% on standard pairs, 0% on KRNT pairs.",
            ),
          ]),
        }}
      />
      <HomePage />
    </>
  );
}
