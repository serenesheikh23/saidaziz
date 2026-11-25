"use client";

import { useState, useTransition, type FormEvent, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Photo, Site } from "@/types/content";
import { saveSiteSettingsAction } from "./actions";

const inputClass =
  "h-10 w-full rounded-lg border border-[#3A3A3E] bg-[#1C1C1E] px-3 text-sm text-[#EDEDED] placeholder:text-[#6E6E73] focus:border-[#E53935] focus:outline-none";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[11px] font-medium uppercase tracking-wider text-[#9A9A9F]">
        {label}
      </span>
      {children}
    </label>
  );
}

export default function SettingsForm({
  initialData,
  photosList,
}: {
  initialData: Site;
  photosList: Photo[];
}) {
  const router = useRouter();
  const [siteTitle, setSiteTitle] = useState(initialData.siteTitle);
  const [tagline, setTagline] = useState(initialData.tagline);
  const [aboutText, setAboutText] = useState(initialData.aboutText);
  const [policiesText, setPoliciesText] = useState(initialData.policiesText);
  const [contactEmail, setContactEmail] = useState(initialData.contactEmail);
  const [instagram, setInstagram] = useState(
    initialData.socialLinks.instagram
  );
  const [x, setX] = useState(initialData.socialLinks.x);
  const [behance, setBehance] = useState(initialData.socialLinks.behance);
  const [website, setWebsite] = useState(initialData.socialLinks.website);
  const [heroPhoto, setHeroPhoto] = useState(initialData.heroPhoto);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  const selectedPhoto = photosList.find((photo) => photo.slug === heroPhoto);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice(null);

    const formData = new FormData();
    formData.set("siteTitle", siteTitle);
    formData.set("tagline", tagline);
    formData.set("aboutText", aboutText);
    formData.set("policiesText", policiesText);
    formData.set("contactEmail", contactEmail);
    formData.set("instagram", instagram);
    formData.set("x", x);
    formData.set("behance", behance);
    formData.set("website", website);
    formData.set("heroPhoto", heroPhoto);

    startTransition(async () => {
      const result = await saveSiteSettingsAction(formData);
      if ("error" in result) {
        setNotice({ type: "error", message: result.error });
        return;
      }
      setNotice({
        type: "success",
        message: "Saved. The live site updates in 1 to 2 minutes.",
      });
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <section className="rounded-xl border border-[#3A3A3E] bg-[#2A2A2D] p-5 sm:p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-[#EDEDED]">
          General
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Site title">
            <input
              className={inputClass}
              value={siteTitle}
              onChange={(event) => setSiteTitle(event.target.value)}
              required
            />
          </Field>
          <Field label="Tagline">
            <input
              className={inputClass}
              value={tagline}
              onChange={(event) => setTagline(event.target.value)}
            />
          </Field>
          <div className="sm:col-span-2">
            <Field label="About text">
              <textarea
                className={`${inputClass} h-32 resize-y py-2`}
                value={aboutText}
                onChange={(event) => setAboutText(event.target.value)}
              />
            </Field>
          </div>
          <Field label="Contact email">
            <input
              className={inputClass}
              type="email"
              value={contactEmail}
              onChange={(event) => setContactEmail(event.target.value)}
              required
            />
          </Field>
        </div>
      </section>

      <section className="rounded-xl border border-[#3A3A3E] bg-[#2A2A2D] p-5 sm:p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-[#EDEDED]">
          Policies text
        </h2>
        <div className="mt-4 flex flex-col gap-1.5">
          <label
            htmlFor="policiesText"
            className="text-[11px] font-medium uppercase tracking-wider text-[#9A9A9F]"
          >
            Policies text
          </label>
          <p className="text-xs leading-5 text-[#6E6E73]">
            Use ## Heading on its own line to start a section. Blank line
            between sections. Replace [bracketed] notes before launch.
          </p>
          <textarea
            id="policiesText"
            rows={14}
            className="w-full resize-y rounded-lg border border-[#3A3A3E] bg-[#1C1C1E] px-3 py-2 text-sm text-[#EDEDED] placeholder:text-[#6E6E73] focus:border-[#E53935] focus:outline-none"
            value={policiesText}
            onChange={(event) => setPoliciesText(event.target.value)}
          />
        </div>
      </section>

      <section className="rounded-xl border border-[#3A3A3E] bg-[#2A2A2D] p-5 sm:p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-[#EDEDED]">
          Social links
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Instagram">
            <input
              className={inputClass}
              type="url"
              value={instagram}
              onChange={(event) => setInstagram(event.target.value)}
              placeholder="https://"
            />
          </Field>
          <Field label="X">
            <input
              className={inputClass}
              type="url"
              value={x}
              onChange={(event) => setX(event.target.value)}
              placeholder="https://x.com/..."
            />
          </Field>
          <Field label="Behance">
            <input
              className={inputClass}
              type="url"
              value={behance}
              onChange={(event) => setBehance(event.target.value)}
              placeholder="https://"
            />
          </Field>
          <Field label="Website">
            <input
              className={inputClass}
              type="url"
              value={website}
              onChange={(event) => setWebsite(event.target.value)}
              placeholder="https://"
            />
          </Field>
        </div>
      </section>

      <section className="rounded-xl border border-[#3A3A3E] bg-[#2A2A2D] p-5 sm:p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-[#EDEDED]">
          Hero photo
        </h2>
        <div className="mt-4">
          <Field label="Photo">
            <select
              className={inputClass}
              value={heroPhoto}
              onChange={(event) => setHeroPhoto(event.target.value)}
              required
            >
              <option value="" disabled>
                Select a photo
              </option>
              {photosList.map((photo) => (
                <option key={photo.slug} value={photo.slug}>
                  {photo.title}
                </option>
              ))}
            </select>
          </Field>
        </div>
        {selectedPhoto ? (
          <div className="mt-4 flex items-center gap-3">
            <div className="relative h-20 w-20 overflow-hidden rounded-lg border border-[#3A3A3E]">
              <Image
                src={`/photos/${selectedPhoto.thumbnail ?? selectedPhoto.image}`}
                alt={selectedPhoto.alt || selectedPhoto.title}
                fill
                sizes="80px"
                className="object-cover"
              />
            </div>
            <p className="text-sm text-[#9A9A9F]">{selectedPhoto.title}</p>
          </div>
        ) : null}
      </section>

      {notice ? (
        <div
          role="alert"
          className={
            notice.type === "success"
              ? "flex flex-col gap-2 rounded-lg border border-[#2E7D32]/40 bg-[#2E7D32]/10 px-4 py-3 text-sm text-[#81C784] sm:flex-row sm:items-center sm:justify-between"
              : "rounded-lg border border-[#E53935]/40 bg-[#E53935]/10 px-4 py-3 text-sm text-[#FF8A80]"
          }
        >
          <p>{notice.message}</p>
          {notice.type === "success" ? (
            <Link
              href="/admin"
              className="font-medium text-[#81C784] underline underline-offset-2"
            >
              Return to list
            </Link>
          ) : null}
        </div>
      ) : null}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isPending}
          className="h-10 rounded-lg bg-[#E53935] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#EF5350] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Saving..." : "Save settings"}
        </button>
      </div>
    </form>
  );
}
