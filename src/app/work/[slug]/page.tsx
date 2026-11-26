import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import CaseStudyGallery from "@/components/CaseStudyGallery";
import { FadeIn } from "@/components/FadeIn";
import {
  getCaseStudy,
  getCaseStudyHero,
  getCaseStudyPlaceholderFields,
  isCaseStudyVisible,
  readCaseStudies,
  resolveCaseStudyImages,
} from "@/lib/case-studies";
import { PLACEHOLDER, PlaceholderNote, isPlaceholder } from "@/lib/placeholder";
import { RESPONSE_TIME_TEXT } from "@/lib/site-config";

type CaseStudyPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  const studies =
    process.env.NODE_ENV === "production"
      ? readCaseStudies().filter(isCaseStudyVisible)
      : readCaseStudies();

  return studies.map((study) => ({ slug: study.slug }));
}

export async function generateMetadata({
  params,
}: CaseStudyPageProps): Promise<Metadata> {
  const { slug } = await params;
  const study = getCaseStudy(slug);

  if (!study) {
    return { title: "Case study not found" };
  }

  const isProd = process.env.NODE_ENV === "production";
  const visible = isCaseStudyVisible(study);

  if (isProd && !visible) {
    return {
      title: "Case study not found",
      robots: { index: false, follow: false },
    };
  }

  const hero = getCaseStudyHero(study);

  return {
    title: {
      absolute: `${study.title} | ${study.client} | AZIZ Photography`,
    },
    description: study.seoDescription,
    openGraph: {
      title: `${study.title} | ${study.client}`,
      description: study.seoDescription,
      images: hero.src ? [{ url: hero.src, alt: hero.alt }] : undefined,
    },
    robots: visible ? undefined : { index: false, follow: false },
  };
}

