import Image from "next/image";
import Link from "next/link";
import {
  HERO_IMAGE,
  HERO_IMAGE_ALT,
  QUOTE_RESPONSE_TEXT,
} from "@/lib/site-config";

export default function Hero() {
  return (
    <section
      id="hero"
      className="relative isolate flex min-h-[100svh] w-full items-end overflow-hidden bg-[#1C1C1E]"
    >
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="hero-zoom absolute inset-0">
          <Image
            src={HERO_IMAGE}
            alt={HERO_IMAGE_ALT}
            fill
            preload
            sizes="100vw"
            className="object-cover"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#1C1C1E] via-[#1C1C1E]/55 to-[#1C1C1E]/10" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#1C1C1E]/85 via-[#1C1C1E]/25 to-transparent" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 pb-16 pt-32 text-center sm:px-8 sm:pb-24 sm:text-left">
        <div className="max-w-3xl">
          <h1 className="hero-enter hero-enter-1 font-display text-5xl leading-[0.95] tracking-[-0.035em] text-[#EDEDED] sm:text-6xl md:text-7xl lg:text-8xl">
            Photographs that remember how it felt.
          </h1>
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
