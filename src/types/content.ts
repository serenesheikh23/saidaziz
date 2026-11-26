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

export const FeelingSchema = z.enum(["Quiet", "Joyful", "Electric", "Tender", "Proud"]);

export type Feeling = z.infer<typeof FeelingSchema>;

export const PhotoSchema = z.object({
  title: z.string().min(1, "Title is required"),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: "Slug must be lowercase letters, numbers, and hyphens",
  }),
  collection: z.string().min(1, "Collection is required"),
  image: z.string().min(1, "Image filename is required"),
  alt: z.string().optional(),
  width: z.number().positive("Width must be positive"),
  height: z.number().positive("Height must be positive"),
  description: z.string(),
  forSale: z.boolean(),
  order: z.number().int(),
  options: z.array(PhotoOptionSchema),
  feeling: FeelingSchema.optional(),
  moment: z.string().optional(),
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

export const WhatIDoTileSchema = z.object({
  title: z.string().min(1, "Title is required"),
  feeling: z.string().min(1, "Feeling is required"),
  collectionSlug: z.string().min(1, "Collection slug is required"),
  image: z.string().min(1, "Image is required"),
});

export const WhatIDoSectionSchema = z.object({
  title: z.string().min(1, "Title is required"),
  tiles: z.array(WhatIDoTileSchema),
});

export const FeaturedStorySectionSchema = z.object({
  title: z.string().min(1, "Title is required"),
  summary: z.string().min(1, "Summary is required"),
  image: z.string().min(1, "Image is required"),
  readMoreUrl: z.string().url("Must be a valid URL").optional(),
});

export const HowItWorksStepSchema = z.object({
  title: z.string().min(1, "Title is required"),
  copy: z.string().min(1, "Copy is required"),
});

export const HowItWorksSectionSchema = z.object({
  title: z.string().min(1, "Title is required"),
  steps: z.array(HowItWorksStepSchema),
});

export const CredibilityStripSectionSchema = z.object({
  credentials: z.array(z.string().min(1, "Credential is required")),
  featuredWith: z.array(z.string().min(1, "Featured with is required")),
});

export const TestimonialSchema = z.object({
  quote: z.string().min(1, "Quote is required"),
  name: z.string().min(1, "Name is required"),
  context: z.string().min(1, "Context is required"),
});

export const TestimonialsSectionSchema = z.object({
  quotes: z.array(TestimonialSchema),
});

export const FinalCTASectionSchema = z.object({
  headline: z.string().min(1, "Headline is required"),
  buttonText: z.string().min(1, "Button text is required"),
  buttonUrl: z.string().url("Must be a valid URL"),
  responseTimeText: z.string().min(1, "Response time text is required"),
});

export const AboutPageContentSchema = z.object({
  openingBelief: z.string().min(1, "Opening belief is required"),
  originStory: z.string().min(1, "Origin story is required"),
  unexpectedCombination: z.string().min(1, "Unexpected combination is required"),
  personalDetail: z.string().min(1, "Personal detail is required"),
  workInActionImage: z.string().min(1, "Work in action image is required"),
  softClose: z.string().min(1, "Soft close is required"),
  ctaButtonUrl: z.string().url("Must be a valid URL"),
});

export const SiteCopySchema = z.object({
  whatIDo: WhatIDoSectionSchema,
  featuredStory: FeaturedStorySectionSchema,
  howItWorks: HowItWorksSectionSchema,
  credibilityStrip: CredibilityStripSectionSchema,
  testimonials: TestimonialsSectionSchema,
  finalCTA: FinalCTASectionSchema,
  about: AboutPageContentSchema,
});

export type WhatIDoTile = z.infer<typeof WhatIDoTileSchema>;
export type WhatIDoSection = z.infer<typeof WhatIDoSectionSchema>;
export type FeaturedStorySection = z.infer<typeof FeaturedStorySectionSchema>;
export type HowItWorksStep = z.infer<typeof HowItWorksStepSchema>;
export type HowItWorksSection = z.infer<typeof HowItWorksSectionSchema>;
export type CredibilityStripSection = z.infer<typeof CredibilityStripSectionSchema>;
export type Testimonial = z.infer<typeof TestimonialSchema>;
export type TestimonialsSection = z.infer<typeof TestimonialsSectionSchema>;
export type FinalCTASection = z.infer<typeof FinalCTASectionSchema>;
export type AboutPageContent = z.infer<typeof AboutPageContentSchema>;
export type SiteCopy = z.infer<typeof SiteCopySchema>;

export type PhotoOption = z.infer<typeof PhotoOptionSchema>;
export type Photo = z.infer<typeof PhotoSchema>;
export type Collection = z.infer<typeof CollectionSchema>;
export type Site = z.infer<typeof SiteSchema>;