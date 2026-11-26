import fs from "fs";
import * as path from "path";
import { readPhotos } from "@/lib/content";
import { isPlaceholder } from "@/lib/placeholder";
import {
  CaseStudySchema,
  type CaseStudy,
  type CaseStudyImage,
} from "@/types/case-study";
import type { Photo } from "@/types/content";

const CASE_STUDIES_FILE = path.join(
  process.cwd(),
  "content",
  "case-studies.json"
);

/**
 * Read every case study from content/case-studies.json.
 */
export function readCaseStudies(): CaseStudy[] {
  const raw = fs.readFileSync(CASE_STUDIES_FILE, "utf8");
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    throw new Error("content/case-studies.json must contain an array.");
  }
  return parsed.map((entry) => CaseStudySchema.parse(entry));
}

/**
 * Find one case study by slug.
 */
export function getCaseStudy(slug: string): CaseStudy | undefined {
  return readCaseStudies().find((study) => study.slug === slug);
}

/**
 * A path is treated as a placeholder when it uses the placeholder marker or
 * when the file itself is one of the generated placeholder assets.
 */
export function isPlaceholderImage(value: string | undefined): boolean {
  if (!value || value.trim() === "") return true;
  if (isPlaceholder(value)) return true;
  const basename = value.split("/").pop() ?? value;
  return basename.toLowerCase().startsWith("placeholder-");
}

export interface ResolvedCaseStudyImage {
  src: string;
  alt: string;
  caption?: string;
  photoSlug?: string;
  title: string;
  isPlaceholder: boolean;
}

function resolveImage(
  image: CaseStudyImage,
  index: number,
  photosBySlug: Map<string, Photo>
): ResolvedCaseStudyImage {
  const customSrc =
    image.src && image.src.trim() !== "" ? image.src : undefined;
  const photo = image.photoId ? photosBySlug.get(image.photoId) : undefined;
  const src = customSrc ?? (photo ? `/photos/${photo.image}` : "");
  const alt = image.alt.trim() !== "" ? image.alt : (photo?.alt ?? "");
  const caption = image.caption;
  const title =
    caption && !isPlaceholder(caption)
      ? caption
      : (photo?.title ?? `Image ${index + 1}`);

  return {
    src,
    alt,
    ...(caption ? { caption } : {}),
    ...(photo && !customSrc ? { photoSlug: photo.slug } : {}),
    title,
    isPlaceholder:
      isPlaceholderImage(src) ||
      isPlaceholder(alt) ||
      (caption ? isPlaceholder(caption) : false),
  };
}

/**
 * Resolve a case study's images, looking up any photoId references in
 * content/photos.json so photos never have to be uploaded twice.
 */
export function resolveCaseStudyImages(
  study: CaseStudy
): ResolvedCaseStudyImage[] {
  const photosBySlug = new Map(
    readPhotos().map((photo) => [photo.slug, photo])
  );
  return study.images.map((image, index) =>
    resolveImage(image, index, photosBySlug)
  );
}

export interface CaseStudyHero {
  src: string;
  alt: string;
  isPlaceholder: boolean;
}

/**
 * Resolve the hero image. The model stores a path; alt text is derived from
 * the known title and client rather than inventing a description.
 */
export function getCaseStudyHero(study: CaseStudy): CaseStudyHero {
  return {
    src: study.heroImage,
    alt: `${study.title}, ${study.client}`,
    isPlaceholder: isPlaceholderImage(study.heroImage),
  };
}

/**
 * Human-readable list of required fields that are still placeholders.
 * Used by the admin to block publishing and by the public routes to decide
 * whether a study is ready to be seen.
 */
export function getCaseStudyPlaceholderFields(study: CaseStudy): string[] {
  const fields: string[] = [];

  const required: Array<[string, string]> = [
    ["Title", study.title],
    ["Client", study.client],
    ["Year", study.year],
    ["Summary", study.summary],
    ["Brief", study.brief],
    ["Approach", study.approach],
    ["Feeling intro", study.feelingIntro],
    ["Result", study.result],
    ["SEO description", study.seoDescription],
  ];

  for (const [label, value] of required) {
    if (isPlaceholder(value)) fields.push(label);
  }

  if (isPlaceholderImage(study.heroImage)) fields.push("Hero image");
  if (study.images.length === 0) fields.push("Images");

  const photosBySlug = new Map(
    readPhotos().map((photo) => [photo.slug, photo])
  );

  study.images.forEach((image, index) => {
    const label = `Image ${index + 1}`;
    const photo = image.photoId ? photosBySlug.get(image.photoId) : undefined;
    const src =
      image.src && image.src.trim() !== ""
        ? image.src
        : photo
          ? `/photos/${photo.image}`
          : "";

    if (image.photoId && !photo && !image.src) {
      fields.push(`${label} photo reference`);
    } else if (!src) {
      fields.push(`${label} source`);
    }
    if (src && isPlaceholderImage(src)) fields.push(`${label} image`);
    if (image.alt.trim() === "" || isPlaceholder(image.alt)) {
      fields.push(`${label} alt text`);
    }
    if (image.caption !== undefined && isPlaceholder(image.caption)) {
      fields.push(`${label} caption`);
    }
  });

  if (study.pullQuote) {
    if (isPlaceholder(study.pullQuote.text)) fields.push("Pull quote text");
    if (isPlaceholder(study.pullQuote.attribution)) {
      fields.push("Pull quote attribution");
    }
  }

  if (study.clientQuote) {
    if (isPlaceholder(study.clientQuote.text)) fields.push("Client quote text");
    if (isPlaceholder(study.clientQuote.name)) fields.push("Client quote name");
    if (isPlaceholder(study.clientQuote.role)) fields.push("Client quote role");
  }

  if (study.tags.some((tag) => isPlaceholder(tag))) fields.push("Tags");

  return Array.from(new Set(fields));
}

export function isCaseStudyPlaceholderHeavy(study: CaseStudy): boolean {
  return getCaseStudyPlaceholderFields(study).length > 0;
}

/**
 * A study is visible in production only when it is published and no required
 * field is still a placeholder.
 */
export function isCaseStudyVisible(study: CaseStudy): boolean {
  return study.published && !isCaseStudyPlaceholderHeavy(study);
}

export function getVisibleCaseStudies(): CaseStudy[] {
  return readCaseStudies().filter(isCaseStudyVisible);
}

/**
 * The first visible study marked featured, falling back to the first visible
 * study. Returns undefined when nothing is published, which lets the homepage
 * keep its previous placeholder behaviour.
 */
export function getFeaturedCaseStudy(): CaseStudy | undefined {
  const visible = getVisibleCaseStudies();
  return visible.find((study) => study.featured) ?? visible[0];
}
