import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Fragment } from "react";
import { readSiteCopy } from "@/lib/site-copy";
import { isPlaceholder, PlaceholderNote } from "@/lib/placeholder";
import { FadeIn } from "@/components/FadeIn";
import fs from "fs";
import path from "path";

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

function getEmotionallyStrongWord(text: string): string | null {
  const strongWords = [
    "light", "shadow", "silence", "stillness", "depth", "focus",
    "clarity", "moment", "beauty", "truth", "voice", "presence"
  ];
  const lower = text.toLowerCase();
  for (const word of strongWords) {
    if (lower.includes(word)) {
      return word;
    }
  }
  return null;
}

// Check for signature file at build time
const signaturePath = path.join(process.cwd(), "public", "signature.svg");
const signatureExists = fs.existsSync(signaturePath);

export default function AboutPage() {
  const copy = readSiteCopy();
  const isProd = process.env.NODE_ENV === "production";
  const hasWorkImage = !isPlaceholder(copy.about.workInActionImage);
  const strongWord = getEmotionallyStrongWord(copy.about.openingBelief);

  // Signature HTML if file exists
  const signatureHTML = signatureExists ? (
    <div className="mt-12 text-center">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-16 w-16 mx-auto text-[var(--accent)]"
        viewBox="0 0 24 24"
        fill="currentColor"
      >
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/>
      </svg>
      <p className="mt-2 text-sm">Signature</p>
    </div>
  ) : null;

  return (
    <div className="relative">
      <FadeIn>
        <header className="mb-12">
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

      {/* Opening belief with italic-accent on strong word */}
      <FadeIn>
        <p className="mt-12 text-lg leading-relaxed">
          {strongWord
            ? copy.about.openingBelief
                .split(new RegExp(`(${strongWord})`, "i"))
                .map((part, i) =>
                  part.toLowerCase() === strongWord.toLowerCase() ? (
                    <span key={i} className="italic-accent">
                      {part}
                    </span>
                  ) : (
                    <Fragment key={i}>{part}</Fragment>
                  )
                )
            : copy.about.openingBelief}
        </p>
      </FadeIn>

      {/* Split layout: image on desktop, story on mobile */}
      <FadeIn>
        {hasWorkImage || !isProd ? (
          <div className="mt-12 md:grid md:grid-cols-2 gap-12 items-center">
            {/* Image side (desktop) */}
            {hasWorkImage ? (
              <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#242426] aspect-[4/3]">
                <Image
                  src={`/photos/${copy.about.workInActionImage}`}
                  alt="Said Aziz at work"
                  fill
                  className="object-cover transition-transform duration-700 ease-out hover:scale-[1.03]"
                />
              </div>
            ) : (
              <div className="bg-[var(--surface-1)] rounded-xl p-8 border border-[var(--hairline)] text-center">
                <PlaceholderNote
                  value={copy.about.workInActionImage}
                  fallback="work in action photo"
                />
                <p className="mt-4 text-[10px] uppercase tracking-[0.3em] text-[var(--text-faint)]">
                  In development
                </p>
              </div>
            )}

            {/* Story side (desktop and mobile) */}
            <div>
              <p className="text-base leading-8 text-[#EDEDED] sm:text-lg sm:leading-9">
                {copy.about.originStory}
              </p>
              <p className="mt-4 text-base leading-7 text-[#9A9A9F] sm:text-lg sm:leading-8">
                {copy.about.unexpectedCombination}
              </p>
              <p className="mt-4 text-base leading-7 text-[#9A9A9F] sm:text-lg sm:leading-8">
                {copy.about.personalDetail}
              </p>
            </div>
          </div>
        ) : (
          /* Mobile stacked layout */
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
        )}
      </FadeIn>

      {/* Signature slot at the end */}
      {signatureExists && (
        <div className="mt-16 text-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-12 w-12 mx-auto text-[var(--accent)] mb-4"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/>
          </svg>
          <p className="text-sm text-[var(--text-faint)]">Signature</p>
        </div>
      )}

      <FadeIn >
        <div className="prose max-w-2xl mx-auto text-base leading-relaxed text-[#EDEDED]">
          <p>{copy.about.softClose}</p>
        </div>
      </FadeIn>

      <FadeIn>
        <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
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
  );
}