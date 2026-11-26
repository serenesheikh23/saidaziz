import Image from "next/image";
import Link from "next/link";
import { readCollections, readPhotos } from "@/lib/content";
import { DeletePhotoButton } from "./delete-photo-button";
import { ReorderButtons } from "./reorder-buttons";

function AltBadge({ alt }: { alt?: string }) {
  const ok = !alt || alt.trim() === "";
  return (
    <span
      role="img"
      aria-label={ok ? "Alt text present" : "Alt text missing"}
      className={
        ok
          ? "inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#2E7D32]/15 text-sm font-semibold text-[#66BB6A]"
          : "inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#E53935]/15 text-sm font-semibold text-[#EF5350]"
      }
    >
      {ok ? "\u2713" : "\u2715"}
    </span>
  );
}

function SaleBadge({ forSale }: { forSale: boolean }) {
  return (
    <span
      className={
        forSale
          ? "inline-flex items-center gap-1.5 rounded-full bg-[#2E7D32]/15 px-2 py-0.5 text-xs font-medium text-[#66BB6A]"
          : "inline-flex items-center gap-1.5 rounded-full bg-[#3A3A3E] px-2 py-0.5 text-xs font-medium text-[#9A9A9F]"
      }
    >
      <span
        aria-hidden="true"
        className={
          forSale
            ? "h-1.5 w-1.5 rounded-full bg-[#66BB6A]"
            : "h-1.5 w-1.5 rounded-full bg-[#6E6E73]"
        }
      />
      {forSale ? "For sale" : "Not for sale"}
    </span>
  );
}

