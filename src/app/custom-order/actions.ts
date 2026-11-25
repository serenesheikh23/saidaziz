"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { readSite } from "@/lib/content";
import { sendEmail } from "@/lib/email";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { verifyOrigin } from "@/lib/security";

const CustomOrderSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name.")
    .max(120, "Name is too long."),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .max(200, "Email is too long."),
  photoSlug: z.string().trim().max(200).optional(),
  photoTitle: z.string().trim().max(200).optional(),
  dimensions: z
    .string()
    .trim()
    .min(2, "Please tell us the size you have in mind.")
    .max(120, "Dimensions are too long."),
  budget: z.string().trim().max(120, "Budget is too long.").optional(),
  message: z
    .string()
    .trim()
    .min(10, "Please write a message of at least 10 characters.")
    .max(5000, "Message must be 5000 characters or fewer."),
});

function optionalField(value: FormDataEntryValue | null): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed === "" ? undefined : trimmed;
}

export async function saveCustomOrderAction(
  formData: FormData
): Promise<{ success: true } | { error: string }> {
  const website = formData.get("website");
  if (typeof website === "string" && website.trim() !== "") {
    return { success: true };
  }

  const requestHeaders = await headers();
  const request = new Request("http://internal", {
    headers: requestHeaders,
  });

  if (!verifyOrigin(request)) {
    return { error: "Forbidden" };
  }

  const ip = clientIp(requestHeaders);
  if (!rateLimit(`custom-order:${ip}`, 3, 10 * 60 * 1000)) {
    return { error: "Too many enquiries. Please try again later." };
  }

  const parsed = CustomOrderSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    photoSlug: optionalField(formData.get("photoSlug")),
    photoTitle: optionalField(formData.get("photoTitle")),
    dimensions: formData.get("dimensions"),
    budget: optionalField(formData.get("budget")),
    message: formData.get("message"),
  });

  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ??
        "Please check the form and try again.",
    };
  }

  const {
    name,
    email,
    photoSlug,
    photoTitle,
    dimensions,
    budget,
    message,
  } = parsed.data;
  const site = readSite();
  const to = process.env.CONTACT_EMAIL ?? site.contactEmail;

  const lines = [
    `Name: ${name}`,
    `Email: ${email}`,
    photoTitle ? `Photograph: ${photoTitle}` : null,
    photoSlug ? `Photo slug: ${photoSlug}` : null,
    `Dimensions: ${dimensions}`,
    budget ? `Budget: ${budget}` : null,
    "",
    "Message:",
    message,
  ].filter((line): line is string => line !== null);

  const result = await sendEmail({
    to,
    subject: `Custom order enquiry from ${name}`,
    text: lines.join("\n"),
    replyTo: email,
  });

  if (!result.ok) return { error: result.error };

  return { success: true };
}
