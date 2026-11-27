"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { readSite } from "@/lib/content";
import { sendEmail } from "@/lib/email";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { verifyOrigin } from "@/lib/security";

const ContactSchema = z.object({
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
  message: z
    .string()
    .trim()
    .min(10, "Please write a message of at least 10 characters.")
    .max(5000, "Message must be 5000 characters or fewer."),
});

export async function saveContactAction(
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
  if (!rateLimit(`contact:${ip}`, 5, 10 * 60 * 1000)) {
    return { error: "Too many messages. Please try again later." };
  }

  const parsed = ContactSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    message: formData.get("message"),
  });

  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ??
        "Please check the form and try again.",
    };
  }

  const { name, email, message } = parsed.data;
  const site = readSite();
  const to =
    process.env.CONTACT_EMAIL?.trim() ||
    site.contactEmail ||
    "aziz.perspectives@gmail.com";

  const result = await sendEmail({
    to,
    subject: `New contact message from ${name}`,
    text: [
      `Name: ${name}`,
      `Email: ${email}`,
      "",
      "Message:",
      message,
    ].join("\n"),
    replyTo: email,
  });

  if (!result.ok) return { error: result.error };

  return { success: true };
}
