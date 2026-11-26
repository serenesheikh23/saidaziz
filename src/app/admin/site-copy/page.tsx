import { readSiteCopy } from "@/lib/site-copy";
import { readPhotos } from "@/lib/content";
import SiteCopyForm from "./settings-form";

export default function AdminSiteCopyPage() {
  const photos = readPhotos()
    .slice()
    .sort((a, b) => a.order - b.order);
  const copy = readSiteCopy();

  return (
    <div className="mx-auto w-full max-w-4xl">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#E53935]">
          Site Copy
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#EDEDED] sm:text-3xl">
          Site copy
        </h1>
        <p className="mt-2 text-sm text-[#9A9A9F]">
          Edit all fields for the home page and about page.
        </p>
      </header>

      <div className="mt-8">
        <SiteCopyForm initialData={copy} photosList={photos} />
      </div>
    </div>
  );
}