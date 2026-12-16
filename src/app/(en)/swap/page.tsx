import type { Metadata } from "next";
import SwapRedirect from "@/components/Site/SwapRedirect";

export const metadata: Metadata = {
  title: "Sarraff — Swap KRNT on BNB Chain",
  alternates: { canonical: "https://sarraff.in/" },
  robots: { index: false, follow: true },
};

export default function Page() {
  return <SwapRedirect />;
}
