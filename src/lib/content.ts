import fs from "node:fs";
import path from "node:path";
import {
  SiteSchema,
  CollectionSchema,
  PhotoSchema,
  type Site,
  type Collection,
  type Photo,
} from "@/types/content";

const CONTENT_DIR = path.join(process.cwd(), "content");

/**
 * Read site config from content/site.json
 */
export function readSite(): Site {
  const raw = fs.readFileSync(path.join(CONTENT_DIR, "site.json"), "utf8");
  return SiteSchema.parse(JSON.parse(raw));
}

/**
 * Read collections from content/collections.json
 */
export function readCollections(): Collection[] {
  const raw = fs.readFileSync(path.join(CONTENT_DIR, "collections.json"), "utf8");
  const parsed: unknown[] = JSON.parse(raw);
  return parsed.map((c) => CollectionSchema.parse(c));
}

/**
 * Read photos from content/photos.json
 */
export function readPhotos(): Photo[] {
  const raw = fs.readFileSync(path.join(CONTENT_DIR, "photos.json"), "utf8");
  const parsed: unknown[] = JSON.parse(raw);
  return parsed.map((p) => PhotoSchema.parse(p));
}

/**
 * Find a collection by slug
 */
export function getCollection(slug: string): Collection | undefined {
  return readCollections().find((c) => c.slug === slug);
}

/**
 * Find a photo by slug
 */
export function getPhoto(slug: string): Photo | undefined {
  return readPhotos().find((p) => p.slug === slug);
}

/**
 * Get photos belonging to a collection slug, sorted by order.
 */
export function getPhotosByCollection(slug: string): Photo[] {
  return readPhotos()
    .filter((p) => p.collection === slug)
    .sort((a, b) => a.order - b.order);
}

/**
 * The first N photos, across all collections, sorted by order.
 */
export function getFeaturedPhotos(count: number): Photo[] {
  return [...readPhotos()]
    .sort((a, b) => a.order - b.order)
    .slice(0, count);
}