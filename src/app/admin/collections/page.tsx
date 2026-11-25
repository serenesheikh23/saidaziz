import Image from "next/image";
import Link from "next/link";
import { readCollections, readPhotos } from "@/lib/content";
import { CollectionRowActions } from "./collection-row-actions";

export default function AdminCollectionsPage() {
  const collections = readCollections()
    .slice()
    .sort((a, b) => a.order - b.order);
  const photos = readPhotos();
  const photosBySlug = new Map(photos.map((photo) => [photo.slug, photo]));
  const photoCounts = new Map<string, number>();
  for (const photo of photos) {
    photoCounts.set(photo.collection, (photoCounts.get(photo.collection) ?? 0) + 1);
  }
  const allSlugs = collections.map((collection) => collection.slug);

  return (
    <div className="mx-auto w-full max-w-5xl">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#E53935]">
            Content
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#EDEDED] sm:text-3xl">
            Collections
          </h1>
          <p className="mt-2 text-sm text-[#9A9A9F]">
            {collections.length}{" "}
            {collections.length === 1 ? "collection" : "collections"}
          </p>
        </div>
        <Link
          href="/admin/collections/new"
          className="inline-flex h-10 items-center justify-center rounded-lg bg-[#E53935] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#EF5350]"
        >
          Add Collection
        </Link>
      </header>

      <div className="mt-6 overflow-hidden rounded-xl border border-[#3A3A3E] bg-[#2A2A2D]">
        <div className="hidden grid-cols-[64px_minmax(0,1fr)_110px_70px_170px] gap-4 border-b border-[#3A3A3E] px-4 py-3 text-xs font-medium uppercase tracking-wider text-[#9A9A9F] md:grid">
          <span>Cover</span>
          <span>Collection</span>
          <span>Photos</span>
          <span>Edit</span>
          <span className="text-right">Order / Delete</span>
        </div>

        {collections.length === 0 ? (
          <p className="px-4 py-10 text-center text-sm text-[#9A9A9F]">
            No collections yet. Add your first collection.
          </p>
        ) : (
          <ul className="divide-y divide-[#3A3A3E]">
            {collections.map((collection, index) => {
              const cover = photosBySlug.get(collection.coverPhoto);
              const count = photoCounts.get(collection.slug) ?? 0;

              return (
                <li
                  key={collection.slug}
                  className="grid grid-cols-[56px_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 md:grid-cols-[64px_minmax(0,1fr)_110px_70px_170px] md:gap-4"
                >
                  <div className="relative h-14 w-14 overflow-hidden rounded-lg bg-[#1C1C1E]">
                    {cover ? (
                      <Image
                        src={`/photos/${cover.thumbnail ?? cover.image}`}
                        alt={cover.alt || collection.title}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center text-sm font-semibold text-[#6E6E73]">
                        {collection.title.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#EDEDED]">
                      {collection.title}
                    </p>
                    <p className="truncate text-xs text-[#6E6E73]">
                      {collection.slug}
                    </p>
                    <p className="mt-1 text-xs text-[#9A9A9F] md:hidden">
                      {count} {count === 1 ? "photo" : "photos"}
                    </p>
                  </div>

                  <span className="hidden text-sm text-[#9A9A9F] md:block">
                    {count} {count === 1 ? "photo" : "photos"}
                  </span>

                  <Link
                    href={`/admin/collections/${collection.slug}`}
                    className="hidden text-sm font-medium text-[#E53935] hover:text-[#EF5350] md:block"
                  >
                    Edit
                  </Link>

                  <div className="flex items-center justify-end gap-2">
                    <Link
                      href={`/admin/collections/${collection.slug}`}
                      className="rounded-md border border-[#3A3A3E] px-2 py-1 text-xs text-[#9A9A9F] hover:border-[#E53935] hover:text-[#EDEDED] md:hidden"
                    >
                      Edit
                    </Link>
                    <CollectionRowActions
                      slug={collection.slug}
                      title={collection.title}
                      slugs={allSlugs}
                      index={index}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
