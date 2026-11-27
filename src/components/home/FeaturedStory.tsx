import Image from "next/image";
import Link from "next/link";
import { readCollections, readPhotos } from "@/lib/content";
import { getCaseStudyHero, getFeaturedCaseStudy } from "@/lib/case-studies";
import { PLACEHOLDER, isPlaceholder, PlaceholderNote } from "@/lib/placeholder";
import { FadeIn } from "@/components/FadeIn";

interface FeaturedStoryProps {
  title: string;
  summary: string;
  image: string;
  readMoreUrl: string;
}

export default function FeaturedStory({
  title,
  summary,
  image,
  readMoreUrl,
}: FeaturedStoryProps) {
  const featured = getFeaturedCaseStudy();
  const featuredHero = featured ? getCaseStudyHero(featured) : undefined;

  const collections = readCollections();
  const photos = readPhotos();
  const portrait = collections.find((c) => c.title === "Portrait");
  const coverImage = portrait
    ? photos.find((p) => p.slug === portrait.coverPhoto)?.image
    : undefined;

  const displayTitle = featured?.title ?? title;
  const displaySummary = featured?.summary ?? summary;
  const displayReadMoreUrl = featured ? `/work/${featured.slug}` : readMoreUrl;

  const requiredPlaceholder =
    !featured && (isPlaceholder(summary) || isPlaceholder(image));

  if (requiredPlaceholder && process.env.NODE_ENV === "production") {
    return null;
  }

  const fallbackImageSrc = isPlaceholder(image)
    ? coverImage
      ? `/photos/${coverImage}`
      : undefined
    : image;
  const imageSrc = featuredHero?.src ?? fallbackImageSrc;
  const imageAlt = featuredHero?.alt ?? displayTitle;
  const imageIsPlaceholder = featuredHero
    ? featuredHero.isPlaceholder
    : isPlaceholder(image);

  return (
    <FadeIn>
      <section
        id="featured-story"
        className="mx-auto w-full max-w-7xl px-5 py-28 sm:px-8 sm:py-36 lg:py-48 relative isolate"
      >
        <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[var(--surface-1)] aspect-video md:aspect-[16/9]">
          {imageSrc ? (
            <Image
              src={imageSrc}
              alt={imageAlt}
              fill
              sizes="100vw"
              className="object-cover transition-transform duration-1000 ease-out"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-[var(--surface-2)] to-[var(--bg)]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg)]/80 via-[var(--bg)]/30 to-transparent" />
          <div className="absolute left-4 top-4 z-10 max-w-xs">
            <PlaceholderNote
              value={
                imageIsPlaceholder
                  ? featured
                    ? PLACEHOLDER
                    : image
                  : undefined
              }
              source={
                featured
                  ? "content/case-studies.json"
                  : "content/site-copy.json"
              }
            />
          </div>
        </div>

        <div className="mt-12 text-center sm:text-left max-w-2xl mx-auto">
          <p className="text-[10px] font-medium uppercase tracking-[0.35em] text-[var(--accent)]">
            Case Study
          </p>
          <h2 className="mt-4 font-display text-5xl leading-[1.05] tracking-tight text-[var(--text)] sm:text-6xl">
            {displayTitle}
          </h2>
          <div className="mt-6 max-w-sm">
            <p className="text-base leading-7 text-[var(--text)]/70">
              {displaySummary}
            </p>
            <PlaceholderNote
              value={displaySummary}
              source={
                featured ? "content/case-studies.json" : "content/site-copy.json"
              }
            />
          </div>
          <Link
            href={displayReadMoreUrl}
            className="group mt-8 inline-flex items-center gap-2 border border-white/30 px-6 py-2.5 text-[10px] font-medium uppercase tracking-[0.3em] text-[var(--text)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--bg)]"
          >
            Read the story
            <span
              aria-hidden="true"
              className="transition-transform duration-300 group-hover:translate-x-1"
            >
              &rarr;
            </span>
          </Link>
        </div>
      </section>
    </FadeIn>
  );
}
