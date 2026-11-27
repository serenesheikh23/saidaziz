import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import CaseStudyGallery from "@/components/CaseStudyGallery";
import { FadeIn } from "@/components/FadeIn";
import { Reveal } from "@/components/Reveal";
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

function AmbientBackdrop({
  src,
  className = "",
}: {
  src: string;
  className?: string;
}) {
  if (!src) return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 -z-10 overflow-hidden ${className}`}
    >
      <div
        className="absolute inset-[-20%] bg-cover bg-center"
        style={{
          backgroundImage: `url("${src}")`,
          filter: "blur(80px)",
          opacity: 0.1,
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[var(--bg)] via-transparent to-[var(--bg)]" />
    </div>
  );
}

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

      <header className="relative isolate w-full overflow-hidden bg-[var(--bg)]">
        <AmbientBackdrop src={hero.src} />

        <div className="relative h-[82vh] min-h-[560px] w-full">
          <div className="absolute inset-x-0 bottom-[6vh] top-[6vh] overflow-hidden">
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

            <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg)] via-[var(--bg)]/30 to-transparent" />
          </div>

          {hero.isPlaceholder ? (
            <div className="absolute left-5 top-24 z-20 max-w-xs sm:left-8">
              <PlaceholderNote
                value={PLACEHOLDER}
                source="content/case-studies.json"
              />
            </div>
          ) : null}

          <div className="absolute inset-x-0 bottom-[6vh] z-10">
            <div className="mx-auto w-full max-w-6xl px-5 pb-10 sm:px-8 sm:pb-14">
              <p className="label-caps accent">Case study</p>

              <div className="mt-4 max-w-5xl">
                <Reveal variant="lines">
                  <h1 className="font-display text-5xl leading-[1.03] tracking-tight text-[var(--text)] sm:text-7xl lg:text-8xl">
                    {study.title}
                  </h1>
                </Reveal>
              </div>

              <div className="mt-6 flex items-center gap-4">
                <span
                  aria-hidden="true"
                  className="h-px w-10 bg-[var(--accent)]"
                />
                <p className="label-caps">
                  {study.client} &middot; {study.year}
                </p>
              </div>

              {study.tags.length > 0 ? (
                <ul className="mt-5 flex flex-wrap gap-2">
                  {study.tags.map((tag) => (
                    <li
                      key={tag}
                      className="rounded-full border border-[var(--hairline)] px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-[var(--text-faint)]"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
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
          <section className="grid gap-10 border-b border-[var(--hairline)] py-16 md:grid-cols-2 md:gap-16 md:py-24">
            <div>
              <div className="flex items-baseline gap-3">
                <span className="section-index">01</span>
                <h2 className="label-caps">The brief</h2>
              </div>
              <div className="mt-5 text-base leading-8 text-[var(--text-muted)]">
                <p>{study.brief}</p>
                <PlaceholderNote
                  value={study.brief}
                  source="content/case-studies.json"
                />
              </div>
            </div>

            <div>
              <div className="flex items-baseline gap-3">
                <span className="section-index">02</span>
                <h2 className="label-caps">The approach</h2>
              </div>
              <div className="mt-5 text-base leading-8 text-[var(--text-muted)]">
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
          <section className="relative isolate overflow-hidden py-16 md:py-24">
            <AmbientBackdrop src={hero.src} />

            <div className="max-w-2xl">
              <div className="flex items-baseline gap-3">
                <span className="section-index">03</span>
                <h2 className="label-caps">The feeling</h2>
              </div>
              <div className="mt-5 text-base leading-8 text-[var(--text-muted)]">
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
            <section className="py-24 md:py-36">
              <div className="mx-auto max-w-5xl text-center">
                <span
                  aria-hidden="true"
                  className="mx-auto block h-px w-16 bg-[var(--accent)]"
                />
                <blockquote className="mt-10 font-display text-4xl italic leading-[1.12] tracking-tight text-[var(--text)] sm:text-6xl lg:text-7xl">
                  &ldquo;{study.pullQuote.text}&rdquo;
                </blockquote>
                <p className="label-caps mt-8">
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
              </div>
            </section>
          </FadeIn>
        ) : null}

        <FadeIn>
          <section className="grid gap-12 border-b border-[var(--hairline)] py-16 md:grid-cols-2 md:gap-16 md:py-24">
            <div>
              <div className="flex items-baseline gap-3">
                <span className="section-index">04</span>
                <h2 className="label-caps">The result</h2>
              </div>
              <div className="mt-5 text-base leading-8 text-[var(--text-muted)]">
                <p>{study.result}</p>
                <PlaceholderNote
                  value={study.result}
                  source="content/case-studies.json"
                />
              </div>
            </div>

            {study.clientQuote ? (
              <figure className="border-l border-[var(--accent)]/60 pl-6 sm:pl-8">
                <blockquote className="font-display text-xl italic leading-snug text-[var(--text-muted)] sm:text-2xl">
                  &ldquo;{study.clientQuote.text}&rdquo;
                </blockquote>
                <figcaption className="label-caps mt-5">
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
            <p className="mx-auto max-w-3xl font-display text-4xl leading-tight tracking-tight text-[var(--text)] sm:text-5xl">
              Planning something like this? Let&apos;s talk.
            </p>
            <Link href="/custom-order" className="btn-primary mt-8">
              Start a conversation
            </Link>
            <p className="mt-4 text-xs text-[var(--text-faint)]">
              No obligation. Said replies personally within {RESPONSE_TIME_TEXT}.
            </p>
          </section>
        </FadeIn>
      </article>

      {nextStudy && nextHero ? (
        <FadeIn>
          <section
            aria-label="Next story"
            className="relative isolate w-full overflow-hidden border-t border-[var(--hairline)]"
          >
            <Link
              href={`/work/${nextStudy.slug}`}
              className="group relative block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)]"
            >
              <div aria-hidden="true" className="absolute inset-0 -z-10">
                {nextHero.src ? (
                  <Image
                    src={nextHero.src}
                    alt=""
                    fill
                    sizes="100vw"
                    className="object-cover opacity-25 transition-opacity duration-700 ease-out group-hover:opacity-55"
                  />
                ) : null}
                <div className="absolute inset-0 bg-[#1C1C1E]/55" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1C1C1E] via-[#1C1C1E]/40 to-[#1C1C1E]/80" />
              </div>

              <div className="mx-auto flex w-full max-w-6xl flex-col items-center px-5 py-28 text-center sm:px-8 sm:py-40">
                <p className="label-caps">Next story</p>
                <p className="mt-6 font-display text-5xl leading-[1.02] tracking-tight text-[var(--text)] sm:text-7xl">
                  {nextStudy.title}
                </p>
                <p className="label-caps mt-5">
                  {nextStudy.client} &middot; {nextStudy.year}
                </p>
                <span className="mt-8 inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[var(--text-muted)] transition-colors group-hover:text-[var(--text)]">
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
          </section>
        </FadeIn>
      ) : null}
    </>
  );
}
