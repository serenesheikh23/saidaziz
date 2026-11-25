import { z } from "zod";

/**
 * A URL or an empty string (empty means "no link yet").
 */
const urlOrEmpty = z
  .string()
  .refine((s) => s === "" || /^https?:\/\/.+/.test(s), {
    message: "Must be empty or a valid http(s) URL",
  });

export const PhotoOptionSchema = z.object({
  label: z.string().min(1, "Label is required"),
  size: z.string().min(1, "Size is required"),
  frame: z.string().min(1, "Frame is required"),
  priceAED: z.number().positive("AED price must be positive"),
  priceUSD: z.number().positive("USD price must be positive"),
  paymentLinkAED: urlOrEmpty,
  paymentLinkUSD: urlOrEmpty,
});

export const PhotoSchema = z.object({
  title: z.string().min(1, "Title is required"),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: "Slug must be lowercase letters, numbers, and hyphens",
  }),
  collection: z.string().min(1, "Collection is required"),
  image: z.string().min(1, "Image filename is required"),
  alt: z.string().min(1, "Alt text is required"),
  width: z.number().positive("Width must be positive"),
  height: z.number().positive("Height must be positive"),
  description: z.string(),
  forSale: z.boolean(),
  order: z.number().int(),
  options: z.array(PhotoOptionSchema),
  thumbnail: z.string().optional(),
  blurDataUrl: z.string().optional(),
});

export const CollectionSchema = z.object({
  title: z.string().min(1, "Title is required"),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: "Slug must be lowercase letters, numbers, and hyphens",
  }),
  description: z.string(),
  coverPhoto: z.string().min(1, "Cover photo is required"),
  order: z.number().int(),
});

export const SiteSchema = z.object({
  siteTitle: z.string().min(1, "Site title is required"),
  tagline: z.string(),
  aboutText: z.string(),
  policiesText: z.string().default(""),
  contactEmail: z.string().email("Invalid email"),
  socialLinks: z.object({
    instagram: urlOrEmpty,
    x: urlOrEmpty.default(""),
    behance: urlOrEmpty,
    website: urlOrEmpty,
  }),
  heroPhoto: z.string().min(1, "Hero photo is required"),
});

export type PhotoOption = z.infer<typeof PhotoOptionSchema>;
export type Photo = z.infer<typeof PhotoSchema>;
export type Collection = z.infer<typeof CollectionSchema>;
export type Site = z.infer<typeof SiteSchema>;