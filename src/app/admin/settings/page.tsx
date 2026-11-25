import { readPhotos, readSite } from "@/lib/content";
import SettingsForm from "./settings-form";

export default function AdminSettingsPage() {
  const site = readSite();
  const photos = readPhotos()
    .slice()
    .sort((a, b) => a.order - b.order);

  return (
    <div className="mx-auto w-full max-w-4xl">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#E53935]">
          Configuration
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#EDEDED] sm:text-3xl">
          Site settings
        </h1>
        <p className="mt-2 text-sm text-[#9A9A9F]">
          Manage the public site title, about text, links, and hero image.
        </p>
      </header>

      <div className="mt-8">
        <SettingsForm initialData={site} photosList={photos} />
      </div>
    </div>
  );
}
