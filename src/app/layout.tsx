import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { Analytics } from "@/components/analytics";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { JsonLd } from "@/components/json-ld";
import { site, siteUrl } from "@/lib/site";
import "./globals.css";

/* General Sans by Indian Type Foundry, ITF Free Font License (see /fonts/GeneralSans-LICENSE.txt) */
const general = localFont({
  src: [
    { path: "./GeneralSans-Variable.woff2", weight: "200 700", style: "normal" },
    { path: "./GeneralSans-VariableItalic.woff2", weight: "200 700", style: "italic" },
  ],
  variable: "--font-general",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: site.title, template: "%s | Arkons" },
  description: site.description,
  applicationName: site.name,
  openGraph: { type: "website", siteName: site.name, locale: "en_IN" },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#0A0F1C" };

export default function RootLayout({ children }: { children: ReactNode }) {
  const sameAs = Object.values(site.social).filter(Boolean);
  return (
    <html lang="en-IN" className={general.variable} data-scroll-behavior="smooth">
      <body>
        <a href="#main" className="sr-only z-[60] rounded-full bg-deep px-5 py-3 font-medium text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3">Skip to content</a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <Analytics />
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "ProfessionalService",
            "@id": `${siteUrl}/#organization`,
            name: site.name,
            url: siteUrl,
            logo: `${siteUrl}/brand/arkons-logo.png`,
            description: site.description,
            slogan: site.tagline,
            ...(site.founder.name && { founder: { "@type": "Person", name: site.founder.name } }),
            ...(site.contact.email && { email: site.contact.email }),
            ...(site.contact.phones.length > 0 && { telephone: site.contact.phones }),
            ...(site.contact.address && { address: { "@type": "PostalAddress", addressLocality: "Bhubaneswar", addressRegion: "Odisha", addressCountry: "IN" } }),
            ...(sameAs.length && { sameAs }),
          }}
        />
      </body>
    </html>
  );
}