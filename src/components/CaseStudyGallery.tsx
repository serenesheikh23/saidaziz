"use client";

import Image from "next/image";
import { useState } from "react";
import FullScreenViewer, { type ViewerImage } from "./FullScreenViewer";
import { FadeIn } from "./FadeIn";
import { PLACEHOLDER, PlaceholderNote } from "@/lib/placeholder";

export interface CaseStudyGalleryImage {
  src: string;
  alt: string;
  caption?: string;
  photoSlug?: string;
  title: string;
  isPlaceholder: boolean;
}

type GalleryBlock =
  | { type: "full"; indexes: number[] }
  | { type: "pair"; indexes: number[] }
  | { type: "offset"; indexes: number[] };

function buildBlocks(count: number): GalleryBlock[] {
  const pattern: GalleryBlock["type"][] = ["full", "pair", "offset"];
  const blocks: GalleryBlock[] = [];
  let index = 0;
  let step = 0;

  while (index < count) {
    const type = pattern[step % pattern.length] ?? "full";
    const size = type === "full" ? 1 : 2;
    const indexes = Array.from(
      { length: size },
      (_, offset) => index + offset
    ).filter((value) => value < count);

    blocks.push({ type, indexes });
    index += size;
    step += 1;
  }

  return blocks;
}

function GalleryFigure({
  image,
  index,
  className,
  sizes,
  onOpen,
}: {
  image: CaseStudyGalleryImage;
  index: number;
  className: string;
  sizes: string;
  onOpen: (index: number) => void;
}) {
  const clickable = image.src.trim() !== "";

  return (
    <figure className="group">
      <button
        type="button"
        onClick={() => onOpen(index)}
        disabled={!clickable}
        aria-label={clickable ? `Open ${image.alt} full screen` : undefined}
        className={`relative block w-full overflow-hidden rounded-sm border border-[var(--hairline)] bg-[var(--surface-1)] ${className} ${
          clickable ? "cursor-zoom-in" : "cursor-default"
        }`}
      >
        {clickable ? (
          <Image
            src={image.src}
            alt={image.alt}
            fill
            sizes={sizes}
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[var(--surface-2)] to-[var(--bg)] text-[10px] uppercase tracking-[0.3em] text-[var(--text-faint)]">
            Image
          </span>
        )}
      </button>

      <figcaption className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="caption-meta">
          Frame {String(index + 1).padStart(2, "0")}
        </span>
        {image.caption && !image.isPlaceholder ? (
          <span className="font-display text-xs italic leading-5 text-[var(--text-faint)]">
            {image.caption}
          </span>
        ) : null}
      </figcaption>

      {image.isPlaceholder ? (
        <PlaceholderNote
          value={PLACEHOLDER}
          source="content/case-studies.json"
        />
      ) : null}
    </figure>
  );
}

export default function CaseStudyGallery({
  images,
}: {
  images: CaseStudyGalleryImage[];
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const viewable = images
    .map((image, index) => ({ image, index }))
    .filter(({ image }) => image.src.trim() !== "");

  const viewerImages: ViewerImage[] = viewable.map(({ image, index }) => ({
    id: `${image.photoSlug ?? "case-study-image"}-${index}`,
    src: image.src,
    alt: image.alt,
    title: image.title,
    ...(image.photoSlug ? { href: `/photo/${image.photoSlug}` } : {}),
  }));

  function openImage(index: number) {
    const viewerIndex = viewable.findIndex((item) => item.index === index);
    if (viewerIndex >= 0) setOpenIndex(viewerIndex);
  }

  const blocks = buildBlocks(images.length);

  return (
    <>
      <div className="mt-12 sm:mt-16">
        {blocks.map((block, blockIndex) => {
          const first = block.indexes[0];
          const second = block.indexes[1];
          const firstImage = first === undefined ? undefined : images[first];
          const secondImage = second === undefined ? undefined : images[second];

          if (first === undefined || !firstImage) return null;

          if (block.indexes.length === 1 || block.type === "full") {
            return (
              <FadeIn key={`block-${blockIndex}`}>
                <div className="my-14 sm:my-20">
                  <GalleryFigure
                    image={firstImage}
                    index={first}
                    className="aspect-[16/9]"
                    sizes="100vw"
                    onOpen={openImage}
                  />
                </div>
              </FadeIn>
            );
          }

          if (block.type === "pair") {
            return (
              <FadeIn key={`block-${blockIndex}`}>
                <div className="my-14 grid gap-6 sm:my-20 sm:grid-cols-2 sm:gap-8">
                  <GalleryFigure
                    image={firstImage}
                    index={first}
                    className="aspect-[4/5]"
                    sizes="(min-width: 640px) 50vw, 100vw"
                    onOpen={openImage}
                  />
                  {second !== undefined && secondImage ? (
                    <GalleryFigure
                      image={secondImage}
                      index={second}
                      className="aspect-[4/5] sm:mt-20"
                      sizes="(min-width: 640px) 50vw, 100vw"
                      onOpen={openImage}
                    />
                  ) : null}
                </div>
              </FadeIn>
            );
          }

          const even = blockIndex % 2 === 0;

          return (
            <FadeIn key={`block-${blockIndex}`}>
              <div className="my-14 grid gap-6 sm:my-20 sm:grid-cols-12 sm:gap-8">
                <GalleryFigure
                  image={firstImage}
                  index={first}
                  className={
                    even
                      ? "aspect-[4/5] sm:col-span-7 sm:col-start-1"
                      : "aspect-[4/5] sm:col-span-4 sm:col-start-1 sm:mt-24"
                  }
                  sizes={
                    even
                      ? "(min-width: 640px) 58vw, 100vw"
                      : "(min-width: 640px) 33vw, 100vw"
                  }
                  onOpen={openImage}
                />
                {second !== undefined && secondImage ? (
                  <GalleryFigure
                    image={secondImage}
                    index={second}
                    className={
                      even
                        ? "aspect-[3/4] sm:col-span-4 sm:col-start-9 sm:mt-24"
                        : "aspect-[3/4] sm:col-span-7 sm:col-start-6"
                    }
                    sizes={
                      even
                        ? "(min-width: 640px) 33vw, 100vw"
                        : "(min-width: 640px) 58vw, 100vw"
                    }
                    onOpen={openImage}
                  />
                ) : null}
              </div>
            </FadeIn>
          );
        })}
      </div>

      {openIndex !== null ? (
        <FullScreenViewer
          images={viewerImages}
          initialIndex={openIndex}
          onClose={() => setOpenIndex(null)}
        />
      ) : null}
    </>
  );
}
