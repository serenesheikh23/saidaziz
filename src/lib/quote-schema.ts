import { z } from "zod";

export const PROJECT_TYPES = [
  "Event",
  "Portrait",
  "Editorial",
  "Community / Cultural celebration",
  "Something else",
] as const;

export const GROUP_SIZES = [
  "Just a few (1-10)",
  "A small group (11-50)",
  "A larger gathering (51-150)",
  "150+",
  "Not applicable",
] as const;

export const INVESTMENT_LEVELS = [
  "$500 – $1,000",
  "$1,000 – $2,500",
  "$2,500+",
  "I'd like guidance",
] as const;

export type ProjectType = (typeof PROJECT_TYPES)[number];
export type GroupSize = (typeof GROUP_SIZES)[number];
export type InvestmentLevel = (typeof INVESTMENT_LEVELS)[number];

export type QuoteDraft = {
  projectType: string;
  eventDate: string;
  flexible: boolean;
  location: string;
  groupSize: string;
  feeling: string;
  investment: string;
  name: string;
  email: string;
  phone: string;
  notes: string;
  photoSlug: string;
  photoTitle: string;
};

export type QuoteActionState = {
  success: boolean;
  firstName?: string;
  error?: string;
};

const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

function cleanText(value: string): string {
  return value.replace(CONTROL_CHARS, "").trim();
}

function optionalText(max: number, message: string) {
  return z.preprocess(
    (value) => {
      if (typeof value !== "string") return value;
      const cleaned = cleanText(value);
      return cleaned === "" ? undefined : cleaned;
    },
    z.string().max(max, message).optional()
  );
}

function requiredText(min: number, max: number, message: string) {
  return z.preprocess(
    (value) => (typeof value === "string" ? cleanText(value) : value),
    z.string().min(min, message).max(max, message)
  );
}

const emailField = z.preprocess(
  (value) => (typeof value === "string" ? cleanText(value) : value),
  z
    .string()
    .email("Please enter a valid email address.")
    .max(200, "Email is too long.")
);

const dateField = z.preprocess(
  (value) => {
    if (typeof value !== "string") return value;
    const cleaned = cleanText(value);
    return cleaned === "" ? undefined : cleaned;
  },
  z.string().max(10, "Please choose a valid date.").optional()
);

function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

export const quoteSchema = z
  .object({
    projectType: z.enum(PROJECT_TYPES, {
      error: "Please choose what we're capturing.",
    }),
    eventDate: dateField,
    flexible: z.boolean(),
    location: optionalText(200, "Location is too long."),
    groupSize: z.enum(GROUP_SIZES, {
      error: "Please choose a group size.",
    }),
    feeling: optionalText(1000, "Please keep this under 1000 characters."),
    investment: z.enum(INVESTMENT_LEVELS, {
      error: "Please choose an investment level.",
    }),
    name: requiredText(2, 120, "Please enter your name."),
    email: emailField,
    phone: optionalText(40, "Phone number is too long."),
    notes: optionalText(2000, "Please keep this under 2000 characters."),
    photoSlug: optionalText(200, "Photo reference is too long."),
    photoTitle: optionalText(200, "Photo reference is too long."),
  })
  .superRefine((data, ctx) => {
    if (data.flexible) return;

    if (!data.eventDate) {
      ctx.addIssue({
        code: "custom",
        path: ["eventDate"],
        message: "Please choose a date, or mark it as flexible.",
      });
      return;
    }

    if (!isValidIsoDate(data.eventDate)) {
      ctx.addIssue({
        code: "custom",
        path: ["eventDate"],
        message: "Please choose a valid date.",
      });
    }
  });

export type QuoteData = z.infer<typeof quoteSchema>;

const STEP_FIELDS: readonly (readonly string[])[] = [
  ["projectType"],
  ["eventDate", "flexible"],
  ["location"],
  ["groupSize"],
  ["feeling"],
  ["investment"],
  ["name", "email", "phone", "notes"],
];

export const QUOTE_STEP_COUNT = STEP_FIELDS.length;

export function validateQuoteStep(
  step: number,
  values: QuoteDraft
): Record<string, string> {
  const fields = STEP_FIELDS[step - 1] ?? [];
  const result = quoteSchema.safeParse(values);

  if (result.success) return {};

  const errors: Record<string, string> = {};

  for (const issue of result.error.issues) {
    const field = issue.path[0];
    if (
      typeof field === "string" &&
      fields.includes(field) &&
      !errors[field]
    ) {
      errors[field] = issue.message;
    }
  }

  return errors;
}
