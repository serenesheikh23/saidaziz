import type { Metadata } from "next";
import PhotoGrid from "@/components/PhotoGrid";
import { readPhotos } from "@/lib/content";

export function generateMetadata(): Metadata {
  const photos = readPhotos()
    .slice()
    .sort((a, b) => a.order - b.order);
  const firstPhoto = photos[0];

  return {
    title: "Portfolio",
    description:
      "Selected fine art photographs. Light, land and the quiet moments in between.",
    openGraph: {
      images: [
        firstPhoto
          ? `/photos/${firstPhoto.image}`
          : "/photos/placeholder-01.jpg",
      ],
    },
  };
}

export default function PortfolioPage() {
  const photos = readPhotos()
    .slice()
    .sort((a, b) => a.order - b.order);

  return (
    <div className="mx-auto w-full max-w-6xl px-5 pb-24 pt-32 sm:px-8 sm:pt-40">
      <header className="max-w-2xl">
        <p className="text-[10px] font-medium uppercase tracking-[0.38em] text-[#E53935]">
          Portfolio
        </p>
        <h1 className="mt-4 font-display text-5xl leading-[1.05] tracking-tight text-[#EDEDED] sm:text-6xl">
          Selected photographs
        </h1>
        <p className="mt-5 max-w-xl text-base leading-7 text-[#9A9A9F]">
          A growing archive of land, sea and light. Each frame is an invitation
          to pause and look again.
        </p>
      </header>

      <div className="mt-12 flex items-center justify-between border-t border-white/5 pt-5 text-[10px] uppercase tracking-[0.28em] text-[#6E6E73]">
        <span>
          {photos.length} {photos.length === 1 ? "work" : "works"}
        </span>
        <span>Light &amp; form</span>
      </div>

      <div className="mt-8">
        <PhotoGrid photos={photos} />
      </div>
    </div>
  );
}
