"use server";

import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { revalidatePath } from "next/cache";
import { ZodError } from "zod";
import { requireSession } from "@/lib/auth";
import { commitToGitHub } from "@/lib/github";
import { PhotoSchema, type Photo, type PhotoOption } from "@/types/content";

const PHOTOS_FILE = path.join(process.cwd(), "content", "photos.json");
const PHOTOS_DIR = path.join(process.cwd(), "public", "photos");
const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
const MAX_DIMENSION = 2400;
const ALLOWED_FORMATS = new Set(["jpeg", "png", "webp"]);

type SaveResult = { success: true } | { error: string };

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function parseOptions(raw: string): PhotoOption[] {
  let parsed: unknown;
  try {
    parsed = raw ? JSON.parse(raw) : [];
  } catch {
    throw new Error("Product options are not valid JSON.");
  }
  if (!Array.isArray(parsed)) {
    throw new Error("Product options must be a list.");
  }

  return parsed.map((entry) => {
    if (typeof entry !== "object" || entry === null) {
      throw new Error("Each product option must be an object.");
    }
    const record = entry as Record<string, unknown>;
    return {
      label: String(record.label ?? "").trim(),
      size: String(record.size ?? "").trim(),
      frame: String(record.frame ?? "").trim(),
      priceAED: Number(record.priceAED),
      priceUSD: Number(record.priceUSD),
      paymentLinkAED: String(record.paymentLinkAED ?? "").trim(),
      paymentLinkUSD: String(record.paymentLinkUSD ?? "").trim(),
    };
  });
}

async function readPhotos(): Promise<Photo[]> {
  const raw = await fs.readFile(PHOTOS_FILE, "utf8");
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    throw new Error("content/photos.json must contain an array.");
  }
  return parsed.map((entry) => PhotoSchema.parse(entry));
}

export async function savePhotoAction(formData: FormData): Promise<SaveResult> {
  try {
    await requireSession();
  } catch {
    return { error: "You need to sign in again." };
  }

  try {
    const photos = await readPhotos();
    const originalSlug = text(formData, "originalSlug").trim();
    const isEdit = originalSlug !== "";
    const existing = isEdit
      ? photos.find((photo) => photo.slug === originalSlug)
      : undefined;

    if (isEdit && !existing) {
      return { error: "The photo you are editing no longer exists." };
    }

    const files = formData
      .getAll("images")
      .filter((entry): entry is File => entry instanceof File && entry.size > 0);
    const file = files[0];

    if (!file && !existing) {
      return { error: "Please choose at least one image." };
    }
    if (file && file.size > MAX_UPLOAD_BYTES) {
      return { error: "The image is too large. Maximum size is 4MB." };
    }

    let processed:
      | {
          image: string;
          thumbnail: string;
          blurDataUrl: string;
          width: number;
          height: number;
          mainBuffer: Buffer;
          thumbBuffer: Buffer;
        }
      | null = null;

    if (file) {
      const input = Buffer.from(await file.arrayBuffer());
      if (input.byteLength > MAX_UPLOAD_BYTES) {
        return { error: "The image is too large. Maximum size is 4MB." };
      }

      const metadata = await sharp(input).metadata();
      if (!metadata.format || !ALLOWED_FORMATS.has(metadata.format)) {
        return { error: "Only JPEG, PNG, or WebP images are supported." };
      }

      const id = randomUUID();
      const main = await sharp(input)
        .rotate()
        .resize({
          width: MAX_DIMENSION,
          height: MAX_DIMENSION,
          fit: "inside",
          withoutEnlargement: true,
        })
        .jpeg({ quality: 82, mozjpeg: true })
        .toBuffer({ resolveWithObject: true });

      const thumbnail = await sharp(input)
        .rotate()
        .resize({ width: 400, height: 400, fit: "inside", withoutEnlargement: true })
        .jpeg({ quality: 80 })
        .toBuffer();

      const blur = await sharp(input)
        .rotate()
        .resize({ width: 8, height: 8, fit: "inside" })
        .jpeg({ quality: 40 })
        .toBuffer();

      processed = {
        image: `${id}.jpg`,
        thumbnail: `${id}.thumb.jpg`,
        blurDataUrl: `data:image/jpeg;base64,${blur.toString("base64")}`,
        width: main.info.width,
        height: main.info.height,
        mainBuffer: main.data,
        thumbBuffer: thumbnail,
      };
    }

    const nextOrder =
      photos.reduce((max, photo) => Math.max(max, photo.order), -1) + 1;
    const thumbnailName = processed?.thumbnail ?? existing?.thumbnail;
    const blurDataUrl = processed?.blurDataUrl ?? existing?.blurDataUrl;

    const candidate = {
      title: text(formData, "title").trim(),
      slug: text(formData, "slug").trim(),
      collection: text(formData, "collection").trim(),
      image: processed?.image ?? existing?.image ?? "",
      alt: text(formData, "alt").trim(),
      width: processed?.width ?? existing?.width ?? 0,
      height: processed?.height ?? existing?.height ?? 0,
      description: text(formData, "description").trim(),
      forSale: ["true", "on"].includes(text(formData, "forSale")),
      order: existing?.order ?? nextOrder,
      options: parseOptions(text(formData, "options")),
      ...(thumbnailName ? { thumbnail: thumbnailName } : {}),
      ...(blurDataUrl ? { blurDataUrl } : {}),
    };

    const photo = PhotoSchema.parse(candidate);

    const conflict = photos.some(
      (item) => item.slug === photo.slug && item.slug !== originalSlug
    );
    if (conflict) {
      return { error: "A photo with this slug already exists." };
    }

    const nextPhotos = isEdit
      ? photos.map((item) => (item.slug === originalSlug ? photo : item))
      : [...photos, photo];
    const photosJson = `${JSON.stringify(nextPhotos, null, 2)}\n`;

    if (process.env.GITHUB_TOKEN) {
      const files: { path: string; content: Buffer | string }[] = [];
      if (processed) {
        files.push({
          path: `public/photos/${processed.image}`,
          content: processed.mainBuffer,
        });
        files.push({
          path: `public/photos/${processed.thumbnail}`,
          content: processed.thumbBuffer,
        });
      }
      files.push({ path: "content/photos.json", content: photosJson });
      await commitToGitHub(files, `Save photo: ${photo.title}`);
    } else {
      if (processed) {
        await fs.mkdir(PHOTOS_DIR, { recursive: true });
        await fs.writeFile(
          path.join(PHOTOS_DIR, processed.image),
          processed.mainBuffer
        );
        await fs.writeFile(
          path.join(PHOTOS_DIR, processed.thumbnail),
          processed.thumbBuffer
        );
      }
      const tempFile = `${PHOTOS_FILE}.tmp`;
      await fs.writeFile(tempFile, photosJson);
      await fs.rename(tempFile, PHOTOS_FILE);
    }

    revalidatePath("/admin");
    revalidatePath("/admin/photos");
    revalidatePath("/");

    return { success: true };
  } catch (error) {
    if (error instanceof ZodError) {
      return {
        error: error.issues[0]?.message ?? "The photo data is invalid.",
      };
    }
    if (error instanceof Error) {
      return { error: error.message };
    }
    return { error: "Could not save the photo." };
  }
}

