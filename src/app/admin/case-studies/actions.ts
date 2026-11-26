"use server";

import fs from "node:fs/promises";
import * as path from "path";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { ZodError } from "zod";
import { requireSession } from "@/lib/auth";
import { commitToGitHub } from "@/lib/github";
import {
  getCaseStudyPlaceholderFields,
  readCaseStudies,
} from "@/lib/case-studies";
import {
  CaseStudySchema,
  type CaseStudy,
  type CaseStudyImage,
} from "@/types/case-study";

const CASE_STUDIES_FILE = path.join(
  process.cwd(),
  "content",
  "case-studies.json"
);

type ActionResult = { success: true } | { error: string };
type SaveActionResult = { success: true; slug: string } | { error: string };

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseImages(raw: string): CaseStudyImage[] {
  let parsed: unknown;
  try {
    parsed = raw ? JSON.parse(raw) : [];
  } catch {
    throw new Error("The image list is not valid JSON.");
  }
  if (!Array.isArray(parsed)) {
    throw new Error("The image list must be an array.");
  }

  return parsed.map((entry) => {
    if (!isRecord(entry)) {
      throw new Error("Each image must be an object.");
    }

    const photoId =
      typeof entry.photoId === "string" ? entry.photoId.trim() : "";
    const src = typeof entry.src === "string" ? entry.src.trim() : "";
    const alt = typeof entry.alt === "string" ? entry.alt.trim() : "";
    const caption =
      typeof entry.caption === "string" ? entry.caption.trim() : "";

    return {
      ...(photoId ? { photoId } : {}),
      ...(src ? { src } : {}),
      alt,
      ...(caption ? { caption } : {}),
    };
  });
}

function parseTags(raw: string): string[] {
  return raw
    .split(",")
    .map((tag) => tag.trim())
    .filter((tag) => tag !== "");
}

function parsePullQuote(formData: FormData): CaseStudy["pullQuote"] {
  const quoteText = text(formData, "pullQuoteText").trim();
  const attribution = text(formData, "pullQuoteAttribution").trim();
  if (quoteText === "" && attribution === "") return undefined;
  return { text: quoteText, attribution };
}

function parseClientQuote(formData: FormData): CaseStudy["clientQuote"] {
  const quoteText = text(formData, "clientQuoteText").trim();
  const name = text(formData, "clientQuoteName").trim();
  const role = text(formData, "clientQuoteRole").trim();
  if (quoteText === "" && name === "" && role === "") return undefined;
  return { text: quoteText, name, role };
}

async function persistCaseStudies(
  studies: CaseStudy[],
  message: string
): Promise<void> {
  const json = `${JSON.stringify(studies, null, 2)}\n`;

  if (process.env.GITHUB_TOKEN) {
    await commitToGitHub(
      [{ path: "content/case-studies.json", content: json }],
      message
    );
    return;
  }

  const tempFile = `${CASE_STUDIES_FILE}.tmp`;
  await fs.writeFile(tempFile, json);
  await fs.rename(tempFile, CASE_STUDIES_FILE);
}

function revalidateCaseStudies(slug?: string): void {
  revalidatePath("/admin");
  revalidatePath("/admin/case-studies");
  revalidatePath("/work");
  revalidatePath("/");
  if (slug) revalidatePath(`/work/${slug}`);
}

function toError(error: unknown): { error: string } {
  if (error instanceof ZodError) {
    return {
      error: error.issues[0]?.message ?? "The case study is invalid.",
    };
  }
  if (error instanceof Error) {
    return { error: error.message };
  }
  return { error: "Could not save the case study." };
}

