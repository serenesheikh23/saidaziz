import fs from "fs";
import path from "path";
import { z } from "zod";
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

/**
 * Journal post block schema
 */
const JournalBlockSchema = z.object({
  type: z.enum(["p", "h2", "quote", "image"]),
  text: z.string().optional(),
  attribution: z.string().optional(),
  photoId: z.string().optional(),
  alt: z.string().optional(),
});

/**
 * Journal post schema
 */
const JournalPostSchema = z.object({
  slug: z.string().min(1, "Slug is required"),
  title: z.string().min(1, "Title is required"),
  date: z.string().min(1, "Date is required"),
  excerpt: z.string().optional(),
  body: z.array(JournalBlockSchema),
  tags: z.array(z.string()).optional(),
  published: z.boolean(),
});

export type JournalPost = z.infer<typeof JournalPostSchema>;

/**
 * Read journal posts from content/journal.json
 */
export function readJournal(): JournalPost[] {
  const raw = fs.readFileSync(path.join(CONTENT_DIR, "journal.json"), "utf8");
  const parsed: unknown[] = JSON.parse(raw);
  return parsed.map((p) => JournalPostSchema.parse(p));
}

/**
 * Find a journal post by slug
 */
export function getJournalPost(slug: string): JournalPost | undefined {
  return readJournal().find((p) => p.slug === slug);
}

/**
 * Get journal posts by published status
 */
export function getPublishedJournalPosts(): JournalPost[] {
  return readJournal().filter((p) => p.published);
}

/**
 * Get journal posts by tag
 */
export function getJournalPostsByTag(tag: string): JournalPost[] {
  return readJournal().filter((p) => p.tags && p.tags.includes(tag));
}

/**
 * Location schema
 */
const LocationSchema = z.object({
  slug: z.string().min(1, "Slug is required"),
  name: z.string().min(1, "Name is required"),
  city: z.string().min(1, "City is required"),
  intro: z.string().optional(),
  story: z.string().optional(),
  photoIds: z.array(z.string()).optional(),
  published: z.boolean(),
  seoDescription: z.string().optional(),
});

export type Location = z.infer<typeof LocationSchema>;

/**
 * Read locations from content/locations.json
 */
export function readLocations(): Location[] {
  const raw = fs.readFileSync(path.join(CONTENT_DIR, "locations.json"), "utf8");
  const parsed: unknown[] = JSON.parse(raw);
  return parsed.map((l) => LocationSchema.parse(l));
}

/**
 * Find a location by slug
 */
export function getLocation(slug: string): Location | undefined {
  return readLocations().find((l) => l.slug === slug);
}

/**
 * Get the first N locations, sorted by order.
 */
export function getFeaturedLocations(count: number): Location[] {
  return readLocations().slice(0, count);
}

/**
 * Get photos filtered by feeling.
 */
export function getPhotosByFeeling(feeling: string): Photo[] {
  return readPhotos().filter((p) => p.feeling === feeling);
}