export default async function AdminPhotosPage({
  searchParams,
}: PageProps<"/admin/photos">) {
  const params = await searchParams;
  const rawQuery = params.q;
  const rawCollection = params.collection;
  const query = (Array.isArray(rawQuery) ? rawQuery[0] : rawQuery) ?? "";
  const collection =
    (Array.isArray(rawCollection) ? rawCollection[0] : rawCollection) ?? "";

  const photos = readPhotos()
    .slice()
    .sort((a, b) => a.order - b.order);
  const collections = readCollections();
  const collectionTitles = new Map(
    collections.map((item) => [item.slug, item.title])
  );

  const needle = query.trim().toLowerCase();
  const filtered = photos.filter((photo) => {
    if (collection && photo.collection !== collection) return false;
    if (!needle) return true;
    return [photo.title, photo.slug, photo.description, photo.alt].some((value) =>
      value?.toLowerCase().includes(needle)
    );
  });
  const hasFilters = needle !== "" || collection !== "";
  const allSlugs = photos.map((photo) => photo.slug);
  const orderIndex = new Map(allSlugs.map((slug, index) => [slug, index]));

  return (
    <div className="mx-auto w-full max-w-5xl">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#E53935]">
            Content
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#EDEDED] sm:text-3xl">
            Photos
          </h1>
          <p className="mt-2 text-sm text-[#9A9A9F]">
            {hasFilters
              ? `Showing ${filtered.length} of ${photos.length} photos`
              : `${photos.length} ${photos.length === 1 ? "photo" : "photos"}`}
          </p>
        </div>
        <Link
          href="/admin/photos/new"
          className="inline-flex h-10 items-center justify-center rounded-lg bg-[#E53935] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#EF5350]"
        >
          Add Photo
        </Link>
      </header>

      <form
        method="get"
        className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center"
      >
        <input
          type="search"
          name="q"
          defaultValue={query}
          placeholder="Search by title, slug, or description"
          className="h-10 min-w-0 flex-1 rounded-lg border border-[#3A3A3E] bg-[#2A2A2D] px-3 text-sm text-[#EDEDED] placeholder:text-[#6E6E73] focus:border-[#E53935] focus:outline-none"
        />
        <select
          name="collection"
          defaultValue={collection}
          className="h-10 rounded-lg border border-[#3A3A3E] bg-[#2A2A2D] px-3 text-sm text-[#EDEDED] focus:border-[#E53935] focus:outline-none"
        >
          <option value="">All collections</option>
          {collections.map((item) => (
            <option key={item.slug} value={item.slug}>
              {item.title}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="h-10 rounded-lg border border-[#3A3A3E] px-4 text-sm font-medium text-[#EDEDED] transition-colors hover:border-[#E53935]"
        >
          Filter
        </button>
        {hasFilters ? (
          <Link
            href="/admin/photos"
            className="flex h-10 items-center justify-center rounded-lg px-3 text-sm text-[#9A9A9F] transition-colors hover:text-[#EDEDED]"
          >
            Clear
          </Link>
        ) : null}
      </form>

      <div className="mt-6 overflow-hidden rounded-xl border border-[#3A3A3E] bg-[#2A2A2D]">
        <div className="hidden grid-cols-[64px_minmax(0,2fr)_130px_80px_100px_64px_140px] gap-4 border-b border-[#3A3A3E] px-4 py-3 text-xs font-medium uppercase tracking-wider text-[#9A9A9F] md:grid">
          <span>Thumbnail</span>
          <span>Title</span>
          <span>Collection</span>
          <span>Alt text</span>
          <span>For sale</span>
          <span className="text-right">Order</span>
          <span className="text-right">Actions</span>
        </div>

        {filtered.length === 0 ? (
          <p className="px-4 py-10 text-center text-sm text-[#9A9A9F]">
            No photos match these filters.
          </p>
        ) : (
          <ul className="divide-y divide-[#3A3A3E]">
            {filtered.map((photo) => (
              <li
                key={photo.slug}
                className="grid grid-cols-[56px_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 md:grid-cols-[64px_minmax(0,2fr)_130px_80px_100px_64px_140px] md:gap-4"
              >
                <div className="relative h-14 w-14 overflow-hidden rounded-lg bg-[#1C1C1E]">
                  <Image
                    src={`/photos/${photo.thumbnail ?? photo.image}`}
                    alt={photo.alt || photo.title}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[#EDEDED]">
                    {photo.title}
                  </p>
                  <p className="truncate text-xs text-[#6E6E73]">
                    {photo.slug}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 md:hidden">
                    <span className="text-xs text-[#9A9A9F]">
                      {collectionTitles.get(photo.collection) ?? photo.collection}
                    </span>
                    <AltBadge alt={photo.alt} />
                    <SaleBadge forSale={photo.forSale} />
                  </div>
                </div>

                <span className="hidden truncate text-sm text-[#9A9A9F] md:block">
                  {collectionTitles.get(photo.collection) ?? photo.collection}
                </span>
                <div className="hidden md:block">
                  <AltBadge alt={photo.alt} />
                </div>
                <div className="hidden md:block">
                  <SaleBadge forSale={photo.forSale} />
                </div>
                <div className="hidden md:block md:justify-self-end">
                  <ReorderButtons
                    slugs={allSlugs}
                    index={orderIndex.get(photo.slug) ?? 0}
                  />
                </div>

                <div className="hidden items-center justify-end gap-2 md:flex">
                  <Link
                    href={`/admin/photos/${photo.slug}`}
                    className="rounded-md border border-[#3A3A3E] px-2 py-1 text-xs text-[#9A9A9F] transition-colors hover:border-[#E53935] hover:text-[#EDEDED]"
                  >
                    Edit
                  </Link>
                  <DeletePhotoButton slug={photo.slug} title={photo.title} />
                </div>

                <div className="flex flex-col items-end gap-1 md:hidden">
                  <ReorderButtons
                    slugs={allSlugs}
                    index={orderIndex.get(photo.slug) ?? 0}
                  />
                  <div className="flex items-center gap-1">
                    <Link
                      href={`/admin/photos/${photo.slug}`}
                      className="rounded-md border border-[#3A3A3E] px-2 py-1 text-xs text-[#9A9A9F] transition-colors hover:border-[#E53935] hover:text-[#EDEDED]"
                    >
                      Edit
                    </Link>
                    <DeletePhotoButton slug={photo.slug} title={photo.title} />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
