"use client";

import Image from "next/image";
import Link from "next/link";
import {
  HERO_IMAGE_ALT,
  HERO_IMAGES,
  QUOTE_RESPONSE_TEXT,
} from "@/lib/site-config";
import { useEffect, useState } from "react";

function useReduceMotion(): boolean {
  const hasWindow = typeof window !== "undefined";
  const initial = hasWindow
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;
  const [reduced, setReduced] = useState(initial);
  useEffect(() => {
    if (!hasWindow) return;
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handler = () => setReduced(mql.matches);
    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  }, [hasWindow]);
  return reduced;
}

function useIsSaveData(): boolean {
  const hasWindow = typeof window !== "undefined";
  const initial = hasWindow
    ? window.matchMedia("(prefers-reduced-data: reduce)").matches
    : false;
  const [saveData, setSaveData] = useState(initial);
  useEffect(() => {
    if (!hasWindow) return;
    const mql = window.matchMedia("(prefers-reduced-data: reduce)");
    const handler = () => setSaveData(mql.matches);
    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  }, [hasWindow]);
  return saveData;
}

export default function Hero() {
  const reducedMotion = useReduceMotion();
  const isSaveData = useIsSaveData();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isInteracted, setIsInteracted] = useState(false);

  const effectiveCount = isSaveData || reducedMotion ? 1 : HERO_IMAGES.length;
  const showScroll = effectiveCount > 1 && !reducedMotion && !isSaveData;

  useEffect(() => {
    if (effectiveCount <= 1) return;
    const timeout = setTimeout(() => {
      setCurrentIndex((i) => (i + 1) % effectiveCount);
    }, 7000);
    return () => clearTimeout(timeout);
  }, [effectiveCount]);

  useEffect(() => {
    const handleInteraction = () => {
      setIsInteracted(true);
    };
    const elements = document.querySelectorAll(
      "a, button, [role=\"button\"]"
    );
    for (const el of elements) {
      el.addEventListener("mouseover", handleInteraction);
      el.addEventListener("focus", handleInteraction);
    }
    return () => {
      for (const el of elements) {
        el.removeEventListener("mouseover", handleInteraction);
        el.removeEventListener("focus", handleInteraction);
      }
    };
  }, [isInteracted]);

  const images = HERO_IMAGES;

  return (
    <section
      id="hero"
      className="hero-full relative isolate flex w-full min-h-[75svh] items-start overflow-hidden bg-[#1C1C1E] pt-28 pb-14 sm:min-h-[100svh] sm:items-end sm:pt-32 sm:pb-24"
    >
      <div
        className="absolute inset-0 -z-10 overflow-hidden reduced-motion"
      >
        <div className="hero-zoom absolute inset-0">
          {images.map((src, i) => {
            const show = i === currentIndex;
            const lazy = i !== 0 && i !== currentIndex;
            const placeholder = lazy ? "blur" : undefined;

            return show ? (
              <Image
                key={src}
                src={src}
                alt={HERO_IMAGE_ALT}
                fill
                loading={lazy ? "lazy" : "eager"}
                sizes="100vw"
                className="object-cover transition-opacity duration-1600 ease-out"
                blurDataURL={undefined}
                placeholder={placeholder}
                style={{
                  opacity: i === 0 && currentIndex === 0 ? 1 : show ? 1 : 0,
                  transitionDuration: "1.6s",
                  transitionTimingFunction: "ease-out",
                }}
              />
            ) : null;
          })}

          {showScroll && (
            <div
              className="absolute bottom-6 left-6 flex items-start gap-2 pointer-events-none"
              style={{
                transition:
                  reducedMotion || isSaveData ? "none" : "opacity 200ms",
              }}
            >
              <span
                className="label-caps text-xs text-[var(--text-faint)]"
                aria-hidden="true"
              >
                Scroll
              </span>
              <div
                className="w-px h-6 bg-[var(--hairline)]"
                style={{
                  transform: reducedMotion || isSaveData ? "none" : "translateY(0)",
                  transition: "transform 2000ms ease-in-out",
                }}
              />
            </div>
          )}
        </div>

        <div
          className="absolute inset-0 bg-gradient-to-t from-[#1C1C1E] via-[#1C1C1E]/55 to-[#1C1C1E]/10"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#1C1C1E]/85 via-[#1C1C1E]/25 to-transparent" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 text-center sm:px-8 sm:text-left">
        <div className="max-w-3xl">
          <div className="hero-enter">
            <h1 className="font-display text-5xl leading-[0.95] tracking-[-0.035em] text-[#EDEDED] sm:text-6xl md:text-7xl lg:text-8xl">
              Photographs that remember how it{" "}
              <span className="italic-accent">felt</span>.
            </h1>
          </div>
          <p className="hero-enter hero-enter-2 mx-auto mt-6 max-w-[36rem] text-base leading-7 text-[#EDEDED]/70 sm:mx-0 sm:text-lg sm:leading-8">
            Said Aziz is an NYIP-certified professional photographer capturing
            events, portraits, and stories across Metro Vancouver, with the
            craft to make them beautiful and the care to make them true.
          </p>
          <div className="hero-enter hero-enter-3 mt-9 flex flex-col items-center gap-3 sm:items-start">
            <Link
              href="/custom-order"
              className="inline-flex h-12 items-center justify-center rounded-full bg-[#EDEDED] px-8 text-xs font-medium uppercase tracking-[0.2em] text-[#1C1C1E] transition-colors duration-300 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E53935] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1C1C1E]"
            >
              Request a Custom Quote
            </Link>
            <p className="text-xs leading-5 text-[#EDEDED]/60">
              {QUOTE_RESPONSE_TEXT}
            </p>
          </div>
          <p className="hero-enter hero-enter-4 mt-8 text-[10px] uppercase tracking-[0.28em] text-[#EDEDED]/50">
            NYIP Certified Professional Photographer · PMP · Surrey, BC
          </p>
        </div>
      </div>
    </section>
  );
}