"use server";

import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import * as path from "path";
import { revalidatePath } from "next/cache";
import { ZodError } from "zod";
import { requireSession } from "@/lib/auth";
import { FeelingSchema, PhotoSchema, type Photo, type Feeling } from "@/types/content";
import { commitToGitHub } from "@/lib/github";

const PHOTOS_FILE = path.join(process.cwd(), "content", "photos.json");

type UpdateResult = { success: true } | { error: string };

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

async function readPhotos(): Promise<Photo[]> {
  const raw = await fs.readFile(PHOTOS_FILE, "utf8");
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    throw new Error("content/photos.json must contain an array.");
  }
  return parsed.map((entry) => PhotoSchema.parse(entry));
}

export async function updatePhotoFeelingAction(
  slug: string,
  feeling: string,
  moment: string
): Promise<UpdateResult> {
  try {
    await requireSession();
  } catch {
    return { error: "You need to sign in again." };
  }

  try {
    const photos = await readPhotos();
    const existing = photos.find((photo) => photo.slug === slug);

    if (!existing) {
      return { error: "The photo was not found." };
    }

    const isValidFeeling = FeelingSchema.safeParse(feeling);
    if (!isValidFeeling.success) {
      return { error: "Invalid feeling selected." };
    }

    const updated: Photo = {
      ...existing,
      feeling: feeling as Feeling,
      moment: moment.trim().length > 0 ? moment.trim() : undefined,
    };

    const feelingValidation = PhotoSchema.safeParse(updated);
    if (!feelingValidation.success) {
      return { error: "The photo data is invalid." };
    }

    const nextPhotos = photos.map((item) =>
      item.slug === slug ? updated : item
    );
    const photosJson = `${JSON.stringify(nextPhotos, null, 2)}\n`;

    if (process.env.GITHUB_TOKEN) {
      await commitToGitHub(
        [{ path: "content/photos.json", content: photosJson }],
        `Tag photo: ${updated.title}`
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
    if (error instanceof ZodError) {
      return { error: error.issues[0]?.message ?? "The photo data is invalid." };
    }
    if (error instanceof Error) {
      return { error: error.message };
    }
    return { error: "Could not update the photo." };
  }
}