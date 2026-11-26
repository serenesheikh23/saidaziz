"use client";

import {
  useEffect,
  useState,
  useTransition,
  type FormEvent,
  type ReactNode,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Collection, Photo } from "@/types/content";
import { savePhotoAction } from "./actions";
import { FEELINGS } from "@/lib/site-config";

type OptionForm = {
  label: string;
  size: string;
  frame: string;
  priceAED: string;
  priceUSD: string;
  paymentLinkAED: string;
  paymentLinkUSD: string;
};

const inputClass =
  "h-10 w-full rounded-lg border border-[#3A3A3E] bg-[#1C1C1E] px-3 text-sm text-[#EDEDED] placeholder:text-[#6E6E73] focus:border-[#E53935] focus:outline-none";

const MAX_EDGE = 2400;
const JPEG_QUALITY = 0.82;

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new window.Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`Could not read ${file.name}.`));
    };
    image.src = url;
  });
}

async function resizeImage(file: File): Promise<File> {
  const image = await loadImage(file);
  const longestEdge = Math.max(image.naturalWidth, image.naturalHeight);
  const scale = longestEdge > 0 ? Math.min(1, MAX_EDGE / longestEdge) : 1;
  const width = Math.max(1, Math.round(image.naturalWidth * scale));
  const height = Math.max(1, Math.round(image.naturalHeight * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("This browser cannot resize images.");
  }

  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, width, height);
  context.drawImage(image, 0, 0, width, height);

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY);
  });
  if (!blob) {
    throw new Error(`Could not resize ${file.name}.`);
  }

  const baseName = file.name.replace(/\.[^.]+$/, "") || "photo";
  return new File([blob], `${baseName}.jpg`, { type: "image/jpeg" });
}

const emptyOption = (): OptionForm => ({
  label: "Standard",
  size: "",
  frame: "",
  priceAED: "",
  priceUSD: "",
  paymentLinkAED: "",
  paymentLinkUSD: "",
});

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

function OptionRow({
  option,
  index,
  total,
  onChange,
  onMove,
  onRemove,
}: {
  option: OptionForm;
  index: number;
  total: number;
  onChange: (patch: Partial<OptionForm>) => void;
  onMove: (direction: -1 | 1) => void;
  onRemove: () => void;
}) {
  return (
    <div className="rounded-lg border border-[#3A3A3E] bg-[#1C1C1E] p-4">
      <div className="mb-4 flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-[#EDEDED]">
          Option {index + 1}
        </span>
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => onMove(-1)} disabled={index === 0} aria-label="Move option up" className="flex h-7 w-7 items-center justify-center rounded-md border border-[#3A3A3E] text-[#9A9A9F] hover:border-[#E53935] hover:text-[#EDEDED] disabled:opacity-30">
            &uarr;
          </button>
          <button type="button" onClick={() => onMove(1)} disabled={index === total - 1} aria-label="Move option down" className="flex h-7 w-7 items-center justify-center rounded-md border border-[#3A3A3E] text-[#9A9A9F] hover:border-[#E53935] hover:text-[#EDEDED] disabled:opacity-30">
            &darr;
          </button>
          <button type="button" onClick={onRemove} disabled={total === 1} className="ml-1 h-7 rounded-md border border-[#3A3A3E] px-2 text-xs text-[#9A9A9F] hover:border-[#E53935] hover:text-[#EF5350] disabled:opacity-30">
            Remove
          </button>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Field label="Label">
          <input className={inputClass} value={option.label} onChange={(e) => onChange({ label: e.target.value })} />
        </Field>
        <Field label="Size">
          <input className={inputClass} value={option.size} onChange={(e) => onChange({ size: e.target.value })} placeholder="30x40 cm" />
        </Field>
        <Field label="Frame">
          <input className={inputClass} value={option.frame} onChange={(e) => onChange({ frame: e.target.value })} placeholder="None" />
        </Field>
        <Field label="Price AED">
          <input className={inputClass} type="number" min="0" step="0.01" value={option.priceAED} onChange={(e) => onChange({ priceAED: e.target.value })} />
        </Field>
        <Field label="Price USD">
          <input className={inputClass} type="number" min="0" step="0.01" value={option.priceUSD} onChange={(e) => onChange({ priceUSD: e.target.value })} />
        </Field>
        <Field label="Payment link AED">
          <input className={inputClass} type="url" value={option.paymentLinkAED} onChange={(e) => onChange({ paymentLinkAED: e.target.value })} placeholder="https://" />
        </Field>
        <div className="sm:col-span-2 lg:col-span-3">
          <Field label="Payment link USD">
            <input className={inputClass} type="url" value={option.paymentLinkUSD} onChange={(e) => onChange({ paymentLinkUSD: e.target.value })} placeholder="https://" />
          </Field>
        </div>
      </div>
    </div>
  );
}

