"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useState,
  useTransition,
  type FormEvent,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import type { CaseStudy, CaseStudyImage } from "@/types/case-study";
import type { Photo } from "@/types/content";
import { isPlaceholder } from "@/lib/placeholder";
import { saveCaseStudyAction } from "./actions";

const inputClass =
  "h-10 w-full rounded-lg border border-[#3A3A3E] bg-[#1C1C1E] px-3 text-sm text-[#EDEDED] placeholder:text-[#6E6E73] focus:border-[#E53935] focus:outline-none";

const textareaClass = `${inputClass} h-24 resize-y py-2`;

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[11px] font-medium uppercase tracking-wider text-[#9A9A9F]">
        {label}
      </span>
      {children}
      {hint ? (
        <span className="text-xs leading-5 text-[#6E6E73]">{hint}</span>
      ) : null}
    </label>
  );
}

function CaseStudyImageRow({
  image,
  index,
  total,
  photosList,
  onChange,
  onMove,
  onRemove,
}: {
  image: CaseStudyImage;
  index: number;
  total: number;
  photosList: Photo[];
  onChange: (patch: Partial<CaseStudyImage>) => void;
  onMove: (direction: -1 | 1) => void;
  onRemove: () => void;
}) {
  const photo = image.photoId
    ? photosList.find((item) => item.slug === image.photoId)
    : undefined;
  const preview =
    image.src && !isPlaceholder(image.src)
      ? image.src
      : photo
        ? `/photos/${photo.thumbnail ?? photo.image}`
        : undefined;

  return (
    <div className="rounded-lg border border-[#3A3A3E] bg-[#1C1C1E] p-4">
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg border border-[#3A3A3E] bg-[#242426]">
          {preview ? (
            <Image
              src={preview}
              alt={image.alt || "Selected image"}
              fill
              sizes="96px"
              className="object-cover"
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center text-xs text-[#6E6E73]">
              No image
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm font-medium text-[#EDEDED]">
              Image {index + 1}
              {photo ? ` · ${photo.title}` : ""}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onMove(-1)}
                disabled={index === 0}
                aria-label="Move image up"
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#3A3A3E] text-[#9A9A9F] hover:border-[#E53935] hover:text-[#EDEDED] disabled:opacity-30"
              >
                &uarr;
              </button>
              <button
                type="button"
                onClick={() => onMove(1)}
                disabled={index === total - 1}
                aria-label="Move image down"
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#3A3A3E] text-[#9A9A9F] hover:border-[#E53935] hover:text-[#EDEDED] disabled:opacity-30"
              >
                &darr;
              </button>
              <button
                type="button"
                onClick={onRemove}
                className="ml-1 h-7 rounded-md border border-[#3A3A3E] px-2 text-xs text-[#9A9A9F] hover:border-[#E53935] hover:text-[#EF5350]"
              >
                Remove
              </button>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Alt text">
              <input
                className={inputClass}
                value={image.alt}
                onChange={(event) => onChange({ alt: event.target.value })}
                placeholder="Describe the image"
                required
              />
            </Field>
            <Field label="Caption (optional)">
              <input
                className={inputClass}
                value={image.caption ?? ""}
                onChange={(event) => onChange({ caption: event.target.value })}
                placeholder="Optional caption"
              />
            </Field>
            {!image.photoId ? (
              <div className="sm:col-span-2">
                <Field label="Source path">
                  <input
                    className={inputClass}
                    value={image.src ?? ""}
                    onChange={(event) => onChange({ src: event.target.value })}
                    placeholder="/photos/example.jpg"
                    required
                  />
                </Field>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CaseStudyForm({
  initialData,
  photosList,
  usesGitHub,
}: {
  initialData?: CaseStudy;
  photosList: Photo[];
  usesGitHub: boolean;
}) {
  const router = useRouter();
  const [slug, setSlug] = useState(initialData?.slug ?? "");
  const [title, setTitle] = useState(initialData?.title ?? "");
  const [client, setClient] = useState(initialData?.client ?? "");
  const [year, setYear] = useState(initialData?.year ?? "");
  const [published, setPublished] = useState(initialData?.published ?? false);
  const [featured, setFeatured] = useState(initialData?.featured ?? false);
  const [heroImage, setHeroImage] = useState(initialData?.heroImage ?? "");
  const [summary, setSummary] = useState(initialData?.summary ?? "");
  const [brief, setBrief] = useState(initialData?.brief ?? "");
  const [approach, setApproach] = useState(initialData?.approach ?? "");
  const [feelingIntro, setFeelingIntro] = useState(
    initialData?.feelingIntro ?? ""
  );
  const [images, setImages] = useState<CaseStudyImage[]>(
    initialData?.images ?? []
  );
  const [pullQuoteText, setPullQuoteText] = useState(
    initialData?.pullQuote?.text ?? ""
  );
  const [pullQuoteAttribution, setPullQuoteAttribution] = useState(
    initialData?.pullQuote?.attribution ?? ""
  );
  const [result, setResult] = useState(initialData?.result ?? "");
  const [clientQuoteText, setClientQuoteText] = useState(
    initialData?.clientQuote?.text ?? ""
  );
  const [clientQuoteName, setClientQuoteName] = useState(
    initialData?.clientQuote?.name ?? ""
  );
  const [clientQuoteRole, setClientQuoteRole] = useState(
    initialData?.clientQuote?.role ?? ""
  );
  const [tags, setTags] = useState((initialData?.tags ?? []).join(", "));
  const [seoDescription, setSeoDescription] = useState(
    initialData?.seoDescription ?? ""
  );
  const [selectedPhoto, setSelectedPhoto] = useState("");
  const [notice, setNotice] = useState<
    | { type: "success"; message: string; slug: string }
    | { type: "error"; message: string }
    | null
  >(null);
  const [isPending, startTransition] = useTransition();

  const selectedHeroPhoto = photosList.find(
    (photo) => `/photos/${photo.image}` === heroImage
  );

  function addPhotoImage() {
    const photo = photosList.find((item) => item.slug === selectedPhoto);
    if (!photo) return;
    setImages((current) => [
      ...current,
      { photoId: photo.slug, alt: photo.alt ?? photo.title ?? "", caption: "" },
    ]);
    setSelectedPhoto("");
  }

  function addCustomImage() {
    setImages((current) => [...current, { src: "", alt: "", caption: "" }]);
  }

  function updateImage(index: number, patch: Partial<CaseStudyImage>) {
    setImages((current) =>
      current.map((image, i) => (i === index ? { ...image, ...patch } : image))
    );
  }

  function moveImage(index: number, direction: -1 | 1) {
    setImages((current) => {
      const next = [...current];
      const target = index + direction;
      const item = next[index];
      const swap = next[target];
      if (!item || !swap) return current;
      next[index] = swap;
      next[target] = item;
      return next;
    });
  }

  function removeImage(index: number) {
    setImages((current) => current.filter((_, i) => i !== index));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice(null);

    const formData = new FormData();
    formData.set("id", initialData?.id ?? "");
    formData.set("slug", slug);
    formData.set("title", title);
    formData.set("client", client);
    formData.set("year", year);
    formData.set("published", published ? "true" : "false");
    formData.set("featured", featured ? "true" : "false");
    formData.set("heroImage", heroImage);
    formData.set("summary", summary);
    formData.set("brief", brief);
    formData.set("approach", approach);
    formData.set("feelingIntro", feelingIntro);
    formData.set("images", JSON.stringify(images));
    formData.set("pullQuoteText", pullQuoteText);
    formData.set("pullQuoteAttribution", pullQuoteAttribution);
    formData.set("result", result);
    formData.set("clientQuoteText", clientQuoteText);
    formData.set("clientQuoteName", clientQuoteName);
    formData.set("clientQuoteRole", clientQuoteRole);
    formData.set("tags", tags);
    formData.set("seoDescription", seoDescription);
    if (initialData) {
      formData.set("originalSlug", initialData.slug);
    }

    startTransition(async () => {
      const response = await saveCaseStudyAction(formData);
      if ("error" in response) {
        setNotice({ type: "error", message: response.error });
        return;
      }

      const savedSlug = response.slug;
      setSlug(savedSlug);
      setNotice({
        type: "success",
        message: "Saved. The live site updates in 1 to 2 minutes.",
        slug: savedSlug,
      });

      const slugChanged = initialData
        ? initialData.slug !== savedSlug
        : true;
      if (!usesGitHub && slugChanged) {
        router.push(`/admin/case-studies/${savedSlug}`);
        return;
      }
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <section className="rounded-xl border border-[#3A3A3E] bg-[#2A2A2D] p-5 sm:p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-[#EDEDED]">
          Basics
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="ID (auto)">
            <input
              className={inputClass}
              value={initialData?.id ?? ""}
              placeholder="Generated on save"
              readOnly
            />
          </Field>
          <Field label="Slug">
            <input
              className={inputClass}
              value={slug}
              onChange={(event) => setSlug(event.target.value)}
              placeholder="beyond-borders"
              required
            />
          </Field>
          <Field label="Title">
            <input
              className={inputClass}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Beyond Borders"
              required
            />
          </Field>
          <Field label="Client">
            <input
              className={inputClass}
              value={client}
              onChange={(event) => setClient(event.target.value)}
              placeholder="SFU RADIUS"
              required
            />
          </Field>
          <Field label="Year">
            <input
              className={inputClass}
              value={year}
              onChange={(event) => setYear(event.target.value)}
              placeholder="2025"
              required
            />
          </Field>
          <div className="flex flex-col gap-3 sm:col-span-2">
            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={published}
                onChange={(event) => setPublished(event.target.checked)}
                className="h-4 w-4 accent-[#E53935]"
              />
              <span className="text-sm text-[#EDEDED]">Published</span>
            </label>
            <p className="text-xs leading-5 text-[#6E6E73]">
              Publishing is blocked while any required field is still a
              placeholder.
            </p>
            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={featured}
                onChange={(event) => setFeatured(event.target.checked)}
                className="h-4 w-4 accent-[#E53935]"
              />
              <span className="text-sm text-[#EDEDED]">
                Featured on the homepage
              </span>
            </label>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-[#3A3A3E] bg-[#2A2A2D] p-5 sm:p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-[#EDEDED]">
          Story
        </h2>
        <div className="mt-4 flex flex-col gap-4">
          <Field label="Summary" hint="Two sentences.">
            <textarea
              className={textareaClass}
              value={summary}
              onChange={(event) => setSummary(event.target.value)}
              required
            />
          </Field>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="The brief">
              <textarea
                className={textareaClass}
                value={brief}
                onChange={(event) => setBrief(event.target.value)}
                required
              />
            </Field>
            <Field label="The approach">
              <textarea
                className={textareaClass}
                value={approach}
                onChange={(event) => setApproach(event.target.value)}
                required
              />
            </Field>
          </div>

          <Field label="The feeling intro">
            <textarea
              className={textareaClass}
              value={feelingIntro}
              onChange={(event) => setFeelingIntro(event.target.value)}
              required
            />
          </Field>

          <Field label="The result">
            <textarea
              className={textareaClass}
              value={result}
              onChange={(event) => setResult(event.target.value)}
              required
            />
          </Field>

          <Field label="SEO description">
            <textarea
              className={textareaClass}
              value={seoDescription}
              onChange={(event) => setSeoDescription(event.target.value)}
              required
            />
          </Field>

          <Field label="Tags" hint="Comma-separated.">
            <input
              className={inputClass}
              value={tags}
              onChange={(event) => setTags(event.target.value)}
              placeholder="community, editorial"
            />
          </Field>
        </div>
      </section>

      <section className="rounded-xl border border-[#3A3A3E] bg-[#2A2A2D] p-5 sm:p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-[#EDEDED]">
          Hero image
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Use an existing photo">
            <select
              className={inputClass}
              value={selectedHeroPhoto?.slug ?? ""}
              onChange={(event) => {
                const photo = photosList.find(
                  (item) => item.slug === event.target.value
                );
                setHeroImage(photo ? `/photos/${photo.image}` : "");
              }}
            >
              <option value="">Custom path / not set</option>
              {photosList.map((photo) => (
                <option key={photo.slug} value={photo.slug}>
                  {photo.title}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Hero image path">
            <input
              className={inputClass}
              value={heroImage}
              onChange={(event) => setHeroImage(event.target.value)}
              placeholder="/photos/example.jpg"
              required
            />
          </Field>
        </div>

        {heroImage && !isPlaceholder(heroImage) ? (
          <div className="relative mt-4 aspect-video overflow-hidden rounded-lg border border-[#3A3A3E] bg-[#1C1C1E]">
            <Image
              src={heroImage}
              alt="Hero image preview"
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        ) : null}
      </section>

      <section className="rounded-xl border border-[#3A3A3E] bg-[#2A2A2D] p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[#EDEDED]">
              Images
            </h2>
            <p className="mt-1 text-xs text-[#9A9A9F]">
              Choose existing photos or add a custom path. Aim for 6–10 images.
              Use the arrows to reorder.
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <select
              className={inputClass}
              value={selectedPhoto}
              onChange={(event) => setSelectedPhoto(event.target.value)}
            >
              <option value="">Select a photo</option>
              {photosList.map((photo) => (
                <option key={photo.slug} value={photo.slug}>
                  {photo.title}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={addPhotoImage}
              disabled={!selectedPhoto}
              className="h-10 rounded-lg border border-[#3A3A3E] px-3 text-sm font-medium text-[#EDEDED] transition-colors hover:border-[#E53935] disabled:cursor-not-allowed disabled:opacity-30"
            >
              Add photo
            </button>
            <button
              type="button"
              onClick={addCustomImage}
              className="h-10 rounded-lg border border-[#3A3A3E] px-3 text-sm font-medium text-[#EDEDED] transition-colors hover:border-[#E53935]"
            >
              Add custom
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-4">
          {images.length === 0 ? (
            <p className="rounded-lg border border-dashed border-[#3A3A3E] px-4 py-6 text-center text-sm text-[#9A9A9F]">
              No images selected yet.
            </p>
          ) : (
            images.map((image, index) => (
              <CaseStudyImageRow
                key={index}
                image={image}
                index={index}
                total={images.length}
                photosList={photosList}
                onChange={(patch) => updateImage(index, patch)}
                onMove={(direction) => moveImage(index, direction)}
                onRemove={() => removeImage(index)}
              />
            ))
          )}
        </div>
      </section>

      <section className="rounded-xl border border-[#3A3A3E] bg-[#2A2A2D] p-5 sm:p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-[#EDEDED]">
          Pull quote (optional)
        </h2>
        <p className="mt-1 text-xs text-[#9A9A9F]">
          Leave both fields blank to omit the pull quote.
        </p>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Quote text">
            <textarea
              className={textareaClass}
              value={pullQuoteText}
              onChange={(event) => setPullQuoteText(event.target.value)}
            />
          </Field>
          <Field label="Attribution">
            <input
              className={inputClass}
              value={pullQuoteAttribution}
              onChange={(event) =>
                setPullQuoteAttribution(event.target.value)
              }
            />
          </Field>
        </div>
      </section>

      <section className="rounded-xl border border-[#3A3A3E] bg-[#2A2A2D] p-5 sm:p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-[#EDEDED]">
          Client quote (optional)
        </h2>
        <p className="mt-1 text-xs text-[#9A9A9F]">
          Leave all fields blank to omit the client quote.
        </p>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field label="Quote text">
              <textarea
                className={textareaClass}
                value={clientQuoteText}
                onChange={(event) => setClientQuoteText(event.target.value)}
              />
            </Field>
          </div>
          <Field label="Name">
            <input
              className={inputClass}
              value={clientQuoteName}
              onChange={(event) => setClientQuoteName(event.target.value)}
            />
          </Field>
          <Field label="Role">
            <input
              className={inputClass}
              value={clientQuoteRole}
              onChange={(event) => setClientQuoteRole(event.target.value)}
            />
          </Field>
        </div>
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
            <div className="flex flex-wrap items-center gap-4">
              {published || !usesGitHub ? (
                <Link
                  href={`/work/${notice.slug}`}
                  className="font-medium text-[#81C784] underline underline-offset-2"
                >
                  View case study
                </Link>
              ) : null}
              <Link
                href="/admin/case-studies"
                className="font-medium text-[#81C784] underline underline-offset-2"
              >
                Return to list
              </Link>
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link
          href="/admin/case-studies"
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
