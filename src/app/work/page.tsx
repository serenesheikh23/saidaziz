import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FadeIn } from "@/components/FadeIn";
import {
  getCaseStudyHero,
  isCaseStudyVisible,
  readCaseStudies,
} from "@/lib/case-studies";
import { PLACEHOLDER, PlaceholderNote } from "@/lib/placeholder";

export function generateMetadata(): Metadata {
  return {
    title: "Case studies",
    description:
      "Selected projects and the stories behind them, from AZIZ Photography.",
  };
}

export default function WorkIndexPage() {
  const isProd = process.env.NODE_ENV === "production";
  const all = readCaseStudies();
  const studies = isProd ? all.filter(isCaseStudyVisible) : all;

  return (
    <div className="mx-auto w-full max-w-6xl px-5 pb-28 pt-32 sm:px-8 sm:pb-36 sm:pt-40">
      <FadeIn>
        <header className="max-w-2xl">
          <p className="text-[10px] font-medium uppercase tracking-[0.38em] text-[#E53935]">
            Work
          </p>
          <h1 className="mt-4 font-display text-5xl leading-[1.05] tracking-tight text-[#EDEDED] sm:text-6xl">
            Case studies
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-[#9A9A9F]">
            Selected projects and the stories behind them.
          </p>
        </header>
      </FadeIn>

      {studies.length === 0 ? (
        <FadeIn>
          <div className="mt-16 border-y border-white/5 py-20 text-center">
            <p className="font-display text-3xl leading-snug tracking-tight text-[#EDEDED] sm:text-4xl">
              New stories are on the way.
            </p>
            <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-[#9A9A9F]">
              In the meantime, explore the galleries.
            </p>
            <Link
              href="/portfolio"
              className="mt-8 inline-flex h-11 items-center justify-center rounded-full border border-white/20 px-6 text-[10px] font-medium uppercase tracking-[0.24em] text-[#EDEDED] transition-colors hover:border-[#E53935] hover:bg-[#E53935] hover:text-[#1C1C1E]"
            >
              View the portfolio
            </Link>
          </div>
        </FadeIn>
      ) : (
        <div className="mt-16 grid gap-16 sm:grid-cols-2 sm:gap-x-10 sm:gap-y-20">
          {studies.map((study) => {
            const hero = getCaseStudyHero(study);
            const visible = isCaseStudyVisible(study);

            return (
              <FadeIn key={study.id}>
                <article>
                  <Link
                    href={`/work/${study.slug}`}
                    className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E53935] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1C1C1E]"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden rounded-sm border border-white/5 bg-[#242426]">
                      {hero.src ? (
                        <Image
                          src={hero.src}
                          alt={hero.alt}
                          fill
                          sizes="(min-width: 640px) 50vw, 100vw"
                          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#2A2A2D] to-[#1C1C1E] text-[10px] uppercase tracking-[0.3em] text-[#6E6E73]">
                          Image
                        </span>
                      )}

                      {!isProd && !visible ? (
                        <span className="absolute left-4 top-4 rounded-full bg-[#1C1C1E]/85 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.22em] text-[#F5A623] backdrop-blur-sm">
                          Draft
                        </span>
                      ) : null}
                    </div>

                    <div className="mt-5">
                      <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#E53935]">
                        {study.client} &middot; {study.year}
                      </p>
                      <h2 className="mt-2 font-display text-3xl leading-tight tracking-tight text-[#EDEDED] sm:text-4xl">
                        {study.title}
                      </h2>
                      <p className="mt-3 line-clamp-3 text-sm leading-6 text-[#9A9A9F]">
                        {study.summary}
                      </p>
                    </div>
                  </Link>

                  {hero.isPlaceholder ? (
                    <PlaceholderNote
                      value={PLACEHOLDER}
                      source="content/case-studies.json"
                    />
                  ) : null}
                  <PlaceholderNote
                    value={study.summary}
                    source="content/case-studies.json"
                  />
                </article>
              </FadeIn>
            );
          })}
        </div>
      )}
    </div>
  );
}
