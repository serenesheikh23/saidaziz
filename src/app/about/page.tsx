import type { Metadata } from "next";
import Link from "next/link";
import { readSite } from "@/lib/content";

export function generateMetadata(): Metadata {
  const site = readSite();
  return {
    title: "About",
    description: site.aboutText.slice(0, 140),
  };
}

export default function AboutPage() {
  const site = readSite();
  const paragraphs = site.aboutText
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <div className="mx-auto w-full max-w-3xl px-5 pb-28 pt-32 sm:px-8 sm:pb-36 sm:pt-40">
      <header>
        <p className="text-[10px] font-medium uppercase tracking-[0.38em] text-[#E53935]">
          About
        </p>
        <h1 className="mt-4 font-display text-5xl leading-[1.06] tracking-tight text-[#EDEDED] sm:text-6xl">
          {site.siteTitle}
        </h1>
        {site.tagline ? (
          <p className="mt-6 font-display text-2xl leading-snug tracking-tight text-[#9A9A9F] sm:text-3xl">
            {site.tagline}
          </p>
        ) : null}
      </header>

      <div className="mt-12 space-y-6 border-t border-white/5 pt-10 text-base leading-8 text-[#C9C9CC] sm:mt-14 sm:text-lg sm:leading-9">
        {paragraphs.length > 0 ? (
          paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))
        ) : (
          <p className="text-[#9A9A9F]">More about the artist is coming soon.</p>
        )}
      </div>

      <div className="mt-12 flex flex-wrap items-center gap-4 border-t border-white/5 pt-8">
        <Link
          href="/contact"
          className="group inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#E53935] px-6 text-xs font-medium uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#C92F2C]"
        >
          Get in touch
          <span
            aria-hidden="true"
            className="transition-transform duration-300 group-hover:translate-x-1"
          >
            &rarr;
          </span>
        </Link>
        <Link
          href="/portfolio"
          className="inline-flex h-11 items-center justify-center rounded-full border border-white/15 px-6 text-xs font-medium uppercase tracking-[0.18em] text-[#EDEDED] transition-colors hover:border-white/30 hover:bg-white/5"
        >
          View portfolio
        </Link>
      </div>
    </div>
  );
}
