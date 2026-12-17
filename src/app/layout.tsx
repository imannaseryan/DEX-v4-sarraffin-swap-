import type { Metadata } from "next";
import "./globals.css";
import Web3ModalProvider from "@/context";
import { IS_PREVIEW, SITE_URL } from "@/lib/seo";

// Fonts are the site's own local Poppins/Rubik files (see globals.css
// @font-face); the previous next/font/google Geist loading was dropped so
// the static export builds without a Google Fonts fetch.

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Sarraff — Swap KRNT on BNB Chain",
    template: "%s — Sarraff",
  },
  description:
    "Sarraff is a FinTech media and crypto-education brand in the KARNET ecosystem, with a non-custodial KRNT/WBNB swap interface on BNB Chain. Education, not financial advice.",
  ...(IS_PREVIEW ? { robots: { index: false, follow: false } } : {}),
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
};

// Static export (Cloudflare Pages): no request headers at render time, so
// wagmi starts from its client-side persisted state instead of cookies.
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <body className="antialiased">
        {/* Phase 2: apply stored language/theme before first paint.
            Defaults stay the owner's originals: EN + dark. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{var q=new URLSearchParams(location.search);var l=q.get('lang')||localStorage.getItem('sarraff-lang');var t=q.get('theme')||localStorage.getItem('sarraff-theme');var d=document.documentElement;if(l==='fa'||l==='en'||l==='ru'){d.lang=l;d.dir=l==='fa'?'rtl':'ltr';}if(t==='light'||t==='dark'){d.dataset.theme=t;}}catch(e){}})();",
          }}
        />
        <Web3ModalProvider>{children}</Web3ModalProvider>
      </body>
    </html>
  );
}