export async function saveCaseStudyAction(
  formData: FormData
): Promise<SaveActionResult> {
  try {
    await requireSession();
  } catch {
    return { error: "You need to sign in again." };
  }

  try {
    const studies = readCaseStudies();
    const originalSlug = text(formData, "originalSlug").trim();
    const isEdit = originalSlug !== "";
    const existing = isEdit
      ? studies.find((study) => study.slug === originalSlug)
      : undefined;

    if (isEdit && !existing) {
      return { error: "The case study you are editing no longer exists." };
    }

    const study = CaseStudySchema.parse({
      id: text(formData, "id").trim() || existing?.id || randomUUID(),
      slug: text(formData, "slug").trim(),
      title: text(formData, "title").trim(),
      client: text(formData, "client").trim(),
      year: text(formData, "year").trim(),
      published: ["true", "on"].includes(text(formData, "published")),
      featured: ["true", "on"].includes(text(formData, "featured")),
      heroImage: text(formData, "heroImage").trim(),
      summary: text(formData, "summary").trim(),
      brief: text(formData, "brief").trim(),
      approach: text(formData, "approach").trim(),
      feelingIntro: text(formData, "feelingIntro").trim(),
      images: parseImages(text(formData, "images")),
      pullQuote: parsePullQuote(formData),
      result: text(formData, "result").trim(),
      clientQuote: parseClientQuote(formData),
      tags: parseTags(text(formData, "tags")),
      seoDescription: text(formData, "seoDescription").trim(),
    });

    if (study.published) {
      const placeholders = getCaseStudyPlaceholderFields(study);
      if (placeholders.length > 0) {
        return {
          error: `Cannot publish yet. Replace these placeholders first: ${placeholders.join(
            ", "
          )}.`,
        };
      }
    }

    const conflict = studies.some(
      (item) => item.slug === study.slug && item.slug !== originalSlug
    );
    if (conflict) {
      return { error: "A case study with this slug already exists." };
    }

    const nextStudies = isEdit
      ? studies.map((item) => (item.slug === originalSlug ? study : item))
      : [...studies, study];

    await persistCaseStudies(
      nextStudies,
      `Save case study: ${study.title}`
    );
    revalidateCaseStudies(study.slug);
    if (isEdit && originalSlug !== study.slug) {
      revalidatePath(`/work/${originalSlug}`);
    }

    return { success: true, slug: study.slug };
  } catch (error) {
    return toError(error);
  }
}

export async function setCaseStudyPublishedAction(
  slug: string,
  published: boolean
): Promise<ActionResult> {
  try {
    await requireSession();
  } catch {
    return { error: "You need to sign in again." };
  }

  try {
    if (typeof slug !== "string" || slug.trim() === "") {
      return { error: "The case study slug is invalid." };
    }

    const studies = readCaseStudies();
    const existing = studies.find((study) => study.slug === slug);
    if (!existing) {
      return { error: "The case study was not found." };
    }

    const nextStudy: CaseStudy = { ...existing, published };

    if (published) {
      const placeholders = getCaseStudyPlaceholderFields(nextStudy);
      if (placeholders.length > 0) {
        return {
          error: `Cannot publish yet. Replace these placeholders first: ${placeholders.join(
            ", "
          )}.`,
        };
      }
    }

    const nextStudies = studies.map((study) =>
      study.slug === slug ? nextStudy : study
    );
    await persistCaseStudies(
      nextStudies,
      `${published ? "Publish" : "Unpublish"} case study: ${existing.title}`
    );
    revalidateCaseStudies(existing.slug);

    return { success: true };
  } catch (error) {
    return toError(error);
  }
}

export async function deleteCaseStudyAction(
  slug: string
): Promise<ActionResult> {
  try {
    await requireSession();
  } catch {
    return { error: "You need to sign in again." };
  }

  try {
    if (typeof slug !== "string" || slug.trim() === "") {
      return { error: "The case study slug is invalid." };
    }

    const studies = readCaseStudies();
    const existing = studies.find((study) => study.slug === slug);
    if (!existing) {
      return { error: "The case study was not found." };
    }

    const nextStudies = studies.filter((study) => study.slug !== slug);
    await persistCaseStudies(
      nextStudies,
      `Delete case study: ${existing.title}`
    );
    revalidateCaseStudies(existing.slug);

    return { success: true };
  } catch (error) {
    return toError(error);
  }
}
