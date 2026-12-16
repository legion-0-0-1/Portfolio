import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Instrument_Serif, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { SITE, SITE_URL } from "@/lib/site";

import { SoundProvider } from "@/components/system/SoundProvider";
import CustomCursor from "@/components/system/CustomCursor";
import Preloader from "@/components/home/Preloader";
import PageTransitionProvider from "@/components/system/PageTransition";
import { MenuProvider } from "@/components/system/MenuProvider";
import MenuOverlay from "@/components/system/MenuOverlay";
import CommandPalette from "@/components/system/CommandPalette";
import Header from "@/components/chrome/Header";
import HudCorners from "@/components/chrome/HudCorners";
import HudBar from "@/components/chrome/HudBar";
import SoundPrompt from "@/components/system/SoundPrompt";

const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-display", display: "swap" });
const instrumentSerif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-serif", display: "swap" });
const inter = Inter({ subsets: ["latin"], weight: ["300", "400", "500"], variable: "--font-body", display: "swap" });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE.title,
    template: `%s — ${SITE.name}`,
  },
  description: SITE.description,
  applicationName: SITE.name,
  authors: [{ name: SITE.name, url: SITE_URL }],
  creator: SITE.name,
  publisher: SITE.name,
  keywords: SITE.keywords,
  category: "technology",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: SITE.name,
    title: SITE.title,
    description: SITE.description,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE.title,
    description: SITE.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  formatDetection: { email: false, telephone: false, address: false },
  // After verifying the site in Google Search Console, paste the token here:
  // verification: { google: "your-token" },
};

/** Structured data so search engines understand who this site is about (powers name searches / knowledge panels). */
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: SITE.name,
      alternateName: "Legion",
      url: SITE_URL,
      jobTitle: SITE.jobTitle,
      description: SITE.description,
      email: `mailto:${SITE.email}`,
      address: { "@type": "PostalAddress", addressCountry: "IN" },
      knowsAbout: SITE.skills,
      sameAs: SITE.sameAs,
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE.name,
      description: SITE.shortDescription,
      inLanguage: "en",
      author: { "@id": `${SITE_URL}/#person` },
      publisher: { "@id": `${SITE_URL}/#person` },
    },
  ],
};

export const viewport: Viewport = {
  themeColor: "#050505",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${spaceGrotesk.variable} ${instrumentSerif.variable} ${inter.variable} ${jetbrainsMono.variable}`}>
        <a href="#main" className="skip-link">Skip to content</a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />

        {/* 1. SoundProvider wraps EVERYTHING that uses sound */}
        <SoundProvider>
          <SoundPrompt />
          <CustomCursor />
          <Preloader />
          
          <PageTransitionProvider>
            <MenuProvider>
              <CommandPalette />
              <Header />
              <MenuOverlay />
              <HudCorners />
              <HudBar />
              {children}
            </MenuProvider>
          </PageTransitionProvider>

        </SoundProvider>
        
      </body>
    </html>
  );
}