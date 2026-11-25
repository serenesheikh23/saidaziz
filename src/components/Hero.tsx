import Image from "next/image";

export default function Hero({
  src,
  alt,
  title,
  tagline,
}: {
  src: string;
  alt: string;
  title: string;
  tagline: string;
}) {
  return (
    <section className="relative isolate flex min-h-[65svh] w-full items-center overflow-hidden bg-[#1C1C1E] sm:min-h-[85svh]">
      <div className="absolute inset-0 -z-10 animate-[fadeIn_1.2s_ease-out]">
        <Image
          src={src}
          alt={alt}
          fill
          preload
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#1C1C1E]/10 via-[#1C1C1E]/30 to-[#1C1C1E]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#1C1C1E]/75 via-[#1C1C1E]/15 to-transparent" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 pb-12 pt-24 sm:px-8 sm:pb-24 sm:pt-32">
        <p className="opacity-0 animate-[fadeIn_0.8s_ease-out_0.3s_forwards] text-[10px] font-medium uppercase tracking-[0.42em] text-[#E53935]">
          Fine art photography
        </p>

        <h1 className="mt-5 max-w-5xl animate-[fadeIn_1s_ease-out_0.5s_forwards] font-display text-7xl leading-[0.88] tracking-[-0.04em] text-[#EDEDED] opacity-0 sm:text-8xl md:text-9xl">
          {title}
        </h1>

        <p className="mt-7 max-w-md animate-[fadeIn_1s_ease-out_0.8s_forwards] border-l border-[#E53935]/70 pl-4 text-sm leading-6 text-[#EDEDED]/65 opacity-0 sm:text-base">
          {tagline}
        </p>
      </div>

      <a
        href="#collections"
        aria-label="Scroll to collections"
        className="absolute bottom-8 right-5 z-10 flex flex-col items-center gap-2 text-[9px] uppercase tracking-[0.35em] text-[#EDEDED]/45 transition-colors hover:text-[#EDEDED] sm:right-8"
      >
        <span>Scroll</span>
        <span aria-hidden="true" className="animate-bounce">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.25"
            className="h-4 w-4"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 4v16m0 0l-6-6m6 6l6-6"
            />
          </svg>
        </span>
      </a>
    </section>
  );
}
