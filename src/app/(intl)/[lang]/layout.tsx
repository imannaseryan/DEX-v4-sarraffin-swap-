import type { Metadata } from "next";
import "../../globals.css";
import Web3ModalProvider from "@/context";
import { RTL_LANGS, type Lang } from "@/lib/content";
import { IS_PREVIEW, SITE_URL } from "@/lib/seo";
import { UI } from "@/lib/ui";

export const dynamicParams = false;

export function generateStaticParams() {
  return [{ lang: "fa" }, { lang: "ru" }, { lang: "ar" }, { lang: "es" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const l = lang as Lang;
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: `Sarraff — ${UI[l].swapCta}`,
      template: "%s — Sarraff",
    },
    description: UI[l].footerBlurb,
    ...(IS_PREVIEW ? { robots: { index: false, follow: false } } : {}),
  };
}

export default async function IntlRootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}>) {
  const { lang } = await params;
  const l = lang as Lang;
  return (
    <html lang={l} dir={RTL_LANGS.includes(l) ? "rtl" : "ltr"}>
      <body className="antialiased">
        <Web3ModalProvider>{children}</Web3ModalProvider>
      </body>
    </html>
  );
}
