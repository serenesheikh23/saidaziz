"use client";

import Image from "next/image";
import { useRef, useEffect, useState } from "react";
import { FEATURED_PHOTO_IDS } from "@/lib/site-config";
import photos from "../../content/photos.json";

function usePhotoMap(slugs: string[]) {
  const photoMap = {} as Record<string, { src: string; alt: string; width: number; height: number }>;

  for (const p of photos) {
    photoMap[p.slug] = {
      src: `/photos/${p.image}`,
      alt: p.alt ?? "Photograph by Said Aziz",
      width: p.width,
      height: p.height,
    };
  }

  const result: Array<{ src: string; alt: string; width: number; height: number }> = [];

  for (const slug of slugs) {
    const p = photoMap[slug];
    if (p) result.push(p);
  }
  return result;
}

interface ReelPhoto {
  src: string;
  alt: string;
  width: number;
  height: number;
}

interface ReelProps {
  photos: ReelPhoto[];
}

function Reel({ photos }: ReelProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hasInteracted, setHasInteracted] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const handleScroll = () => {
      requestAnimationFrame(() => {
        container.scrollLeft = container.scrollLeft;
      });
    };
    container.addEventListener("scroll", handleScroll);
    return () => container.removeEventListener("scroll", handleScroll);
  }, [containerRef]);

  useEffect(() => {
    const handleInteraction = () => {
      setHasInteracted(true);
    };
    const buttons = document.querySelectorAll(".reel-prev, .reel-next");
    for (const btn of buttons) {
      btn.addEventListener("mouseover", handleInteraction);
      btn.addEventListener("focus", handleInteraction);
    }
    return () => {
      for (const btn of buttons) {
        btn.removeEventListener("mouseover", handleInteraction);
        btn.removeEventListener("focus", handleInteraction);
      }
    };
  }, [hasInteracted]);

  return (
    <div
      ref={containerRef}
      className="reel region overflow-x-auto snap-x snap-mandatory scrollbar-hidden scroll-thin scrollbehavior-auto space-x-2 pt-2 pb-2"
      aria-label="Selected work"
    >
      <div className="flex scroll-momentum" style={{ transitionTimingFunction: "cubic-bezier(0.4, 0, 0.2, 1)" }}>
        {photos.map((photo, i) => (
          <div
            key={i}
            className={`w-full min-w-[calc(78vw_-_12px)] max-w-[calc(78vw_-_12px)] rounded-none border border-[var(--hairline)] bg-[var(--surface-1)] overflow-hidden shrink-0 flex items-center justify-center peer`}
          >
            <Image
              src={photo.src}
              alt={photo.alt}
              width={photo.width}
              loading="lazy"
              sizes="(max-width: 768px) calc(78vw - 12px), (max-width: 1024px) calc(33vw - 8px), 25vw"
              className="object-cover transition-transform duration-700 ease-out hover:scale-[1.03] group-hover:scale-[1.03]"
              blurDataURL={undefined}
              placeholder="empty"
            />
            <span
              className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 label-caps text-xs font-medium uppercase tracking-[0.2em] text-[var(--accent)]"
            >
              Swipe
            </span>
          </div>
        ))}

        {photos.length > 1 && (
          <>
            <button
              className="reel-prev absolute left-2 top-1/2 -translate-y-1/2 z-10 bg-transparent p-2 rounded-full hover:bg-[var(--surface-2)] focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)] transition-colors"
              aria-label="Previous photo"
              onClick={() => {
                const container = containerRef.current;
                if (container) {
                  container.scrollLeft = Math.max(0, container.scrollLeft - 150);
                  setHasInteracted(true);
                }
              }}
            >
              <span aria-hidden="true" className="label-caps text-xs">
                {"\u2039"}
              </span>
            </button>
            <button
              className="reel-next absolute right-2 top-1/2 -translate-y-1/2 z-10 bg-transparent p-2 rounded-full hover:bg-[var(--surface-2)] focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)] transition-colors"
              aria-label="Next photo"
              onClick={() => {
                const container = containerRef.current;
                if (container) {
                  const max = container.scrollWidth - container.clientWidth;
                  container.scrollLeft = Math.min(max, container.scrollLeft + 150);
                  setHasInteracted(true);
                }
              }}
            >
              <span aria-hidden="true" className="label-caps text-xs">
                {"\u203A"}
              </span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default function SelectedReel() {
  const photoConfigs = usePhotoMap(FEATURED_PHOTO_IDS);


  if (photoConfigs.length === 0) {
    return null;
  }

  return <Reel photos={photoConfigs} />;
}
