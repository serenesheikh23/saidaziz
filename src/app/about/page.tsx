import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { readSiteCopy } from "@/lib/site-copy";
import { isPlaceholder, PlaceholderNote } from "@/lib/placeholder";
import { FadeIn } from "@/components/FadeIn";

export function generateMetadata(): Metadata {
  return {
    title: "About Said Aziz | AZIZ Photography",
    description:
      "Said Aziz is an NYIP-certified photographer and PMP project manager based in Surrey, BC, capturing events, portraits, and stories across Metro Vancouver.",
    openGraph: {
      type: "website",
      locale: "en_CA",
      siteName: "AZIZ Photography",
      title: "About Said Aziz | AZIZ Photography",
      description:
        "Said Aziz is an NYIP-certified photographer and PMP project manager based in Surrey, BC, capturing events, portraits, and stories across Metro Vancouver.",
    },
    twitter: {
      card: "summary",
      title: "About Said Aziz | AZIZ Photography",
      description:
        "Said Aziz is an NYIP-certified photographer and PMP project manager based in Surrey, BC, capturing events, portraits, and stories across Metro Vancouver.",
    },
  };
}

export default function AboutPage() {
  const copy = readSiteCopy();
  const isProd = process.env.NODE_ENV === "production";
  const hasWorkImage = !isPlaceholder(copy.about.workInActionImage);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Person",
            name: "Said Aziz",
            jobTitle: "Photographer",
            address: {
              "@type": "PostalAddress",
              addressLocality: "Surrey",
              addressRegion: "BC",
              addressCountry: "CA",
            },
            sameAs: ["https://www.instagram.com/said.photography"],
          }),
        }}
      />
      <div className="mx-auto w-full max-w-3xl px-5 pb-28 pt-32 sm:px-8 sm:pb-36 sm:pt-40">
        <FadeIn>
          <header>
            <p className="text-[10px] font-medium uppercase tracking-[0.38em] text-[#E53935]">
              About
            </p>
            <h1 className="mt-4 font-display text-5xl leading-[1.06] tracking-tight text-[#EDEDED] sm:text-6xl">
              Said Aziz
            </h1>
            <p className="mt-6 font-display text-2xl leading-snug tracking-tight text-[#9A9A9F] sm:text-3xl">
              Light, shadow and silence.
            </p>
          </header>
        </FadeIn>

        <FadeIn>
          <div className="mt-12 space-y-6 border-t border-white/5 pt-10 text-base leading-8 text-[#EDEDED] sm:mt-14 sm:text-lg sm:leading-9">
            <p>{copy.about.openingBelief}</p>
            {!isPlaceholder(copy.about.originStory) ? (
              <p>{copy.about.originStory}</p>
            ) : isProd ? null : (
              <PlaceholderNote value={copy.about.originStory} fallback="origin story" />
            )}
            <p>{copy.about.unexpectedCombination}</p>
            {!isPlaceholder(copy.about.personalDetail) ? (
              <p>{copy.about.personalDetail}</p>
            ) : isProd ? null : (
              <PlaceholderNote value={copy.about.personalDetail} fallback="personal detail" />
            )}
          </div>
        </FadeIn>

        {(hasWorkImage || !isProd) && (
          <FadeIn>
            <div className="mt-12 border-t border-white/10 pt-12 relative overflow-hidden rounded-2xl border border-white/10 bg-[#242426] aspect-video md:aspect-[16/9]">
              {hasWorkImage ? (
                <Image
                  src={`/photos/${copy.about.workInActionImage}`}
                  alt="Said Aziz at work"
                  fill
                  sizes="(max-width: 768px) 100vw, 768px"
                  className="object-cover"
                />
              ) : (
                <div className="h-full w-full bg-gradient-to-br from-[#2A2A2D] to-[#1C1C1E]" />
              )}
              {!hasWorkImage && (
                <PlaceholderNote value={copy.about.workInActionImage} fallback="work in action photo" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#1C1C1E]/80 via-transparent to-[#1C1C1E]/30" />
              <div className="absolute bottom-6 left-6 z-10 text-[#EDEDED]">
                <p className="text-[10px] font-medium uppercase tracking-[0.35em] text-[#E53935]">
                  Work in Action
                </p>
                <h3 className="font-display text-xl leading-snug text-[#EDEDED]">
                  Photographing moments that matter
                </h3>
              </div>
            </div>
          </FadeIn>
        )}

        <FadeIn>
          <div className="mt-12 flex flex-col gap-4 border-t border-white/5 pt-10 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-display text-xl leading-snug text-[#EDEDED]">
              {copy.about.softClose}
            </p>
            <Link
              href={copy.about.ctaButtonUrl}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#E53935] px-6 text-xs font-medium uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#C92F2C]"
            >
              Request a Custom Quote
              <span
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:translate-x-1"
              >
                &rarr;
              </span>
            </Link>
          </div>
        </FadeIn>
      </div>
    </>
  );
}