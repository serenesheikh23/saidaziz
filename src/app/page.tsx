import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import * as motion from "framer-motion/client";
import Hero from "@/components/Hero";
import { readCollections, readPhotos, readSite } from "@/lib/content";

export function generateMetadata(): Metadata {
  const site = readSite();
  const photos = readPhotos()
    .slice()
    .sort((a, b) => a.order - b.order);
  const heroPhoto =
    photos.find((photo) => photo.slug === site.heroPhoto) ?? photos[0];

  return {
    openGraph: {
      images: [
        heroPhoto
          ? `/photos/${heroPhoto.image}`
          : "/photos/placeholder-01.jpg",
      ],
    },
  };
}

export default function HomePage() {
  const site = readSite();
  const photos = readPhotos()
    .slice()
    .sort((a, b) => a.order - b.order);
  const collections = readCollections()
    .slice()
    .sort((a, b) => a.order - b.order);
  const photosBySlug = new Map(photos.map((photo) => [photo.slug, photo]));
  const heroPhoto = photosBySlug.get(site.heroPhoto) ?? photos[0];
  const featuredPhoto = photos[0];
  const featured = collections.slice(0, 3).map((collection, index) => ({
    collection,
    cover: photosBySlug.get(collection.coverPhoto),
    count: photos.filter((photo) => photo.collection === collection.slug).length,
    index,
  }));
  const [primary, secondary, tertiary] = featured;

  return (
    <>
      {heroPhoto ? (
        <Hero
          src={`/photos/${heroPhoto.image}`}
          alt={heroPhoto.alt || heroPhoto.title}
          title={site.siteTitle}
          tagline={site.tagline}
        />
      ) : (
        <section className="flex min-h-[calc(100svh-4rem)] items-end bg-[#1C1C1E]">
          <div className="mx-auto w-full max-w-6xl px-5 pb-20 sm:px-8">
            <p className="text-[10px] uppercase tracking-[0.42em] text-[#E53935]">
              Fine art photography
            </p>
            <h1 className="mt-4 font-display text-5xl tracking-tight sm:text-7xl">
              {site.siteTitle}
            </h1>
            <p className="mt-5 max-w-xl text-lg text-[#EDEDED]/70">
              {site.tagline}
            </p>
          </div>
        </section>
      )}

      <section
        id="collections"
        className="mx-auto w-full max-w-6xl scroll-mt-24 px-5 py-20 sm:px-8 sm:py-28"
      >
        <div className="flex flex-col gap-5 border-t border-white/10 pt-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.35em] text-[#E53935]">
              Selected work
            </p>
            <h2 className="mt-3 font-display text-5xl tracking-[-0.03em] text-[#EDEDED] sm:text-6xl md:text-7xl">
              Collections
            </h2>
          </div>
          <Link
            href="/portfolio"
            className="group inline-flex items-center gap-2 pb-1 text-sm text-[#9A9A9F] transition-colors hover:text-[#EDEDED]"
          >
            View portfolio
            <span
              aria-hidden="true"
              className="transition-transform duration-300 group-hover:translate-x-1"
            >
              &rarr;
            </span>
          </Link>
        </div>

        {featured.length === 0 ? (
          <p className="mt-10 text-sm text-[#9A9A9F]">
            Collections are coming soon.
          </p>
        ) : (
          <div className="mt-14 space-y-24 sm:mt-20 sm:space-y-32">
            {primary ? (
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.8, ease: "easeOut" }}
              >
              <Link
                href={`/collection/${primary.collection.slug}`}
                className="group relative block aspect-[4/3] w-full sm:aspect-video"
              >
                <div className="absolute inset-0 overflow-hidden rounded-2xl border border-white/10 bg-[#242426]">
                  {primary.cover ? (
                    <Image
                      src={`/photos/${primary.cover.image}`}
                      alt={primary.cover.alt || primary.collection.title}
                      fill
                      sizes="100vw"
                      className="object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="h-full w-full bg-gradient-to-br from-[#2A2A2D] to-[#1C1C1E]" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-r from-[#1C1C1E]/95 via-[#1C1C1E]/45 to-transparent" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1C1C1E]/80 via-transparent to-transparent" />
                </div>

                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-10 right-0 z-20 font-display text-[9rem] leading-none tracking-[-0.08em] text-white/[0.09] transition-transform duration-700 group-hover:-translate-y-2 sm:-top-14 sm:text-[13rem] md:-top-16 md:text-[17rem]"
                >
                  {String(primary.index + 1).padStart(2, "0")}
                </span>

                <div className="absolute inset-y-0 left-0 z-10 flex w-full max-w-2xl flex-col justify-end p-6 sm:p-10 md:p-14">
                  <p className="text-[10px] uppercase tracking-[0.35em] text-[#E53935]">
                    Featured collection
                  </p>
                  <h3 className="mt-4 font-display text-4xl leading-[0.95] tracking-[-0.03em] text-[#EDEDED] sm:text-6xl md:text-7xl">
                    {primary.collection.title}
                  </h3>
                  <p className="mt-4 max-w-sm text-sm leading-6 text-[#EDEDED]/60 sm:text-base">
                    {primary.collection.description}
                  </p>
                  <div className="mt-6 flex items-center gap-5 text-[10px] uppercase tracking-[0.3em] text-[#EDEDED]/50">
                    <span>{primary.count} photographs</span>
                    <span className="h-px w-10 bg-[#E53935]" />
                    <span className="transition-colors group-hover:text-[#EDEDED]">
                      View collection
                    </span>
                  </div>
                </div>
              </Link>
              </motion.div>
            ) : null}

            {secondary || tertiary ? (
              <div className="grid gap-20 md:grid-cols-2 md:gap-8">
                {secondary ? (
                  <div className="md:mt-24">
                    <motion.div
                      initial={{ opacity: 0, y: 40 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-100px" }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                    >
                    <Link
                      href={`/collection/${secondary.collection.slug}`}
                      className="group relative block aspect-square"
                    >
                      <div className="absolute inset-0 overflow-hidden rounded-2xl border border-white/10 bg-[#242426]">
                        {secondary.cover ? (
                          <Image
                            src={`/photos/${secondary.cover.thumbnail ?? secondary.cover.image}`}
                            alt={
                              secondary.cover.alt || secondary.collection.title
                            }
                            fill
                            sizes="(min-width: 768px) 50vw, 100vw"
                            className="object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.04]"
                          />
                        ) : (
                          <div className="h-full w-full bg-gradient-to-br from-[#2A2A2D] to-[#1C1C1E]" />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#1C1C1E] via-[#1C1C1E]/20 to-transparent" />
                      </div>

                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-8 right-0 z-20 font-display text-[8rem] leading-none tracking-[-0.08em] text-white/[0.09] transition-transform duration-700 group-hover:-translate-y-2 sm:text-[11rem] md:text-[13rem]"
                      >
                        {String(secondary.index + 1).padStart(2, "0")}
                      </span>

                      <div className="absolute inset-x-0 bottom-0 z-10 p-6 sm:p-8">
                        <h3 className="font-display text-4xl leading-[0.95] tracking-[-0.03em] text-[#EDEDED] sm:text-5xl">
                          {secondary.collection.title}
                        </h3>
                        <div className="mt-4 flex items-center justify-between text-[10px] uppercase tracking-[0.3em] text-[#EDEDED]/50">
                          <span>{secondary.count} photographs</span>
                          <span
                            aria-hidden="true"
                            className="transition-transform duration-300 group-hover:translate-x-1"
                          >
                            &rarr;
                          </span>
                        </div>
                      </div>
                    </Link>
                    </motion.div>
                  </div>
                ) : null}

                {tertiary ? (
                  <div className="md:mb-24 md:self-end">
                    <motion.div
                      initial={{ opacity: 0, y: 40 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-100px" }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                    >
                    <Link
                      href={`/collection/${tertiary.collection.slug}`}
                      className="group relative block aspect-[4/5]"
                    >
                      <div className="absolute inset-0 overflow-hidden rounded-2xl border border-white/10 bg-[#242426]">
                        {tertiary.cover ? (
                          <Image
                            src={`/photos/${tertiary.cover.thumbnail ?? tertiary.cover.image}`}
                            alt={
                              tertiary.cover.alt || tertiary.collection.title
                            }
                            fill
                            sizes="(min-width: 768px) 50vw, 100vw"
                            className="object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.04]"
                          />
                        ) : (
                          <div className="h-full w-full bg-gradient-to-br from-[#2A2A2D] to-[#1C1C1E]" />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#1C1C1E] via-[#1C1C1E]/20 to-transparent" />
                      </div>

                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-8 right-0 z-20 font-display text-[8rem] leading-none tracking-[-0.08em] text-white/[0.09] transition-transform duration-700 group-hover:-translate-y-2 sm:text-[11rem] md:text-[13rem]"
                      >
                        {String(tertiary.index + 1).padStart(2, "0")}
                      </span>

                      <div className="absolute inset-x-0 bottom-0 z-10 p-6 sm:p-8">
                        <h3 className="font-display text-4xl leading-[0.95] tracking-[-0.03em] text-[#EDEDED] sm:text-5xl">
                          {tertiary.collection.title}
                        </h3>
                        <div className="mt-4 flex items-center justify-between text-[10px] uppercase tracking-[0.3em] text-[#EDEDED]/50">
                          <span>{tertiary.count} photographs</span>
                          <span
                            aria-hidden="true"
                            className="transition-transform duration-300 group-hover:translate-x-1"
                          >
                            &rarr;
                          </span>
                        </div>
                      </div>
                    </Link>
                    </motion.div>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        )}
      </section>

      {featuredPhoto ? (
        <section className="relative isolate flex min-h-[80vh] w-full items-center justify-center overflow-hidden border-y border-white/10 bg-black">
          <Image
            src={`/photos/${featuredPhoto.image}`}
            alt={featuredPhoto.alt || featuredPhoto.title}
            fill
            sizes="100vw"
            quality={85}
            className="object-cover"
          />
          <div className="absolute inset-0 bg-black/60" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30" />

          <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center px-5 py-24 text-center sm:px-8 sm:py-32">
            <p className="text-[10px] font-medium uppercase tracking-[0.35em] text-[#E53935]">
              Featured work
            </p>
            <h2 className="mt-5 font-display text-5xl leading-[0.92] tracking-[-0.04em] text-white sm:text-7xl md:text-8xl">
              {featuredPhoto.title}
            </h2>
            <p className="mt-6 max-w-xl text-sm leading-7 text-white/65 sm:text-base">
              {featuredPhoto.description ||
                "A selected print from the collection, available in limited sizes."}
            </p>
            <Link
              href={`/photo/${featuredPhoto.slug}`}
              className="group mt-10 inline-flex h-12 items-center justify-center gap-3 border border-white/30 px-7 text-[10px] font-medium uppercase tracking-[0.3em] text-white transition-colors hover:border-[#E53935] hover:bg-[#E53935]"
            >
              View this print
              <span
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:translate-x-1"
              >
                &rarr;
              </span>
            </Link>
          </div>
        </section>
      ) : null}

      <section className="border-t border-white/5 bg-[#18181A]">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 py-16 sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:py-20">
          <p className="max-w-2xl font-display text-2xl leading-snug text-[#EDEDED] sm:text-3xl">
            &ldquo;{site.tagline}&rdquo;
          </p>
          <Link
            href="/about"
            className="inline-flex h-11 shrink-0 items-center justify-center rounded-full border border-[#E53935]/60 px-6 text-xs font-medium uppercase tracking-[0.2em] text-[#EDEDED] transition-colors hover:bg-[#E53935] hover:text-white"
          >
            About the artist
          </Link>
        </div>
      </section>
    </>
  );
}
