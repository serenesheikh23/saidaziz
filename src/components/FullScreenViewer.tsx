"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import Watermark from "./Watermark";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type TouchEvent,
} from "react";

export interface ViewerImage {
  id: string;
  src: string;
  alt: string;
  title: string;
  feeling?: string;
  moment?: string;
  href?: string;
}

function ArrowIcon({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className="h-6 w-6"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d={direction === "left" ? "M15 4l-8 8 8 8" : "M9 4l8 8-8 8"}
      />
    </svg>
  );
}

export default function FullScreenViewer({
  images,
  initialIndex,
  onClose,
}: {
  images: ViewerImage[];
  initialIndex: number;
  onClose: () => void;
}) {
  const [index, setIndex] = useState(() =>
    Math.min(Math.max(initialIndex, 0), Math.max(images.length - 1, 0))
  );
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const thumbRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const goPrevious = useCallback(() => {
    setIndex((current) =>
      images.length === 0 ? 0 : (current - 1 + images.length) % images.length
    );
  }, [images.length]);

  const goNext = useCallback(() => {
    setIndex((current) =>
      images.length === 0 ? 0 : (current + 1) % images.length
    );
  }, [images.length]);

  useEffect(() => {
    const previouslyFocused = document.activeElement;
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    document.body.dataset.photoViewer = "open";
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      delete document.body.dataset.photoViewer;
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
    };
  }, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
        return;
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goPrevious();
        return;
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        goNext();
        return;
      }

      if (event.key !== "Tab") return;

      const dialog = dialogRef.current;
      if (!dialog) return;

      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((element) => element.getClientRects().length > 0);

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) {
        event.preventDefault();
        return;
      }

      const active = document.activeElement;

      if (event.shiftKey) {
        if (active === first || !dialog.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !dialog.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [goNext, goPrevious, onClose]);

  useEffect(() => {
    const activeThumb = thumbRefs.current[index];
    if (!activeThumb) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    activeThumb.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      inline: "center",
      block: "nearest",
    });
  }, [index]);

  function handleTouchStart(event: TouchEvent<HTMLDivElement>) {
    const touch = event.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  }

  function handleTouchEnd(event: TouchEvent<HTMLDivElement>) {
    const start = touchStartRef.current;
    const touch = event.changedTouches[0];
    touchStartRef.current = null;
    if (!start || !touch) return;

    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;

    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) goNext();
      else goPrevious();
    }
  }

  const image = images[index];
  if (!image) return null;

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="Photo viewer"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="fixed inset-0 z-[100] flex flex-col bg-[#1C1C1E]/98 backdrop-blur-sm"
    >
      <div className="relative z-10 flex items-center justify-between px-5 py-4 sm:px-8">
        <p
          aria-live="polite"
          aria-atomic="true"
          className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#9A9A9F]"
        >
          {String(index + 1).padStart(2, "0")} /{" "}
          {String(images.length).padStart(2, "0")}
        </p>
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Close photo viewer"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-black/20 text-[#EDEDED] transition-colors hover:border-white/25 hover:bg-black/40"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="h-5 w-5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6 6l12 12M18 6L6 18"
            />
          </svg>
        </button>
      </div>

      <div className="relative min-h-0 flex-1">
        <AnimatePresence initial={false}>
          <motion.div
            key={image.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="absolute inset-0"
          >
            <Image
              src={image.src}
              alt={image.alt}
              fill
              sizes="100vw"
              loading="eager"
              className="object-contain p-3 sm:px-20 sm:py-6"
            />
            <Watermark />
          </motion.div>
        </AnimatePresence>

        <button
          type="button"
          onClick={goPrevious}
          aria-label="Previous photo"
          disabled={images.length < 2}
          className="absolute left-4 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-black/30 text-[#EDEDED] backdrop-blur-sm transition-colors hover:border-white/25 hover:bg-black/50 disabled:pointer-events-none disabled:opacity-30 md:flex"
        >
          <ArrowIcon direction="left" />
        </button>
        <button
          type="button"
          onClick={goNext}
          aria-label="Next photo"
          disabled={images.length < 2}
          className="absolute right-4 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-black/30 text-[#EDEDED] backdrop-blur-sm transition-colors hover:border-white/25 hover:bg-black/50 disabled:pointer-events-none disabled:opacity-30 md:flex"
        >
          <ArrowIcon direction="right" />
        </button>
      </div>

      <div
        role="tablist"
        aria-label="Photo thumbnails"
        className="viewer-filmstrip relative z-10 flex gap-2 overflow-x-auto px-5 py-3 sm:px-8"
      >
        {images.map((thumb, thumbIndex) => {
          const active = thumbIndex === index;
          const eager = Math.abs(thumbIndex - index) <= 1;

          return (
            <button
              key={thumb.id}
              ref={(element) => {
                thumbRefs.current[thumbIndex] = element;
              }}
              type="button"
              role="tab"
              aria-selected={active}
              aria-label={`Photo ${thumbIndex + 1}`}
              onClick={() => setIndex(thumbIndex)}
              className={`relative h-16 w-16 shrink-0 overflow-hidden border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                active
                  ? "border-[var(--accent)]"
                  : "border-[var(--hairline)]"
              }`}
            >
              <Image
                src={thumb.src}
                alt=""
                fill
                sizes="64px"
                loading={eager ? "eager" : "lazy"}
                className="object-cover"
              />
              {active ? (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-0.5 bg-[var(--accent)]"
                />
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="relative z-10 flex items-end justify-between gap-6 px-5 py-5 sm:px-8">
        <div className="flex flex-col gap-2">
          <h2 className="min-w-0 truncate font-display text-xl tracking-tight text-[#EDEDED] sm:text-2xl">
            {image.title}
          </h2>
          {image.feeling && (
            <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-[#9A9A9F]">
              {image.feeling}
            </p>
          )}
          {image.moment && (
            <p className="font-display italic text-sm text-opacity-60 line-clamp-1">
              {image.moment}
            </p>
          )}
        </div>
        {image.href ? (
          <Link
            href={image.href}
            className="group inline-flex shrink-0 items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-[#EDEDED] transition-colors hover:text-[#E53935]"
          >
            View details
            <span
              aria-hidden="true"
              className="transition-transform duration-300 group-hover:translate-x-1"
            >
              &rarr;
            </span>
          </Link>
        ) : null}
      </div>
    </div>
  );
}
