"use client";

import { useState, useTransition, type FormEvent, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Collection, Photo } from "@/types/content";
import { saveCollectionAction } from "./actions";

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

export default function CollectionForm({
  initialData,
  photosList,
}: {
  initialData?: Collection;
  photosList: Photo[];
}) {
  const router = useRouter();
  const [title, setTitle] = useState(initialData?.title ?? "");
  const [slug, setSlug] = useState(initialData?.slug ?? "");
  const [description, setDescription] = useState(
    initialData?.description ?? ""
  );
  const [coverPhoto, setCoverPhoto] = useState(
    initialData?.coverPhoto ?? photosList[0]?.slug ?? ""
  );
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  const selectedPhoto = photosList.find((photo) => photo.slug === coverPhoto);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice(null);

    const formData = new FormData();
    formData.set("title", title);
    formData.set("slug", slug);
    formData.set("description", description);
    formData.set("coverPhoto", coverPhoto);
    if (initialData) {
      formData.set("originalSlug", initialData.slug);
      formData.set("order", String(initialData.order));
    }

    startTransition(async () => {
      const result = await saveCollectionAction(formData);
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
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Title">
            <input
              className={inputClass}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="UAE Desert"
              required
            />
          </Field>
          <Field label="Slug">
            <input
              className={inputClass}
              value={slug}
              onChange={(event) => setSlug(event.target.value)}
              placeholder="desert"
              required
            />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Description">
              <textarea
                className={`${inputClass} h-24 resize-y py-2`}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="A short description of this collection"
              />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="Cover photo">
              <select
                className={inputClass}
                value={coverPhoto}
                onChange={(event) => setCoverPhoto(event.target.value)}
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
        </div>

        {selectedPhoto ? (
          <div className="mt-4 flex items-center gap-3">
            <div className="relative h-16 w-16 overflow-hidden rounded-lg border border-[#3A3A3E]">
              <Image
                src={`/photos/${selectedPhoto.thumbnail ?? selectedPhoto.image}`}
                alt={selectedPhoto.alt || selectedPhoto.title}
                fill
                sizes="64px"
                className="object-cover"
              />
            </div>
            <p className="text-sm text-[#9A9A9F]">{selectedPhoto.title}</p>
          </div>
        ) : (
          <p className="mt-4 text-sm text-[#9A9A9F]">
            No photos available yet. Add a photo before choosing a cover.
          </p>
        )}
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
              href="/admin/collections"
              className="font-medium text-[#81C784] underline underline-offset-2"
            >
              Return to list
            </Link>
          ) : null}
        </div>
      ) : null}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link
          href="/admin/collections"
          className="flex h-10 items-center justify-center rounded-lg border border-[#3A3A3E] px-5 text-sm font-medium text-[#9A9A9F] hover:text-[#EDEDED]"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={isPending}
          className="h-10 rounded-lg bg-[#E53935] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#EF5350] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Saving..." : "Save"}
        </button>
      </div>
    </form>
  );
}