export async function reorderPhotosAction(
  orderedSlugs: string[]
): Promise<SaveResult> {
  try {
    await requireSession();
  } catch {
    return { error: "You need to sign in again." };
  }

  if (
    !Array.isArray(orderedSlugs) ||
    orderedSlugs.some((slug) => typeof slug !== "string")
  ) {
    return { error: "The new photo order is invalid." };
  }

  try {
    const photos = await readPhotos();
    if (orderedSlugs.length !== photos.length) {
      return { error: "The photo list changed. Refresh and try again." };
    }

    const bySlug = new Map(photos.map((photo) => [photo.slug, photo]));
    const seen = new Set<string>();

    for (const slug of orderedSlugs) {
      if (!bySlug.has(slug) || seen.has(slug)) {
        return { error: "The photo list changed. Refresh and try again." };
      }
      seen.add(slug);
    }

    const nextPhotos = orderedSlugs.map((slug, index) => {
      const photo = bySlug.get(slug);
      if (!photo) {
        throw new Error("The photo list changed. Refresh and try again.");
      }
      return { ...photo, order: index };
    });

    const photosJson = `${JSON.stringify(nextPhotos, null, 2)}\n`;
    if (process.env.GITHUB_TOKEN) {
      await commitToGitHub(
        [{ path: "content/photos.json", content: photosJson }],
        "Reorder photos"
      );
    } else {
      const tempFile = `${PHOTOS_FILE}.tmp`;
      await fs.writeFile(tempFile, photosJson);
      await fs.rename(tempFile, PHOTOS_FILE);
    }

    revalidatePath("/admin/photos");
    revalidatePath("/");

    return { success: true };
  } catch (error) {
    if (error instanceof Error) {
      return { error: error.message };
    }
    return { error: "Could not reorder the photos." };
  }
}

async function removeFileIfExists(file: string): Promise<void> {
  try {
    await fs.unlink(file);
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: unknown }).code === "ENOENT"
    ) {
      return;
    }
    throw error;
  }
}

export async function deletePhotoAction(slug: string): Promise<SaveResult> {
  try {
    await requireSession();
  } catch {
    return { error: "You need to sign in again." };
  }

  try {
    if (typeof slug !== "string" || slug.trim() === "") {
      return { error: "The photo slug is invalid." };
    }

    const photos = await readPhotos();
    const photo = photos.find((item) => item.slug === slug);
    if (!photo) {
      return { error: "The photo was not found." };
    }

    const nextPhotos = photos.filter((item) => item.slug !== slug);
    const photosJson = `${JSON.stringify(nextPhotos, null, 2)}\n`;
    const imageName = path.basename(photo.image);
    const thumbName = photo.thumbnail ? path.basename(photo.thumbnail) : null;
    const deletedPaths = [
      `public/photos/${imageName}`,
      ...(thumbName ? [`public/photos/${thumbName}`] : []),
    ];

    if (process.env.GITHUB_TOKEN) {
      await commitToGitHub(
        [{ path: "content/photos.json", content: photosJson }],
        `Delete photo: ${photo.title}`,
        deletedPaths
      );
    } else {
      const tempFile = `${PHOTOS_FILE}.tmp`;
      await fs.writeFile(tempFile, photosJson);
      await fs.rename(tempFile, PHOTOS_FILE);

      const filesToRemove = new Set([imageName, thumbName].filter(Boolean));
      for (const file of filesToRemove) {
        if (typeof file !== "string") continue;
        await removeFileIfExists(path.join(PHOTOS_DIR, file));
      }
    }

    revalidatePath("/admin");
    revalidatePath("/admin/photos");
    revalidatePath("/");

    return { success: true };
  } catch (error) {
    if (error instanceof Error) {
      return { error: error.message };
    }
    return { error: "Could not delete the photo." };
  }
}
