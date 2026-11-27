import Image from "next/image";
import Link from "next/link";
import { readSiteCopy } from "@/lib/site-copy";
import { isPlaceholder, PlaceholderNote } from "@/lib/placeholder";
import { readCollections, readPhotos } from "@/lib/content";
import { FadeIn } from "@/components/FadeIn";

interface TileProps {
  title: string;
  feeling: string;
  collectionSlug: string;
  image: string;
  coverImage?: string;
  index?: number;
}

function Tile({ title, feeling, collectionSlug, image, coverImage, index = 0 }: TileProps) {
  const collections = readCollections();
  const photos = readPhotos();
  const collection = collections.find((c) => c.slug === collectionSlug);
  const cover = coverImage
    ? photos.find((p) => p.slug === coverImage)?.image
    : undefined;
  const linkHref = collection
    ? `/collection/${collection.slug}`
    : "/portfolio";

  const hasImage =
    cover && !isPlaceholder(image) && !isPlaceholder(coverImage);
  const idx = index + 1;
  const sectionNum = idx < 10 ? `0${idx}` : `${idx}`;

  return (
    <article className="relative block overflow-hidden rounded-2xl border border-white/10 bg-[var(--surface-1)] p-6">
      <div className="aspect-[4/3] mb-6 rounded-xl overflow-hidden bg-[var(--surface-2)]">
        {hasImage ? (
          <Image
            src={`/photos/${cover}`}
            alt={title}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 768px) 50vw, 100vw"
            className="photo-frame object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-[var(--surface-2)] to-[var(--bg)]" />
        )}
        {isPlaceholder(image) ? (
          <PlaceholderNote value={image} fallback="tile image" />
        ) : null}
      </div>
      <div className="border-hairline-strong border-b-2 pb-4 mb-4">
        <h3 className="font-display text-2xl leading-[1.05] tracking-tight text-[var(--text)]">
          <span className="section-index">{sectionNum}</span> {title}
        </h3>
      </div>
      <p className="mt-3 text-base leading-7 text-[var(--text)]/70">
        <span className="italic-accent">{feeling}</span>
      </p>
      <Link
        href={linkHref}
        className="mt-6 inline-flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.3em] text-[var(--text-faint)] transition-colors hover:text-[var(--text)]"
      >
        View {title.toLowerCase()}
        <span
          aria-hidden="true"
          className="transition-transform duration-300 group-hover:translate-x-1"
        >
          &rarr;
        </span>
      </Link>
    </article>
  );
}

export default function WhatIDo() {
  const copy = readSiteCopy();

  return (
    <FadeIn>
      <section
        id="what-i-do"
        className="mx-auto w-full max-w-7xl px-5 py-28 sm:px-8 sm:py-36 lg:py-48"
      >
        <div className="flex flex-col gap-5 border-t border-white/10 pt-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.35em] text-[var(--accent)]">
              Disciplines
            </p>
            <h2 className="mt-3 font-display text-5xl tracking-[-0.03em] text-[var(--text)] sm:text-6xl md:text-7xl">
              What I Do
            </h2>
          </div>
        </div>

        <div className="mt-20 grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
          {copy.whatIDo.tiles.map((tile, i) => (
            <Tile
              key={tile.title}
              title={tile.title}
              feeling={tile.feeling}
              collectionSlug={tile.collectionSlug}
              image={tile.image}
              coverImage={tile.collectionSlug ? undefined : undefined}
              index={i}
            />
          ))}
        </div>
      </section>
    </FadeIn>
  );
}
