import type { Metadata } from "next";
import localFont from "next/font/local";
import Analytics from "@/components/Analytics";
import Footer from "@/components/Footer";
import PreviewBadge from "@/components/PreviewBadge";
import SiteFrame from "@/components/SiteFrame";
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

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ),
  title: {
    default: "Said Aziz Photography",
    template: "%s | Said Aziz Photography",
  },
  description:
    "Light, shadow and silence. Fine art photography by Said Aziz.",
  openGraph: {
    type: "website",
    siteName: "Said Aziz Photography",
    images: ["/photos/placeholder-01.jpg"],
  },
  twitter: {
    card: "summary_large_image",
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
      className={`${bodyFont.variable} ${displayFont.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-[#1C1C1E] text-[#EDEDED]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded focus:bg-[#E53935] focus:px-4 focus:py-2 focus:text-sm focus:text-white"
        >
          Skip to content
        </a>
        <SiteFrame footer={<Footer />} badge={<PreviewBadge />}>
          {children}
        </SiteFrame>
        <Analytics />
      </body>
    </html>
  );
}