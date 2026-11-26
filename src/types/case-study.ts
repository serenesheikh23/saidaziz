import { z } from "zod";

export const CaseStudyImageSchema = z
  .object({
    photoId: z.string().min(1).optional(),
    src: z.string().min(1).optional(),
    alt: z.string().min(1, "Alt text is required"),
    caption: z.string().optional(),
  })
  .refine((image) => Boolean(image.photoId || image.src), {
    message: "Each image needs a photo reference or a source path.",
  });

export const CaseStudySchema = z.object({
  id: z.string().min(1, "ID is required"),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: "Slug must be lowercase letters, numbers, and hyphens",
  }),
  title: z.string().min(1, "Title is required"),
  client: z.string().min(1, "Client is required"),
  year: z.string().min(1, "Year is required"),
  published: z.boolean(),
  featured: z.boolean(),
  heroImage: z.string().min(1, "Hero image is required"),
  summary: z.string().min(1, "Summary is required"),
  brief: z.string().min(1, "Brief is required"),
  approach: z.string().min(1, "Approach is required"),
  feelingIntro: z.string().min(1, "Feeling intro is required"),
  images: z.array(CaseStudyImageSchema),
  pullQuote: z
    .object({
      text: z.string().min(1, "Pull quote text is required"),
      attribution: z.string().min(1, "Pull quote attribution is required"),
    })
    .optional(),
  result: z.string().min(1, "Result is required"),
  clientQuote: z
    .object({
      text: z.string().min(1, "Client quote text is required"),
      name: z.string().min(1, "Client quote name is required"),
      role: z.string().min(1, "Client quote role is required"),
    })
    .optional(),
  tags: z.array(z.string().min(1)),
  seoDescription: z.string().min(1, "SEO description is required"),
});

export type CaseStudyImage = z.infer<typeof CaseStudyImageSchema>;
export type CaseStudy = z.infer<typeof CaseStudySchema>;