export default function PhotoForm({
  initialData,
  collections,
}: {
  initialData?: Photo;
  collections: Collection[];
}) {
  const [title, setTitle] = useState(initialData?.title ?? "");
  const [slug, setSlug] = useState(initialData?.slug ?? "");
  const [collection, setCollection] = useState(
    initialData?.collection ?? collections[0]?.slug ?? ""
  );
  const [alt, setAlt] = useState(initialData?.alt ?? "");
  const [description, setDescription] = useState(initialData?.description ?? "");
  const [forSale, setForSale] = useState(initialData?.forSale ?? false);
  const [feeling, setFeeling] = useState(initialData?.feeling ?? "");
  const [moment, setMoment] = useState(initialData?.moment ?? "");
  const [options, setOptions] = useState<OptionForm[]>(
    initialData?.options.map((option) => ({
      ...option,
      priceAED: String(option.priceAED),
      priceUSD: String(option.priceUSD),
    })) ?? [emptyOption()]
  );
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  useEffect(() => {
    return () => previews.forEach((url) => URL.revokeObjectURL(url));
  }, [previews]);

  function handleFiles(list: FileList | null) {
    const next = Array.from(list ?? []);
    setFiles(next);
    setPreviews((current) => {
      current.forEach((url) => URL.revokeObjectURL(url));
      return next.map((file) => URL.createObjectURL(file));
    });
  }

  function updateOption(index: number, patch: Partial<OptionForm>) {
    setOptions((current) =>
      current.map((option, i) => (i === index ? { ...option, ...patch } : option))
    );
  }

  function moveOption(index: number, direction: -1 | 1) {
    setOptions((current) => {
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

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice(null);

    const formData = new FormData();
    formData.set("title", title);
    formData.set("slug", slug);
    formData.set("collection", collection);
    formData.set("alt", alt);
    formData.set("description", description);
    formData.set("forSale", forSale ? "true" : "false");
    formData.set("options", JSON.stringify(options));
    formData.set("feeling", feeling);
    formData.set("moment", moment);
    if (initialData) {
      formData.set("originalSlug", initialData.slug);
    }

    startTransition(async () => {
      try {
        const resized = await Promise.all(files.map(resizeImage));
        resized.forEach((file) => formData.append("images", file));

        const result = await savePhotoAction(formData);
        if ("error" in result) {
          setNotice({ type: "error", message: result.error });
          return;
        }

        setNotice({
          type: "success",
          message: "Saved. The live site updates in 1 to 2 minutes.",
        });
        router.refresh();
      } catch (error) {
        setNotice({
          type: "error",
          message:
            error instanceof Error ? error.message : "Could not save the photo.",
        });
      }
    });
  }

  const existingPreview =
    initialData?.thumbnail ?? initialData?.image ?? null;

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <section className="rounded-xl border border-[#3A3A3E] bg-[#2A2A2D] p-5 sm:p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-[#EDEDED]">Details</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Title">
            <input className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Liwa Dunes" />
          </Field>
          <Field label="Slug">
            <input className={inputClass} value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="liwa-dunes" />
          </Field>
          <Field label="Collection">
            <select className={inputClass} value={collection} onChange={(e) => setCollection(e.target.value)}>
              {collections.map((item) => (
                <option key={item.slug} value={item.slug}>{item.title}</option>
              ))}
            </select>
          </Field>
          <Field label="Feeling">
            <select className={inputClass} value={feeling} onChange={(e) => setFeeling(e.target.value)}>
              <option value="">None</option>
              {FEELINGS.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Alt text">
            <input className={inputClass} value={alt} onChange={(e) => setAlt(e.target.value)} placeholder="Describe the image" />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Description">
              <textarea className={`${inputClass} h-24 resize-y py-2`} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Optional description" />
            </Field>
          </div>
          <label className="flex items-center gap-3 sm:col-span-2">
            <input type="checkbox" checked={forSale} onChange={(e) => setForSale(e.target.checked)} className="h-4 w-4 accent-[#E53935]" />
            <span className="text-sm text-[#EDEDED]">Available for sale</span>
          </label>
          <Field label="The moment">
            <input
              className={inputClass}
              value={moment}
              onChange={(e) => setMoment(e.target.value)}
              placeholder="The second before the speech began."
              maxLength={120}
            />
            <p className="text-xs text-[#6E6E73]">
              {moment.length}/{120} characters
            </p>
          </Field>
        </div>
      </section>

      <section className="rounded-xl border border-[#3A3A3E] bg-[#2A2A2D] p-5 sm:p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-[#EDEDED]">Images</h2>
        <p className="mt-1 text-xs text-[#9A9A9F]">Upload one or more images. Previews appear below.</p>
        <input type="file" accept="image/*" multiple onChange={(e) => handleFiles(e.target.files)} className="mt-4 block w-full cursor-pointer rounded-lg border border-dashed border-[#3A3A3E] bg-[#1C1C1E] p-3 text-sm text-[#9A9A9F] file:mr-3 file:rounded-md file:border-0 file:bg-[#E53935] file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-white" />
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#1C1C1E]">
          <div className={previews.length > 0 ? "h-full w-full bg-[#E53935]" : "h-full w-0 bg-[#E53935]"} />
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          {previews.map((url, index) => (
            <div key={url} role="img" aria-label={`Preview ${index + 1}`} className="h-20 w-20 rounded-lg border border-[#3A3A3E] bg-cover bg-center" style={{ backgroundImage: `url(${url})` }} />
          ))}
          {previews.length === 0 && existingPreview ? (
            <div className="relative h-20 w-20 overflow-hidden rounded-lg border border-[#3A3A3E]">
              <Image src={`/photos/${existingPreview}`} alt="Current image" fill sizes="80px" className="object-cover" />
            </div>
          ) : null}
        </div>
      </section>

      <section className="rounded-xl border border-[#3A3A3E] bg-[#2A2A2D] p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[#EDEDED]">Product options</h2>
          <button type="button" onClick={() => setOptions((current) => [...current, emptyOption()])} className="h-9 rounded-lg border border-[#3A3A3E] px-3 text-sm font-medium text-[#EDEDED] hover:border-[#E53935]">
            Add option
          </button>
        </div>
        <div className="mt-4 flex flex-col gap-4">
          {options.map((option, index) => (
            <OptionRow key={index} option={option} index={index} total={options.length} onChange={(patch) => updateOption(index, patch)} onMove={(direction) => moveOption(index, direction)} onRemove={() => setOptions((current) => current.filter((_, i) => i !== index))} />
          ))}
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
            <Link
              href="/admin/photos"
              className="font-medium text-[#81C784] underline underline-offset-2"
            >
              Return to list
            </Link>
          ) : null}
        </div>
      ) : null}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link href="/admin/photos" className="flex h-10 items-center justify-center rounded-lg border border-[#3A3A3E] px-5 text-sm font-medium text-[#9A9A9F] hover:text-[#EDEDED]">Cancel</Link>
        <button type="submit" disabled={isPending} className="h-10 rounded-lg bg-[#E53935] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#EF5350] disabled:cursor-not-allowed disabled:opacity-60">{isPending ? "Saving..." : "Save"}</button>
      </div>
    </form>
  );
}
