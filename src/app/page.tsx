import type { Metadata } from "next";
import Hero from "@/components/Hero";
import WhatIDo from "@/components/home/WhatIDo";
import SelectedReel from "@/components/Reel";
import FeaturedStory from "@/components/home/FeaturedStory";
import HowItWorks from "@/components/home/HowItWorks";
import CredibilityStrip from "@/components/home/CredibilityStrip";
import Testimonials from "@/components/home/Testimonials";
import FinalCTA from "@/components/home/FinalCTA";
import { readSiteCopy } from "@/lib/site-copy";

const googleBusinessUrl = process.env.NEXT_PUBLIC_GOOGLE_BUSINESS_URL;

function buildSameAs(): string[] {
  const sameAs: string[] = ["https://www.instagram.com/said.photography"];
  if (googleBusinessUrl) {
    sameAs.push(googleBusinessUrl);
  }
  return sameAs;
}

export function generateMetadata(): Metadata {
  return {
    title: {
      default: "AZIZ Photography | Events, Portraits & Stories in Metro Vancouver",
      template: "%s | AZIZ Photography",
    },
    description:
      "Said Aziz is an NYIP-certified professional photographer capturing events, portraits, and stories across Metro Vancouver, with the craft to make them beautiful and the care to make them true.",
    openGraph: {
      type: "website",
      locale: "en_CA",
      siteName: "AZIZ Photography",
      title: "AZIZ Photography | Events, Portraits & Stories in Metro Vancouver",
      description:
        "Said Aziz is an NYIP-certified professional photographer capturing events, portraits, and stories across Metro Vancouver",
      images: [{ url: "/photos/liwa-dunes.jpg", alt: "Liwa desert dunes at sunrise" }],
    },
    twitter: {
      card: "summary_large_image",
      title: "AZIZ Photography | Events, Portraits & Stories in Metro Vancouver",
      description:
        "Said Aziz is an NYIP-certified professional photographer capturing events, portraits, and stories across Metro Vancouver",
      images: ["/photos/liwa-dunes.jpg"],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default function HomePage() {
  const copy = readSiteCopy();
  const sameAs = buildSameAs();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "ProfessionalService",
          name: "AZIZ Photography",
          description:
            "Said Aziz is an NYIP-certified professional photographer capturing events, portraits, and stories across Metro Vancouver.",
          image: "/photos/liwa-dunes.jpg",
          founder: { "@type": "Person", name: "Said Aziz" },
          email: "aziz.perspectives@gmail.com",
          telephone: "+1 778-322-6565",
          areaServed: [
            "Surrey",
            "Vancouver",
            "Burnaby",
            "Richmond",
            "Langley",
            "White Rock",
            "Delta",
          ].map((name) => ({ "@type": "City", name })),
          sameAs: sameAs,
        }) }}
      />
      <Hero />

      <WhatIDo />
      <SelectedReel />
      <FeaturedStory
        title={copy.featuredStory.title}
        summary={copy.featuredStory.summary}
        image={copy.featuredStory.image}
        readMoreUrl={copy.featuredStory.readMoreUrl}
      />
      <HowItWorks
        title={copy.howItWorks.title}
        steps={copy.howItWorks.steps}
      />
      <CredibilityStrip
        credentials={copy.credibilityStrip.credentials}
        featuredWith={copy.credibilityStrip.featuredWith}
      />
      <Testimonials quotes={copy.testimonials.quotes} />
      <FinalCTA
        headline={copy.finalCTA.headline}
        buttonText={copy.finalCTA.buttonText}
        buttonUrl={copy.finalCTA.buttonUrl}
        responseTimeText={copy.finalCTA.responseTimeText}
      />
    </>
  );
}