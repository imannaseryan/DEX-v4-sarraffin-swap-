import type { Metadata } from "next";
import HomePage from "@/components/HomePage/HomePage";
import HomeSections from "@/components/Site/HomeSections";
import { JsonLd, SiteFooter } from "@/components/Site/SiteChrome";
import styles from "@/components/Site/site.module.css";
import { absUrl, organizationLd, pageMetadata, websiteLd } from "@/lib/seo";

export const metadata: Metadata = {
  ...pageMetadata({
    lang: "en",
    rest: "",
    title: "Sarraff — Swap KRNT on BNB Chain",
    description:
      "Swap KRNT/WBNB non-custodially on BNB Chain through the PancakeSwap router — Sarraff takes no swap fee. Plus plain-language crypto education: wallet safety, DEX mechanics and KRNT on TON. Education, not financial advice.",
    langs: ["en"],
    ogImage: "/assets/og/what-is-a-dex.jpg",
  }),
  title: { absolute: "Sarraff — Swap KRNT on BNB Chain" },
};

export default function Home() {
  return (
    <div className={styles.shell}>
      <JsonLd data={[organizationLd(), websiteLd()]} />
      <HomePage />
      <HomeSections />
      <SiteFooter lang="en" />
    </div>
  );
}
