import type { Metadata } from "next";
import type { ReactNode } from "react";
import { BRAND, DEFAULT_OG, SITE_URL } from "@/lib/seo/meta";
import { fontVars } from "@/styles/fonts";
import "@/styles/tokens.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "R. Tateishi — Cutelaria Artesanal", template: `%s | ${BRAND}` },
  description:
    "Facas japonesas e de churrasco forjadas à mão no Brasil. Santoku, gyuto, nakiri, petty e peças sob encomenda.",
  openGraph: {
    siteName: BRAND,
    locale: "pt_BR",
    type: "website",
    images: [DEFAULT_OG],
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={fontVars}>
      <body>{children}</body>
    </html>
  );
}
