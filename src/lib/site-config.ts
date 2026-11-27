import photos from "../../content/photos.json";

const firstPhoto = photos[0];

/**
 * TODO: Said should choose the final hero image.
 * Defaults to the imageSrc of the first photo in content/photos.json.
 */
export const HERO_IMAGE = firstPhoto
  ? `/photos/${firstPhoto.image}`
  : "/photos/placeholder-01.jpg";

export const HERO_IMAGE_ALT = firstPhoto?.alt ?? "Photograph by Said Aziz";

export const FEELINGS = [
  { id: "Quiet", label: "Quiet", description: "Peaceful and contemplative moments" },
  { id: "Joyful", label: "Joyful", description: "Bright, lively, and uplifting scenes" },
  { id: "Electric", label: "Electric", description: "High-energy, electric atmosphere" },
  { id: "Tender", label: "Tender", description: "Gentle, intimate, and heartfelt moments" },
  { id: "Proud", label: "Proud", description: "Strong, dignified, and triumphant feeling" },
] as const;

export type Feeling = typeof FEELINGS[number]["id"];

export const RESPONSE_TIME_TEXT = "24 hours";

export const GOOGLE_REVIEW_URL = process.env.NEXT_PUBLIC_GOOGLE_REVIEW_URL ?? "";
export const GOOGLE_BUSINESS_URL = process.env.NEXT_PUBLIC_GOOGLE_BUSINESS_URL ?? "";

export const QUOTE_RESPONSE_TEXT = `No obligation. Said replies personally within ${RESPONSE_TIME_TEXT}.`;

/**
 * Hero images for the cinematic crossfade hero.
 * Defaults to the existing HERO_IMAGE so nothing changes until Said adds more.
 */
export const HERO_IMAGES: string[] = [
  HERO_IMAGE,
  ...photos
    .filter((p) => p.collection === "coastal")
    .slice(1, 4)
    .map((p) => `/photos/${p.image}`),
].slice(0, 4);

/**
 * Featured photo IDs for the mobile reel — first photo of each collection,
 * deduplicated. Said can reorder or extend in production.
 */
export const FEATURED_PHOTO_IDS: string[] = [
  firstPhoto?.slug ?? "",
  ...photos
    .reduce((acc, p) => {
      if (!acc.includes(p.collection)) {
        acc.push(p.collection);
      }
      return acc;
    }, [] as string[])
    .slice(1)
    .map((collection) => {
      const firstInCol = photos.find((p) => p.collection === collection);
      return firstInCol?.slug ?? "";
    })
    .filter((slug): slug is string => slug !== ""),
].slice(0, 8);
