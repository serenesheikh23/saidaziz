"use client";

import Image from "next/image";
import { useState, useEffect } from "react";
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

  // Determine effective columns based on viewport
  const [effectiveColumns, setEffectiveColumns] = useState(columns as 1 | 2 | 3);
  useEffect(() => {
    const updateColumns = () => {
      const w = typeof window !== "undefined" ? window.innerWidth : 0;
      if (w < 640) setEffectiveColumns(1);
      else if (w < 1024) setEffectiveColumns(2);
      else setEffectiveColumns(columns);
    };
    updateColumns();
    const handleResize = () => requestAnimationFrame(updateColumns);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [columns]);

  return (
    <>
      <div
        className={effectiveColumns === 1 ? "columns-1" : effectiveColumns === 2 ? "columns-2" : "columns-3"}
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
              delay: (index % effectiveColumns) * 0.1,
            }}
            className="group mb-4 break-inside-avoid overflow-hidden rounded-none border border-[var(--hairline)] bg-[var(--surface-1)] photo-frame"
          >
            <button
              type="button"
              onClick={() => setOpenIndex(index)}
              aria-label={`Open ${photo.title} full screen`}
              className="relative block w-full overflow-hidden"
            >
              <Image
                src={`/photos/${photo.image}`}
                alt={photo.alt ?? photo.title}
                width={photo.width}
                loading="lazy"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                blurDataURL={photo.blurDataUrl ?? undefined}
                placeholder={photo.blurDataUrl ? "blur" : "empty"}
              />
              {photo.moment ? (
                <figcaption className="flex flex-col sm:flex-row gap-4 px-4 py-3.5 items-baseline">
                  <p className="font-display italic text-xs text-opacity-60 line-clamp-1">
                    {photo.moment}
                  </p>
                </figcaption>
              ) : null}
              <span className="shrink-0 text-[10px] tracking-[0.25em] text-[#6E6E73]">
                {String(index + 1).padStart(2, "0")}
              </span>
            </button>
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
