import Link from "next/link";
import { readCollections, readPhotos, readSite } from "@/lib/content";

type Issue = {
  id: string;
  title: string;
  detail: string;
  href: string;
};

function isPlaceholder(filename: string): boolean {
  return filename.toLowerCase().startsWith("placeholder-");
}

function paymentDetail(option: {
  paymentLinkAED: string;
  paymentLinkUSD: string;
}): string | null {
  const missingAED = option.paymentLinkAED.trim() === "";
  const missingUSD = option.paymentLinkUSD.trim() === "";
  if (missingAED && missingUSD) return "Missing AED and USD payment links";
  if (missingAED) return "Missing AED payment link";
  if (missingUSD) return "Missing USD payment link";
  return null;
}

export default function AdminDashboardPage() {
  const photos = readPhotos();
  const collections = readCollections();
  const site = readSite();

  const issues: Issue[] = [];

  for (const photo of photos) {
    if (!photo.alt || photo.alt.trim() === "") {
      issues.push({
        id: `alt-${photo.slug}`,
        title: photo.title,
        detail: "Missing alt text",
        href: "/admin/photos",
      });
    }

    for (const option of photo.options) {
      const detail = paymentDetail(option);
      if (detail) {
        issues.push({
          id: `payment-${photo.slug}-${option.label}`,
          title: photo.title,
          detail: `${detail} (${option.label})`,
          href: "/admin/photos",
        });
      }
    }

    if (isPlaceholder(photo.image) || isPlaceholder(photo.thumbnail ?? "")) {
      issues.push({
        id: `placeholder-${photo.slug}`,
        title: photo.title,
        detail: "Placeholder image is still in use",
        href: "/admin/photos",
      });
    }
  }

  for (const collection of collections) {
    if (isPlaceholder(collection.coverPhoto)) {
      issues.push({
        id: `collection-placeholder-${collection.slug}`,
        title: collection.title,
        detail: "Placeholder cover image is still in use",
        href: "/admin/collections",
      });
    }
  }

  if (isPlaceholder(site.heroPhoto)) {
    issues.push({
      id: "site-placeholder-hero",
      title: "Site settings",
      detail: "Placeholder hero image is still in use",
      href: "/admin/settings",
    });
  }

  return (
    <div className="mx-auto w-full max-w-5xl">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#E53935]">
          Overview
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#EDEDED] sm:text-3xl">
          Dashboard
        </h1>
        <p className="mt-2 text-sm text-[#9A9A9F]">
          A quick look at the state of your content.
        </p>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-[#3A3A3E] bg-[#2A2A2D] p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-[#9A9A9F]">
            Total photos
          </p>
          <p className="mt-3 text-4xl font-semibold tabular-nums text-[#EDEDED]">
            {photos.length}
          </p>
          <Link
            href="/admin/photos"
            className="mt-4 inline-block text-sm font-medium text-[#E53935] hover:text-[#F25C5C]"
          >
            Manage photos
          </Link>
        </div>

        <div className="rounded-xl border border-[#3A3A3E] bg-[#2A2A2D] p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-[#9A9A9F]">
            Total collections
          </p>
          <p className="mt-3 text-4xl font-semibold tabular-nums text-[#EDEDED]">
            {collections.length}
          </p>
          <Link
            href="/admin/collections"
            className="mt-4 inline-block text-sm font-medium text-[#E53935] hover:text-[#F25C5C]"
          >
            Manage collections
          </Link>
        </div>
      </div>

      <section className="mt-8 rounded-xl border border-[#3A3A3E] bg-[#2A2A2D]">
        <div className="flex items-center justify-between gap-3 border-b border-[#3A3A3E] px-5 py-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[#EDEDED]">
            Needs attention
          </h2>
          <span className="rounded-full bg-[#323236] px-2.5 py-1 text-xs font-medium tabular-nums text-[#9A9A9F]">
            {issues.length}
          </span>
        </div>

        {issues.length === 0 ? (
          <p className="px-5 py-8 text-sm text-[#9A9A9F]">
            Everything looks good. No missing alt text, payment links, or
            placeholder images.
          </p>
        ) : (
          <ul className="divide-y divide-[#3A3A3E]">
            {issues.map((issue) => (
              <li key={issue.id}>
                <Link
                  href={issue.href}
                  className="flex items-start justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-[#323236]"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-[#EDEDED]">
                      {issue.title}
                    </span>
                    <span className="mt-0.5 block text-sm text-[#9A9A9F]">
                      {issue.detail}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="mt-0.5 shrink-0 text-[#E53935]"
                  >
                    &rarr;
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
