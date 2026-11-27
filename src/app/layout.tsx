import type { Metadata } from "next";
import localFont from "next/font/local";
import Analytics from "@/components/Analytics";
import Footer from "@/components/Footer";
import PreviewBadge from "@/components/PreviewBadge";
import SiteFrame from "@/components/SiteFrame";
import StickyCTA from "@/components/StickyCTA";
import { HERO_IMAGE, HERO_IMAGE_ALT } from "@/lib/site-config";
import "./globals.css";

const bodyFont = localFont({
  src: "../fonts/Inter.woff2",
  variable: "--font-body",
  weight: "400 700",
  display: "swap",
});

const displayFont = localFont({
  src: "../fonts/Playfair.woff2",
  variable: "--font-heading",
  weight: "400 900",
  display: "swap",
});

const SITE_TITLE =
  "AZIZ Photography | Events, Portraits & Stories in Metro Vancouver";
const SITE_DESCRIPTION =
  "Said Aziz is an NYIP-certified professional photographer capturing events, portraits, and stories across Metro Vancouver, with the craft to make them beautiful and the care to make them true.";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ),
  title: {
    default: SITE_TITLE,
    template: "%s | AZIZ Photography",
  },
  description: SITE_DESCRIPTION,
  openGraph: {
    type: "website",
    locale: "en_CA",
    siteName: "AZIZ Photography",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [{ url: HERO_IMAGE, alt: HERO_IMAGE_ALT }],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [HERO_IMAGE],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${bodyFont.variable} ${displayFont.variable} h-full antialiased js-reveal`}
    >
      <body className="flex min-h-full flex-col bg-[var(--bg)] text-[var(--text)]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded focus:bg-[var(--accent)] focus:px-4 focus:py-2 focus:text-sm focus:text-white"
        >
          Skip to content
        </a>
        <SiteFrame footer={<Footer />} badge={<PreviewBadge />}>
          {children}
        </SiteFrame>
        <StickyCTA />
        <Analytics />
      </body>
    </html>
  );
}