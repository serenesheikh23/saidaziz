import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PhotoGrid from "@/components/PhotoGrid";
import {
  getCollection,
  getPhoto,
  getPhotosByCollection,
  readCollections,
} from "@/lib/content";

type CollectionPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: CollectionPageProps): Promise<Metadata> {
  const { slug } = await params;
  const collection = getCollection(slug);

  if (!collection) return { title: "Collection not found" };

  const coverPhoto = getPhoto(collection.coverPhoto);

  return {
    title: collection.title,
    description: collection.description,
    openGraph: {
      images: [
        coverPhoto
          ? `/photos/${coverPhoto.image}`
          : "/photos/placeholder-01.jpg",
      ],
    },
  };
}

export default async function CollectionPage({ params }: CollectionPageProps) {
  const { slug } = await params;
  const collection = getCollection(slug);

  if (!collection) notFound();

  const photos = getPhotosByCollection(slug);
  const collections = readCollections()
    .slice()
    .sort((a, b) => a.order - b.order);
  const index = collections.findIndex((item) => item.slug === slug);

  return (
    <div className="mx-auto w-full max-w-6xl px-5 pb-24 pt-32 sm:px-8 sm:pt-40">
      <Link
        href="/portfolio"
        className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#9A9A9F] transition-colors hover:text-[#EDEDED]"
      >
        <span aria-hidden="true">&larr;</span>
        All work
      </Link>

      <header className="mt-10 flex flex-col gap-8 border-b border-white/5 pb-10 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <p className="text-[10px] font-medium uppercase tracking-[0.38em] text-[#E53935]">
            Collection {String(index + 1).padStart(2, "0")}
          </p>
          <h1 className="mt-4 font-display text-5xl leading-[1.05] tracking-tight text-[#EDEDED] sm:text-6xl">
            {collection.title}
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-[#9A9A9F]">
            {collection.description}
          </p>
        </div>
        <p className="shrink-0 text-[10px] uppercase tracking-[0.28em] text-[#6E6E73]">
          {photos.length} {photos.length === 1 ? "photograph" : "photographs"}
        </p>
      </header>

      <div className="mt-10">
        <PhotoGrid photos={photos} columns={2} />
      </div>

      <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-white/5 pt-8">
        <Link
          href="/portfolio"
          className="text-sm text-[#9A9A9F] transition-colors hover:text-[#EDEDED]"
        >
          View the full portfolio
        </Link>
        <p className="text-[10px] uppercase tracking-[0.28em] text-[#6E6E73]">
          {collection.title}
        </p>
      </div>
    </div>
  );
}
