import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import PhotoPurchase from "@/components/PhotoPurchase";
import Watermark from "@/components/Watermark";
import { getCollection, getPhoto } from "@/lib/content";

type PhotoPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: PhotoPageProps): Promise<Metadata> {
  const { slug } = await params;
  const photo = getPhoto(slug);

  if (!photo) return { title: "Photograph not found" };

  return {
    title: photo.title,
    description: photo.description || photo.alt,
    openGraph: {
      images: [`/photos/${photo.image}`],
    },
  };
}

export default async function PhotoPage({ params }: PhotoPageProps) {
  const { slug } = await params;
  const photo = getPhoto(slug);

  if (!photo) notFound();

  const collection = getCollection(photo.collection);
  const collectionTitle = collection?.title ?? "Collection";

  return (
    <article className="mx-auto w-full max-w-6xl px-5 pb-24 pt-28 sm:px-8 sm:pt-36">
      <Link
        href={`/collection/${photo.collection}`}
        className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#9A9A9F] transition-colors hover:text-[#EDEDED]"
      >
        <span aria-hidden="true">&larr;</span>
        {collectionTitle}
      </Link>

      <figure className="mt-8">
        <div className="relative overflow-hidden rounded-xl border border-white/5 bg-[#242426]">
          <Image
            src={`/photos/${photo.image}`}
            alt={photo.alt ?? photo.title}
            width={photo.width}
            height={photo.height}
            preload
            sizes="(min-width:1024px) 80vw, 100vw"
            className="h-auto w-full"
          />
          <Watermark />
        </div>
        <figcaption className="mt-3 text-xs leading-5 text-[#6E6E73]">
          {photo.alt}
        </figcaption>
      </figure>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.34em] text-[#E53935]">
            {collectionTitle}
          </p>
          <h1 className="mt-3 font-display text-4xl leading-[1.08] tracking-tight text-[#EDEDED] sm:text-5xl">
            {photo.title}
          </h1>
          {photo.description ? (
            <p className="mt-4 max-w-2xl text-base leading-7 text-[#9A9A9F]">
              {photo.description}
            </p>
          ) : null}

          <dl className="mt-8 grid max-w-md grid-cols-2 gap-6 border-t border-white/5 pt-6">
            <div>
              <dt className="text-[10px] uppercase tracking-[0.28em] text-[#6E6E73]">
                Collection
              </dt>
              <dd className="mt-2 text-sm">
                <Link
                  href={`/collection/${photo.collection}`}
                  className="text-[#EDEDED] underline decoration-[#E53935] decoration-2 underline-offset-4 transition-colors hover:text-[#E53935]"
                >
                  {collectionTitle}
                </Link>
              </dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-[0.28em] text-[#6E6E73]">
                Dimensions
              </dt>
              <dd className="mt-2 text-sm text-[#EDEDED]">
                {photo.width} &times; {photo.height} px
              </dd>
            </div>
          </dl>
        </div>

        <PhotoPurchase
          photoSlug={photo.slug}
          options={photo.options}
          forSale={photo.forSale}
        />
      </div>
    </article>
  );
}
