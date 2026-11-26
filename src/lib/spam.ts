import { z } from "zod";

/**
 * Honeypot field name - must remain empty for the form to pass.
 * Bots typically auto-fill hidden fields; real users won't.
 */
export const HONEYPOT_FIELD = "website";

/**
 * Validate form data for the guide lead magnet.
 * Returns an object with `success` boolean and either `data` or `errors`.
 */
export function validateGuideForm(
  data: Record<string, unknown>
): { success: true; data: GuideFormData } | { success: false; errors: string } {
  // Honeypot: if the hidden field is filled, reject
  if (typeof data[HONEYPOT_FIELD] === "string" && data[HONEYPOT_FIELD].trim() !== "") {
    return { success: false, errors: "Spam detected." };
  }

  const schema = z.object({
    firstName: z
      .string()
      .min(1, "First name is required")
      .max(100, "First name is too long")
      .regex(/^[a-zA-ZÀ-ÿ'-]+$/, "Please enter a valid name"),
    email: z.string().email("Please enter a valid email address").max(200),
    phone: z.string().max(40).optional(),
  });

  const result = schema.safeParse({
    firstName: data.firstName,
    email: data.email,
    phone: data.phone,
  });

  if (!result.success) {
    return {
      success: false,
      errors: result.error.issues
        .map((issue) => issue.message)
        .join(", "),
    };
  }

  return {
    success: true,
    data: {
      firstName: result.data.firstName,
      email: result.data.email,
      phone: result.data.phone,
    },
  };
}

export type GuideFormData = {
  firstName: string;
  email: string;
  phone?: string;
};