import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { readLocations, readPhotos, type Location } from "@/lib/content";
import { isPlaceholder } from "@/lib/placeholder";
import { FadeIn } from "@/components/FadeIn";

export function generateMetadata(): Metadata {
  return {
    title: "Locations | AZIZ Photography",
    description:
      "Photography at meaningful venues across Surrey, Vancouver and Metro Vancouver. Explore the spaces where stories unfold.",
    openGraph: {
      type: "website",
      locale: "en_CA",
      siteName: "AZIZ Photography",
      title: "Locations | AZIZ Photography",
      description:
        "Photography at meaningful venues across Surrey, Vancouver and Metro Vancouver. Explore the spaces where stories unfold.",
    },
    twitter: {
      card: "summary",
      title: "Locations | AZIZ Photography",
      description:
        "Photography at meaningful venues across Surrey, Vancouver and Metro Vancouver. Explore the spaces where stories unfold.",
    },
  };
}

export default function LocationsIndexPage() {
  const locations = readLocations();
  const allPhotos = readPhotos();
  const photoBySlug = new Map(allPhotos.map((p) => [p.slug, p]));

  const visibleLocations = locations.filter(
    (loc) => loc.published && !isPlaceholder(loc.name)
  );

  function getFeaturedPhotoSrc(loc: Location): string {
    if (loc.photoIds && loc.photoIds.length > 0) {
      const firstId = loc.photoIds[0] as string;
      const photo = photoBySlug.get(firstId);
      return photo ? `/photos/${photo.image}` : "/photos/placeholder-01.jpg";
    }
    return "/photos/placeholder-01.jpg";
  }

  function getFeaturedPhotoAlt(loc: Location): string {
    if (loc.photoIds && loc.photoIds.length > 0) {
      const firstId = loc.photoIds[0] as string;
      const photo = photoBySlug.get(firstId);
      return photo ? (photo.alt ?? photo.title) : loc.name;
    }
    return loc.name;
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-5 pb-28 pt-32 sm:px-8 sm:pb-36 sm:pt-40">
      <FadeIn>
        <header className="max-w-2xl">
          <p className="text-[10px] font-medium uppercase tracking-[0.38em] text-[#E53935]">
            Locations
          </p>
          <h1 className="mt-4 font-display text-5xl leading-[1.05] tracking-tight text-[#EDEDED] sm:text-6xl">
            Photography at real venues in Metro Vancouver
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-[#9A9A9F]">
            Spaces that have hosted events, celebrations, and intimate gatherings.
          </p>
        </header>
      </FadeIn>

      {visibleLocations.length === 0 ? (
        <FadeIn>
          <div className="mt-16 border-y border-white/5 py-20 text-center">
            <p className="font-display text-3xl leading-snug tracking-tight text-[#EDEDED] sm:text-4xl">
              No locations yet.
            </p>
            <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-[#9A9A9F]">
              Locations will appear here as they are added.
            </p>
            <Link
              href="/custom-order"
              className="mt-8 inline-flex h-11 items-center justify-center rounded-full border border-white/20 px-6 text-[10px] font-medium uppercase tracking-[0.24em] text-[#EDEDED] transition-colors hover:border-[#E53935] hover:bg-[#E53935] hover:text-[#1C1C1E]"
            >
              Request a Custom Quote
            </Link>
          </div>
        </FadeIn>
      ) : (
        <div className="mt-16 grid gap-10 sm:grid-cols-2 sm:gap-x-10 sm:gap-y-20">
          {visibleLocations.map((loc) => (
            <FadeIn key={loc.slug}>
              <article className="group">
                <Link
                  href={`/locations/${loc.slug}`}
                  className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E53935] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1C1C1E]"
                >
                  <div className="relative aspect-[4/3] overflow-hidden rounded-sm border border-white/5 bg-[#242426]">
                    <Image
                      src={getFeaturedPhotoSrc(loc)}
                      alt={getFeaturedPhotoAlt(loc)}
                      fill
                      sizes="(min-width: 640px) 50vw, 100vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                  </div>

                  <div className="mt-5">
                    <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#E53935]">
                      {loc.city}
                    </p>
                    <h2 className="mt-2 font-display text-3xl tracking-tight text-[#EDEDED] sm:text-4xl">
                      {loc.name}
                    </h2>
                    <p className="mt-3 line-clamp-3 text-sm leading-6 text-[#9A9A9F]">
                      {loc.intro || "A venue for events and celebrations"}
                    </p>
                  </div>
                </Link>
              </article>
            </FadeIn>
          ))}
        </div>
      )}
    </div>
  );
}