import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { readLocations, readPhotos } from "@/lib/content";
import { isPlaceholder, PlaceholderNote } from "@/lib/placeholder";
import { FadeIn } from "@/components/FadeIn";
import PhotoGrid from "@/components/PhotoGrid";

type LocationPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  const locations = readLocations().filter(
    (loc) => loc.published && !isPlaceholder(loc.name)
  );
  return locations.map((loc) => ({ slug: loc.slug }));
}

export async function generateMetadata({
  params,
}: LocationPageProps): Promise<Metadata> {
  const { slug } = await params;
  const locations = readLocations();
  const loc = locations.find((l) => l.slug === slug);

  if (!loc) {
    // TypeScript doesn't allow notFound() in generateMetadata return,
    // so we just return metadata and handle in component.
    // The page will still work; notFound is called in the component.
    return {
      title: "Location not found",
    };
  }

  if (isPlaceholder(loc.name) || !loc.published) {
    return {
      title: "Location not found",
    };
  }

  const photoBySlug = new Map(
    readPhotos().map((photo) => [photo.slug, photo])
  );

  const firstPhotoId = loc.photoIds?.[0];
  const firstPhoto = firstPhotoId ? photoBySlug.get(firstPhotoId) : undefined;

  return {
    title: `Photography at ${loc.name}, ${loc.city} | AZIZ Photography`,
    description:
      loc.seoDescription ||
      `${loc.intro || "A venue for events and celebrations"} in ${loc.city}`,
    openGraph: {
      type: "website",
      locale: "en_CA",
      siteName: "AZIZ Photography",
      title: `Photography at ${loc.name}, ${loc.city} | AZIZ Photography`,
      description:
        loc.seoDescription ||
        `${loc.intro || "A venue for events and celebrations"} in ${loc.city}`,
      images: firstPhoto
        ? [{ url: `/photos/${firstPhoto.image}`, alt: `${loc.name}, ${loc.city}` }]
        : undefined,
    },
    twitter: {
      card: "summary",
      title: `Photography at ${loc.name}, ${loc.city} | AZIZ Photography`,
      description:
        loc.seoDescription ||
        `${loc.intro || "A venue for events and celebrations"} in ${loc.city}`,
    },
  };
}

export default async function LocationPage({
  params,
}: LocationPageProps) {
  const { slug } = await params;
  const locations = readLocations();
  const loc = locations.find((l) => l.slug === slug);

  if (!loc) notFound();

  if (isPlaceholder(loc.name) || !loc.published) notFound();

  const allPhotos = readPhotos();
  const photoBySlug = new Map(allPhotos.map((p) => [p.slug, p]));

  const visiblePhotos = allPhotos.filter((p) =>
    loc.photoIds ? loc.photoIds.includes(p.slug) : false
  );

  const firstPhotoId = loc.photoIds?.[0];
  const firstPhoto = firstPhotoId ? photoBySlug.get(firstPhotoId) : undefined;

  return (
    <div className="mx-auto w-full max-w-6xl px-5 pb-28 pt-32 sm:px-8 sm:pb-36 sm:pt-40">
      <FadeIn>
        <header className="relative isolate h-[70vh] min-h-[520px] w-full overflow-hidden">
          {loc.photoIds && loc.photoIds.length > 0 ? (
            <Image
              src={`/photos/${firstPhoto!.image}`}
              alt={firstPhoto!.alt ?? firstPhoto!.title}
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-[#2A2A2D] to-[#1C1C1E]" />
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-[#1C1C1E]/35 via-transparent to-transparent" />

          <div className="absolute inset-x-0 bottom-0 z-10">
            <div className="mx-auto w-full max-w-6xl px-5 pb-10 sm:px-8 sm:pb-14">
              <p className="text-[10px] font-medium uppercase tracking-[0.35em] text-[#E53935]">
                Location
              </p>
              <h1 className="mt-4 max-w-4xl font-display text-5xl leading-[1.03] tracking-tight text-[#EDEDED] sm:text-7xl">
                {loc.name}
              </h1>
              <p className="mt-5 text-[10px] font-medium uppercase tracking-[0.3em] text-[#EDEDED]/70">
                {loc.city}
              </p>
            </div>
          </div>
        </header>
      </FadeIn>

      <article className="mx-auto w-full max-w-6xl px-5 pb-28 sm:px-8 sm:pb-36">
        <FadeIn>
          <section className="grid gap-10 border-b border-white/5 py-16 md:grid-cols-2 md:gap-16 md:py-24">
            <div>
              <h2 className="text-[10px] font-medium uppercase tracking-[0.32em] text-[#E53935]">
                The story
              </h2>
              <div className="mt-5 text-base leading-8 text-[#EDEDED]/85">
                <p>
                  {loc.story ||
                    "Awaiting your story. Every venue has a story waiting to be photographed."}
                </p>
                {loc.story && (
                  <PlaceholderNote
                    value={loc.story}
                    source="content/locations.json"
                  />
                )}
              </div>
            </div>

            <div>
              <h2 className="text-[10px] font-medium uppercase tracking-[0.32em] text-[#E53935]">
                Photo grid
              </h2>
              <div className="mt-5">
                {visiblePhotos.length > 0 ? (
                  <PhotoGrid photos={visiblePhotos} columns={3} />
                ) : (
                  <p className="text-sm text-[#6E6E73]">
                    No photographs uploaded yet. Please share your images.
                  </p>
                )}
              </div>
            </div>
          </section>
        </FadeIn>

        <FadeIn>
          <section className="py-16 md:py-24">
            <div className="max-w-2xl">
              <h2 className="text-[10px] font-medium uppercase tracking-[0.32em] text-[#E53935]">
                Planning something at {loc.name}?
              </h2>
              <p className="mt-4 text-base leading-7 text-[#EDEDED]/85">
                I&apos;d love to hear about your event or gathering at this venue. Let&apos;s connect
                and discuss how I can capture your story.
              </p>
              <div className="mt-6">
                <Link
                  href="/custom-order"
                  className="inline-flex h-12 items-center justify-center rounded-full bg-[#E53935] px-8 text-[10px] font-medium uppercase tracking-[0.24em] text-[#1C1C1E] transition-colors hover:bg-[#EF5350] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E53935] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1C1C1E]"
                >
                  Request a Custom Quote
                </Link>
              </div>
            </div>
          </section>
        </FadeIn>
      </article>
    </div>
  );
}