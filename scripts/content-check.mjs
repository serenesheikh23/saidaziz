import fs from "node:fs";
import path from "node:path";
import { z } from "zod";

const CONTENT_DIR = path.resolve("content");
const PUBLIC_PHOTOS_DIR = path.resolve("public/photos");

const errors = [];

function fail(file, message) {
  errors.push({ file, message });
}

// --- Schemas (mirrors src/types/content.ts) ---
const urlOrEmpty = z.string().refine((s) => s === "" || /^https?:\/\/.+/.test(s), {
  message: "Must be empty or a valid http(s) URL",
});

const SiteSchema = z.object({
  siteTitle: z.string().min(1),
  tagline: z.string(),
  aboutText: z.string(),
  contactEmail: z.string().email(),
  socialLinks: z.object({
    instagram: urlOrEmpty,
    behance: urlOrEmpty,
    website: urlOrEmpty,
  }),
  heroPhoto: z.string().min(1),
});

const CollectionSchema = z.object({
  title: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase words separated by hyphens"),
  description: z.string(),
  coverPhoto: z.string().min(1),
  order: z.number().int(),
});

const PhotoOptionSchema = z.object({
  label: z.string().min(1),
  size: z.string().min(1),
  frame: z.string().min(1),
  priceAED: z.number().positive("Price must be greater than zero"),
  priceUSD: z.number().positive("Price must be greater than zero"),
  paymentLinkAED: urlOrEmpty,
  paymentLinkUSD: urlOrEmpty,
});

const PhotoSchema = z.object({
  title: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase words separated by hyphens"),
  collection: z.string().min(1),
  image: z.string().min(1),
  alt: z.string().min(1),
  width: z.number().positive(),
  height: z.number().positive(),
  description: z.string(),
  forSale: z.boolean(),
  order: z.number().int(),
  options: z.array(PhotoOptionSchema),
  thumbnail: z.string().optional(),
  blurDataUrl: z.string().optional(),
});

// --- Load and validate ---
function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, file), "utf8"));
  } catch (err) {
    fail(file, `Could not read valid JSON (${err.message})`);
    return null;
  }
}

function validate(name, data, schema) {
  if (data === null) return;
  const result = schema.safeParse(data);
  if (!result.success) {
    for (const issue of result.error.issues) {
      const pathLabel = issue.path.length ? issue.path.join(".") : "(root)";
      fail(name, `${pathLabel}: ${issue.message}`);
    }
    console.log(`  ✗ ${name}`);
    return false;
  }
  console.log(`  ✓ ${name}`);
  return true;
}

console.log("Validating content files:");
const siteData = readJson("site.json");
const collectionsData = readJson("collections.json");
const photosData = readJson("photos.json");

validate("site.json", siteData, SiteSchema);
validate("collections.json", collectionsData, z.array(CollectionSchema));
validate("photos.json", photosData, z.array(PhotoSchema));

if (!Array.isArray(collectionsData) || !Array.isArray(photosData)) {
  console.error("\ncontent:check failed — could not read the collections/photos arrays.");
  process.exit(1);
}

// --- Unique slugs (per namespace) ---
console.log("\nChecking unique slugs:");
const photoSlugs = new Set();
for (const photo of photosData) {
  if (photoSlugs.has(photo.slug)) fail("photos.json", `Duplicate photo slug "${photo.slug}"`);
  photoSlugs.add(photo.slug);
}
const collectionSlugs = new Set();
for (const collection of collectionsData) {
  if (collectionSlugs.has(collection.slug)) fail("collections.json", `Duplicate collection slug "${collection.slug}"`);
  collectionSlugs.add(collection.slug);
}
console.log(`  ✓ ${photoSlugs.size} photo slugs, ${collectionSlugs.size} collection slugs`);

// --- References ---
console.log("\nChecking references:");
for (const photo of photosData) {
  if (!collectionSlugs.has(photo.collection)) {
    fail("photos.json", `Photo "${photo.slug}" points at unknown collection "${photo.collection}"`);
  }
}
for (const collection of collectionsData) {
  if (!photoSlugs.has(collection.coverPhoto)) {
    fail("collections.json", `Collection "${collection.slug}" coverPhoto "${collection.coverPhoto}" is not a photo slug`);
  }
}
if (siteData && !photoSlugs.has(siteData.heroPhoto)) {
  fail("site.json", `heroPhoto "${siteData.heroPhoto}" is not a photo slug`);
}
console.log("  ✓ collection / cover / hero references resolve");

// --- Image files exist ---
console.log("\nChecking image files:");
let imageFiles = [];
try {
  imageFiles = fs.readdirSync(PUBLIC_PHOTOS_DIR);
} catch {
  fail("public/photos", "Directory public/photos does not exist — run `npm run placeholders:generate`");
}
const known = new Set(imageFiles);
for (const photo of photosData) {
  if (!known.has(photo.image)) {
    fail("photos.json", `Missing image file public/photos/${photo.image} (photo "${photo.slug}")`);
  }
  if (photo.thumbnail && !known.has(photo.thumbnail)) {
    fail("photos.json", `Missing thumbnail file public/photos/${photo.thumbnail} (photo "${photo.slug}")`);
  }
}
console.log(`  ✓ checked ${photosData.length} photos against ${imageFiles.length} files`);

// --- Prices are positive ---
console.log("\nChecking prices:");
for (const photo of photosData) {
  if (photo.forSale && photo.options.length === 0) {
    fail("photos.json", `Photo "${photo.slug}" is for sale but has no product options`);
  }
  for (const option of photo.options) {
    if (!(option.priceAED > 0) || !(option.priceUSD > 0)) {
      fail("photos.json", `Photo "${photo.slug}" option "${option.label}" has a non-positive price`);
    }
  }
}
console.log("  ✓ all prices are positive");

// --- Payment links ---
console.log("\nChecking payment links:");
for (const photo of photosData) {
  for (const option of photo.options) {
    for (const key of ["paymentLinkAED", "paymentLinkUSD"]) {
      const value = option[key];
      if (value !== "" && !/^https?:\/\/.+/.test(value)) {
        fail("photos.json", `Photo "${photo.slug}" option "${option.label}" has an invalid ${key}`);
      }
    }
  }
}
console.log("  ✓ all payment links are valid URLs or empty");

// --- Summary ---
console.log("\n=== content:check summary ===");
if (errors.length === 0) {
  console.log("All checks passed.");
  process.exit(0);
}
console.log(`${errors.length} problem(s) found:`);
for (const { file, message } of errors) {
  console.log(`  - [${file}] ${message}`);
}
process.exit(1);
