import type { Metadata } from "next";
import { SiteShell } from "@/components/Site/SiteHeader";
import LiquidityPageClient from "@/components/LiquidityPage/LiquidityPageClient";
import { absUrl, breadcrumbLd, organizationLd, pageMetadata } from "@/lib/seo";
import { jsonLdScript } from '@/lib/jsonLd';

export const metadata: Metadata = {
  ...pageMetadata({
    lang: "en",
    rest: "liquidity",
    title: "Add Liquidity — PancakeSwap V2 & STON.fi Pools",
    description:
      "Provide liquidity non-custodially to PancakeSwap V2 pools on BNB Chain, Ethereum, Arbitrum and Base, and STON.fi v2 pools on TON. Create new pools, track your LP share and underlying amounts, and withdraw anytime. Sarraff charges no fee on liquidity operations. Education, not financial advice.",
    langs: ["en"],
  }),
  title: { absolute: "Add Liquidity — PancakeSwap V2 & STON.fi Pools | Sarraff" },
};

export default function LiquidityPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript([
            organizationLd(),
            breadcrumbLd([
              { name: "Sarraff", url: absUrl("/") },
              { name: "Liquidity", url: absUrl("/liquidity/") },
            ]),
            {
              "@context": "https://schema.org",
              "@type": "WebApplication",
              name: "Sarraff Liquidity",
              url: absUrl("/liquidity/"),
              applicationCategory: "FinanceApplication",
              operatingSystem: "Web",
              inLanguage: "en",
              description:
                "Non-custodial liquidity provision to PancakeSwap V2 pools (BNB Chain, Ethereum, Arbitrum, Base) and STON.fi v2 pools (TON): add and remove liquidity, create new pools, and track LP positions. Sarraff fee on liquidity operations: 0%.",
              publisher: { "@type": "Organization", name: "Sarraff", url: absUrl("/") },
              offers: {
                "@type": "Offer",
                price: "0",
                priceCurrency: "USD",
                description: "Liquidity provision interface. Sarraff charges no fee on liquidity operations; users pay network gas and pool mechanics only.",
              },
            },
          ]),
        }}
      />
      <SiteShell active="liquidity">
        <LiquidityPageClient />
      </SiteShell>
    </>
  );
}
