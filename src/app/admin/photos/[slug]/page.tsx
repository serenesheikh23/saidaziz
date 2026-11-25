import Link from "next/link";
import { notFound } from "next/navigation";
import { getPhoto, readCollections } from "@/lib/content";
import PhotoForm from "../photo-form";

export default async function EditPhotoPage({
  params,
}: PageProps<"/admin/photos/[slug]">) {
  const { slug } = await params;
  const photo = getPhoto(slug);

  if (!photo) {
    notFound();
  }

  const collections = readCollections();

  return (
    <div className="mx-auto w-full max-w-4xl">
      <header>
        <Link
          href="/admin/photos"
          className="text-xs font-medium text-[#9A9A9F] transition-colors hover:text-[#EDEDED]"
        >
          &larr; Back to photos
        </Link>
        <p className="mt-4 text-xs font-semibold uppercase tracking-[0.25em] text-[#E53935]">
          Photos
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#EDEDED] sm:text-3xl">
          Edit photo
        </h1>
        <p className="mt-2 text-sm text-[#9A9A9F]">
          Editing {photo.title}.
        </p>
      </header>

      <div className="mt-8">
        <PhotoForm collections={collections} initialData={photo} />
      </div>
    </div>
  );
}
