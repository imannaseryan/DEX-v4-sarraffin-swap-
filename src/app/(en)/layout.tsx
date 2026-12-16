import type { Metadata } from "next";
import "../globals.css";
import Web3ModalProvider from "@/context";
import { IS_PREVIEW, SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Sarraff — Swap KRNT on BNB Chain",
    template: "%s — Sarraff",
  },
  description:
    "Sarraff is a FinTech media and crypto-education brand in the KARNET ecosystem, with a non-custodial KRNT/WBNB swap interface on BNB Chain. Education, not financial advice.",
  ...(IS_PREVIEW ? { robots: { index: false, follow: false } } : {}),
};

export default function EnRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <Web3ModalProvider>{children}</Web3ModalProvider>
      </body>
    </html>
  );
}
