"use server";

import fs from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { ZodError } from "zod";
import { requireSession } from "@/lib/auth";
import { commitToGitHub } from "@/lib/github";
import {
  CollectionSchema,
  PhotoSchema,
  type Collection,
  type Photo,
} from "@/types/content";

const COLLECTIONS_FILE = path.join(
  process.cwd(),
  "content",
  "collections.json"
);
const PHOTOS_FILE = path.join(process.cwd(), "content", "photos.json");

type ActionResult = { success: true } | { error: string };

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

async function readCollections(): Promise<Collection[]> {
  const raw = await fs.readFile(COLLECTIONS_FILE, "utf8");
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    throw new Error("content/collections.json must contain an array.");
  }
  return parsed.map((entry) => CollectionSchema.parse(entry));
}

async function readPhotos(): Promise<Photo[]> {
  const raw = await fs.readFile(PHOTOS_FILE, "utf8");
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    throw new Error("content/photos.json must contain an array.");
  }
  return parsed.map((entry) => PhotoSchema.parse(entry));
}

async function writeJson(file: string, data: unknown): Promise<void> {
  const tempFile = `${file}.tmp`;
  await fs.writeFile(tempFile, `${JSON.stringify(data, null, 2)}\n`);
  await fs.rename(tempFile, file);
}

async function persistCollections(
  collections: Collection[],
  message: string
): Promise<void> {
  const json = `${JSON.stringify(collections, null, 2)}\n`;
  if (process.env.GITHUB_TOKEN) {
    await commitToGitHub(
      [{ path: "content/collections.json", content: json }],
      message
    );
    return;
  }
  await writeJson(COLLECTIONS_FILE, collections);
}

function revalidateCollections(): void {
  revalidatePath("/admin");
  revalidatePath("/admin/collections");
  revalidatePath("/");
}

function toError(error: unknown): ActionResult {
  if (error instanceof ZodError) {
    return { error: error.issues[0]?.message ?? "The collection is invalid." };
  }
  if (error instanceof Error) {
    return { error: error.message };
  }
  return { error: "Could not save the collection." };
}

export async function saveCollectionAction(
  formData: FormData
): Promise<ActionResult> {
  try {
    await requireSession();
  } catch {
    return { error: "You need to sign in again." };
  }

  try {
    const collections = await readCollections();
    const originalSlug = text(formData, "originalSlug").trim();
    const isEdit = originalSlug !== "";
    const existing = isEdit
      ? collections.find((collection) => collection.slug === originalSlug)
      : undefined;

    if (isEdit && !existing) {
      return { error: "The collection you are editing no longer exists." };
    }

    const rawOrder = text(formData, "order").trim();
    const parsedOrder = Number(rawOrder);
    const nextOrder =
      collections.reduce((max, collection) => Math.max(max, collection.order), -1) +
      1;
    const order =
      rawOrder !== "" && Number.isInteger(parsedOrder)
        ? parsedOrder
        : existing?.order ?? nextOrder;

    const collection = CollectionSchema.parse({
      title: text(formData, "title").trim(),
      slug: text(formData, "slug").trim(),
      description: text(formData, "description").trim(),
      coverPhoto: text(formData, "coverPhoto").trim(),
      order,
    });

    const conflict = collections.some(
      (item) => item.slug === collection.slug && item.slug !== originalSlug
    );
    if (conflict) {
      return { error: "A collection with this slug already exists." };
    }

    const nextCollections = isEdit
      ? collections.map((item) =>
          item.slug === originalSlug ? collection : item
        )
      : [...collections, collection];

    await persistCollections(
      nextCollections,
      `Save collection: ${collection.title}`
    );
    revalidateCollections();

    return { success: true };
  } catch (error) {
    return toError(error);
  }
}

export async function deleteCollectionAction(
  slug: string
): Promise<ActionResult> {
  try {
    await requireSession();
  } catch {
    return { error: "You need to sign in again." };
  }

  try {
    if (typeof slug !== "string" || slug.trim() === "") {
      return { error: "The collection slug is invalid." };
    }

    const [collections, photos] = await Promise.all([
      readCollections(),
      readPhotos(),
    ]);

    if (photos.some((photo) => photo.collection === slug)) {
      return { error: "Cannot delete: collection has photos." };
    }

    const nextCollections = collections.filter((item) => item.slug !== slug);
    if (nextCollections.length === collections.length) {
      return { error: "The collection was not found." };
    }

    await persistCollections(
      nextCollections,
      `Delete collection: ${slug}`
    );
    revalidateCollections();

    return { success: true };
  } catch (error) {
    return toError(error);
  }
}

export async function reorderCollectionsAction(
  orderedSlugs: string[]
): Promise<ActionResult> {
  try {
    await requireSession();
  } catch {
    return { error: "You need to sign in again." };
  }

  if (
    !Array.isArray(orderedSlugs) ||
    orderedSlugs.some((slug) => typeof slug !== "string")
  ) {
    return { error: "The new collection order is invalid." };
  }

  try {
    const collections = await readCollections();
    if (orderedSlugs.length !== collections.length) {
      return { error: "The collection list changed. Refresh and try again." };
    }

    const bySlug = new Map(
      collections.map((collection) => [collection.slug, collection])
    );
    const seen = new Set<string>();

    for (const slug of orderedSlugs) {
      if (!bySlug.has(slug) || seen.has(slug)) {
        return { error: "The collection list changed. Refresh and try again." };
      }
      seen.add(slug);
    }

    const nextCollections = orderedSlugs.map((slug, index) => {
      const collection = bySlug.get(slug);
      if (!collection) {
        throw new Error("The collection list changed. Refresh and try again.");
      }
      return { ...collection, order: index };
    });

    await persistCollections(nextCollections, "Reorder collections");
    revalidateCollections();

    return { success: true };
  } catch (error) {
    return toError(error);
  }
}
