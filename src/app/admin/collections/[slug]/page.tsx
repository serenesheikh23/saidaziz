import Link from "next/link";
import { notFound } from "next/navigation";
import { getCollection, readPhotos } from "@/lib/content";
import CollectionForm from "../collection-form";

export default async function EditCollectionPage({
  params,
}: PageProps<"/admin/collections/[slug]">) {
  const { slug } = await params;
  const collection = getCollection(slug);

  if (!collection) {
    notFound();
  }

  const photos = readPhotos()
    .slice()
    .sort((a, b) => a.order - b.order);

  return (
    <div className="mx-auto w-full max-w-3xl">
      <header>
        <Link
          href="/admin/collections"
          className="text-xs font-medium text-[#9A9A9F] transition-colors hover:text-[#EDEDED]"
        >
          &larr; Back to collections
        </Link>
        <p className="mt-4 text-xs font-semibold uppercase tracking-[0.25em] text-[#E53935]">
          Collections
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#EDEDED] sm:text-3xl">
          Edit collection
        </h1>
        <p className="mt-2 text-sm text-[#9A9A9F]">
          Editing {collection.title}.
        </p>
      </header>

      <div className="mt-8">
        <CollectionForm initialData={collection} photosList={photos} />
      </div>
    </div>
  );
}