export default async function CaseStudyPage({ params }: CaseStudyPageProps) {
  const { slug } = await params;
  const study = getCaseStudy(slug);

  if (!study) notFound();

  const isProd = process.env.NODE_ENV === "production";
  if (isProd && !isCaseStudyVisible(study)) notFound();

  const hero = getCaseStudyHero(study);
  const images = resolveCaseStudyImages(study);
  const placeholderFields = getCaseStudyPlaceholderFields(study);

  const allStudies = readCaseStudies();
  const navigable = isProd ? allStudies.filter(isCaseStudyVisible) : allStudies;
  const currentIndex = navigable.findIndex((item) => item.slug === study.slug);
  const nextStudy =
    navigable.length > 1 && currentIndex >= 0
      ? navigable[(currentIndex + 1) % navigable.length]
      : undefined;
  const nextHero = nextStudy ? getCaseStudyHero(nextStudy) : undefined;

  const base = (
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ).replace(/\/$/, "");
  const visibleTags = study.tags.filter((tag) => !isPlaceholder(tag));
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: study.title,
    headline: `${study.title} — ${study.client}`,
    description: study.seoDescription,
    creator: { "@type": "Person", name: "Said Aziz" },
    ...(isPlaceholder(study.year) ? {} : { dateCreated: study.year }),
    ...(hero.src
      ? {
          image: `${base}${hero.src.startsWith("/") ? "" : "/"}${hero.src}`,
        }
      : {}),
    ...(visibleTags.length > 0 ? { keywords: visibleTags.join(", ") } : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="relative isolate h-[70vh] min-h-[520px] w-full overflow-hidden">
        {hero.src ? (
          <Image
            src={hero.src}
            alt={hero.alt}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#2A2A2D] to-[#1C1C1E]" />
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-[#1C1C1E] via-[#1C1C1E]/35 to-transparent" />

        {hero.isPlaceholder ? (
          <div className="absolute left-5 top-24 z-10 max-w-xs sm:left-8">
            <PlaceholderNote
              value={PLACEHOLDER}
              source="content/case-studies.json"
            />
          </div>
        ) : null}

        <div className="absolute inset-x-0 bottom-0 z-10">
          <div className="mx-auto w-full max-w-6xl px-5 pb-10 sm:px-8 sm:pb-14">
            <p className="text-[10px] font-medium uppercase tracking-[0.35em] text-[#E53935]">
              Case study
            </p>
            <h1 className="mt-4 max-w-4xl font-display text-5xl leading-[1.03] tracking-tight text-[#EDEDED] sm:text-7xl">
              {study.title}
            </h1>
            <p className="mt-5 text-[10px] font-medium uppercase tracking-[0.3em] text-[#EDEDED]/70">
              {study.client} &middot; {study.year}
            </p>
            {study.tags.length > 0 ? (
              <ul className="mt-5 flex flex-wrap gap-2">
                {study.tags.map((tag) => (
                  <li
                    key={tag}
                    className="rounded-full border border-white/10 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-[#9A9A9F]"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      </header>

      <article className="mx-auto w-full max-w-6xl px-5 pb-28 sm:px-8 sm:pb-36">
        {!isProd && placeholderFields.length > 0 ? (
          <div className="dashed-amber-sentinel mt-6">
            <p className="font-medium">
              Preview: this study is not publishable yet.
            </p>
            <p className="mt-1">
              Remaining placeholders: {placeholderFields.join(", ")}.
            </p>
          </div>
        ) : null}

        <FadeIn>
          <section className="grid gap-10 border-b border-white/5 py-16 md:grid-cols-2 md:gap-16 md:py-24">
            <div>
              <h2 className="text-[10px] font-medium uppercase tracking-[0.32em] text-[#E53935]">
                The brief
              </h2>
              <div className="mt-5 text-base leading-8 text-[#EDEDED]/85">
                <p>{study.brief}</p>
                <PlaceholderNote
                  value={study.brief}
                  source="content/case-studies.json"
                />
              </div>
            </div>

            <div>
              <h2 className="text-[10px] font-medium uppercase tracking-[0.32em] text-[#E53935]">
                The approach
              </h2>
              <div className="mt-5 text-base leading-8 text-[#EDEDED]/85">
                <p>{study.approach}</p>
                <PlaceholderNote
                  value={study.approach}
                  source="content/case-studies.json"
                />
              </div>
            </div>
          </section>
        </FadeIn>

        <FadeIn>
          <section className="py-16 md:py-24">
            <div className="max-w-2xl">
              <h2 className="text-[10px] font-medium uppercase tracking-[0.32em] text-[#E53935]">
                The feeling
              </h2>
              <div className="mt-5 text-base leading-8 text-[#EDEDED]/85">
                <p>{study.feelingIntro}</p>
                <PlaceholderNote
                  value={study.feelingIntro}
                  source="content/case-studies.json"
                />
              </div>
            </div>

            {images.length > 0 ? <CaseStudyGallery images={images} /> : null}
          </section>
        </FadeIn>

        {study.pullQuote ? (
          <FadeIn>
            <section className="border-y border-white/5 py-20 md:py-28">
              <blockquote className="mx-auto max-w-4xl text-center font-display text-3xl italic leading-[1.25] tracking-tight text-[#EDEDED] sm:text-5xl">
                &ldquo;{study.pullQuote.text}&rdquo;
              </blockquote>
              <p className="mt-6 text-center text-[10px] uppercase tracking-[0.3em] text-[#6E6E73]">
                {study.pullQuote.attribution}
              </p>
              <div className="mx-auto mt-6 max-w-md">
                <PlaceholderNote
                  value={study.pullQuote.text}
                  source="content/case-studies.json"
                />
                <PlaceholderNote
                  value={study.pullQuote.attribution}
                  source="content/case-studies.json"
                />
              </div>
            </section>
          </FadeIn>
        ) : null}

        <FadeIn>
          <section className="grid gap-12 border-b border-white/5 py-16 md:grid-cols-2 md:gap-16 md:py-24">
            <div>
              <h2 className="text-[10px] font-medium uppercase tracking-[0.32em] text-[#E53935]">
                The result
              </h2>
              <div className="mt-5 text-base leading-8 text-[#EDEDED]/85">
                <p>{study.result}</p>
                <PlaceholderNote
                  value={study.result}
                  source="content/case-studies.json"
                />
              </div>
            </div>

            {study.clientQuote ? (
              <figure className="border-l border-[#E53935]/60 pl-6 sm:pl-8">
                <blockquote className="font-display text-2xl leading-snug text-[#EDEDED] sm:text-3xl">
                  &ldquo;{study.clientQuote.text}&rdquo;
                </blockquote>
                <figcaption className="mt-5 text-[10px] uppercase tracking-[0.28em] text-[#6E6E73]">
                  {study.clientQuote.name} &middot; {study.clientQuote.role}
                </figcaption>
                <PlaceholderNote
                  value={study.clientQuote.text}
                  source="content/case-studies.json"
                />
                <PlaceholderNote
                  value={study.clientQuote.name}
                  source="content/case-studies.json"
                />
                <PlaceholderNote
                  value={study.clientQuote.role}
                  source="content/case-studies.json"
                />
              </figure>
            ) : null}
          </section>
        </FadeIn>

        <FadeIn>
          <section className="py-16 text-center md:py-24">
            <p className="mx-auto max-w-3xl font-display text-4xl leading-tight tracking-tight text-[#EDEDED] sm:text-5xl">
              Planning something like this? Let&apos;s talk.
            </p>
            <Link
              href="/custom-order"
              className="mt-8 inline-flex h-12 items-center justify-center rounded-full bg-[#EDEDED] px-8 text-[10px] font-medium uppercase tracking-[0.24em] text-[#1C1C1E] transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E53935] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1C1C1E]"
            >
              Start a conversation
            </Link>
            <p className="mt-4 text-xs text-[#6E6E73]">
              No obligation. Said replies personally within {RESPONSE_TIME_TEXT}.
            </p>
          </section>
        </FadeIn>

        {nextStudy && nextHero ? (
          <FadeIn>
            <nav aria-label="Next story" className="border-t border-white/10 pt-12">
              <p className="text-[10px] uppercase tracking-[0.3em] text-[#6E6E73]">
                Next story
              </p>
              <Link
                href={`/work/${nextStudy.slug}`}
                className="group mt-5 grid gap-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E53935] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1C1C1E] sm:grid-cols-[240px_minmax(0,1fr)] sm:items-center"
              >
                <div className="relative aspect-[4/3] overflow-hidden rounded-sm border border-white/5 bg-[#242426]">
                  {nextHero.src ? (
                    <Image
                      src={nextHero.src}
                      alt={nextHero.alt}
                      fill
                      sizes="(min-width: 640px) 240px, 100vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#2A2A2D] to-[#1C1C1E] text-[10px] uppercase tracking-[0.3em] text-[#6E6E73]">
                      Image
                    </span>
                  )}
                </div>

                <div>
                  <p className="text-[10px] uppercase tracking-[0.28em] text-[#E53935]">
                    {nextStudy.client} &middot; {nextStudy.year}
                  </p>
                  <p className="mt-2 font-display text-3xl tracking-tight text-[#EDEDED] sm:text-4xl">
                    {nextStudy.title}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#9A9A9F] transition-colors group-hover:text-[#EDEDED]">
                    Read the story
                    <span
                      aria-hidden="true"
                      className="transition-transform duration-300 group-hover:translate-x-1"
                    >
                      &rarr;
                    </span>
                  </span>
                </div>
              </Link>
            </nav>
          </FadeIn>
        ) : null}
      </article>
    </>
  );
}
