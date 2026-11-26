import type { Metadata } from "next";
import PhotoGrid from "@/components/PhotoGrid";
import { readPhotos } from "@/lib/content";
import { FEELINGS } from "@/lib/site-config";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Portfolio | AZIZ Photography",
    description:
      "Selected fine art and event photography. Light, land, sea and the quiet moments in between, captured across Metro Vancouver and beyond.",
    openGraph: {
      type: "website",
      locale: "en_CA",
      siteName: "AZIZ Photography",
      title: "Portfolio | AZIZ Photography",
      description:
        "Selected fine art and event photography. Light, land, sea and the quiet moments in between, captured across Metro Vancouver and beyond.",
    },
    twitter: {
      card: "summary",
      title: "Portfolio | AZIZ Photography",
      description:
        "Selected fine art and event photography. Light, land, sea and the quiet moments in between, captured across Metro Vancouver and beyond.",
    },
  };
}

export default async function PortfolioPage(
  { searchParams }: { searchParams: Promise<{ by?: string; feeling?: string }> }
) {
  const params = await searchParams;
  const by = params.by || "category";
  const feeling = params.feeling as string | undefined;

  const photos = readPhotos()
    .slice()
    .sort((a, b) => a.order - b.order);

  const taggedPhotos = photos.filter((p) => p.feeling);
  const taggedCount = taggedPhotos.length;
  const isProduction = process.env.NODE_ENV === "production";

  const showToggle =
    isProduction ? taggedCount >= 6 : process.env.NODE_ENV !== "production";

  let filteredPhotos = photos;

  // When browsing by feeling, filter and show chips
  if (by === "feeling" && feeling) {
    filteredPhotos = photos.filter((p) => p.feeling === feeling);
  }

  // Count photos per feeling for chip rendering
  const feelingCounts = new Map<string, number>();
  FEELINGS.forEach((f) => feelingCounts.set(f.id, 0));
  taggedPhotos.forEach((p) => {
    feelingCounts.set(p.feeling as string, (feelingCounts.get(p.feeling as string) || 0) + 1);
  });

  // Filter out feelings with no photos from the counts map
  const activeFeelings = Array.from(feelingCounts.entries()).filter(
    ([, count]) => count > 0
  );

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
          {filteredPhotos.length} {filteredPhotos.length === 1 ? "work" : "works"}
        </span>
        <span>Light & form</span>
      </div>

      {showToggle && (
        <div className="mt-6 flex gap-2">
          <button
            type="button"
            className="relative inline-flex h-8 items-center justify-center rounded-lg border border-[#3A3A3E] bg-[#2A2A2D] px-3 text-sm font-medium text-[#EDEDED] transition-colors hover:border-[#E53935]"
            onClick={() => window.history.pushState({}, "", "?by=category")}
          >
            Category
          </button>
          <button
            type="button"
            className="relative inline-flex h-8 items-center justify-center rounded-lg border border-[#3A3A3E] bg-[#2A2A2D] px-3 text-sm font-medium text-[#EDEDED] transition-colors hover:border-[#E53935]"
            onClick={() =>
              window.history.pushState(
                {},
                "",
                `?by=feeling${feeling ? `&feeling=${feeling}` : ""}`
              )
            }
          >
            Feeling
          </button>
          {by === "feeling" && (
            <span className="mx-2 text-[10px] uppercase tracking-[0.2em] text-[#6E6E73]">
              All
            </span>
          )}
          {activeFeelings.map(([id, count]) => {
            const isActive = feeling === id;
            return (
              <span
                key={id}
                className={
                  `mx-2 inline-flex items-center rounded-lg border border-white/10 bg-[#1C1C1E] px-2.5 py-0.5 text-[10px] text-[#9A9A9F] transition-colors hover:border-white/25 ${
                    isActive
                      ? "border-[#E53935] bg-[#E53935]/10 text-[#E53935]"
                      : ""
                  }`}
                >
                <a
                  href={`?by=feeling&feeling=${id}`}
                  className="relative inline-flex items-center rounded-lg border border-white/10 bg-[#1C1C1E] px-2.5 py-0.5 text-[10px] text-[#9A9A9F] transition-colors hover:border-white/25"
                >
                  {id}
                </a>
              </span>
              );
          })}
        </div>
      )}

      <div className="mt-8">
        <PhotoGrid photos={filteredPhotos} columns={3} />
      </div>
    </div>
  );
}