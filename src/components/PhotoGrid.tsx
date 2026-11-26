"use client";

import Image from "next/image";
import { useState } from "react";
import { motion } from "framer-motion";
import type { Photo } from "@/types/content";
import FullScreenViewer, { type ViewerImage } from "./FullScreenViewer";

export default function PhotoGrid({
  photos,
  columns = 3,
}: {
  photos: Photo[];
  columns?: 2 | 3;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  if (photos.length === 0) {
    return (
      <p className="rounded-lg border border-white/5 bg-[#242426] px-5 py-10 text-sm text-[#9A9A9F]">
        No photographs here yet.
      </p>
    );
  }

  const viewerImages: ViewerImage[] = photos.map((photo) => ({
    id: photo.slug,
    src: `/photos/${photo.image}`,
    alt: photo.alt ?? photo.title,
    title: photo.title,
    feeling: photo.feeling,
    moment: photo.moment,
    href: `/photo/${photo.slug}`,
  }));

  return (
    <>
      <div
        className={
          columns === 2
            ? "columns-1 gap-4 sm:columns-2"
            : "columns-1 gap-4 sm:columns-2 lg:columns-3"
        }
      >
        {photos.map((photo, index) => (
          <motion.figure
            key={photo.slug}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{
              duration: 0.6,
              ease: "easeOut",
              delay: (index % 3) * 0.1,
            }}
            className="group mb-4 break-inside-avoid overflow-hidden rounded-lg border border-white/5 bg-[#242426]"
          >
            <button
              type="button"
              onClick={() => setOpenIndex(index)}
              aria-label={`Open ${photo.title} full screen`}
              className="relative block w-full overflow-hidden"
            >
              <Image
                src={`/photos/${photo.thumbnail ?? photo.image}`}
                alt={photo.alt ?? photo.title}
                width={photo.width}
                height={photo.height}
                sizes={
                  columns === 2
                    ? "(min-width: 640px) 50vw, 100vw"
                    : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                }
                placeholder={photo.blurDataUrl ? "blur" : "empty"}
                blurDataURL={photo.blurDataUrl}
                quality={75}
                className="h-auto w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
            </button>
            <figcaption className="flex flex-col sm:flex-row gap-4 px-4 py-3.5 items-baseline">
              <span className="font-display text-lg tracking-tight text-[#EDEDED]">
                {photo.title}
              </span>
              {photo.moment && (
                <p className="font-display italic text-xs text-opacity-60 line-clamp-1">
                  {photo.moment}
                </p>
              )}
              <span className="shrink-0 text-[10px] tracking-[0.25em] text-[#6E6E73]">
                {String(index + 1).padStart(2, "0")}
              </span>
            </figcaption>
          </motion.figure>
        ))}
      </div>

      {openIndex !== null && (
        <FullScreenViewer
          images={viewerImages}
          initialIndex={openIndex}
          onClose={() => setOpenIndex(null)}
        />
      )}
    </>
  );
}
