"use server";

import { headers } from "next/headers";
import { sendEmail } from "@/lib/email";
import {
  quoteSchema,
  type QuoteActionState,
  type QuoteData,
} from "@/lib/quote-schema";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { verifyOrigin } from "@/lib/security";
import { RESPONSE_TIME_TEXT } from "@/lib/site-config";

const ADMIN_EMAIL =
  process.env.CONTACT_EMAIL?.trim() || "aziz.perspectives@gmail.com";

type EmailRow = { label: string; value: string };

function field(formData: FormData, name: string): string | undefined {
  const value = formData.get(name);
  return typeof value === "string" ? value : undefined;
}

function firstNameFrom(value: FormDataEntryValue | null): string {
  if (typeof value !== "string") return "friend";

  const first = value
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .trim()
    .split(/\s+/)[0];

  return first && first.length > 0 ? first.slice(0, 60) : "friend";
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function nl2br(value: string): string {
  return escapeHtml(value).replace(/\r?\n/g, "<br>");
}

function formatDate(data: QuoteData): string {
  return data.flexible || !data.eventDate ? "Flexible date" : data.eventDate;
}

function buildRows(data: QuoteData): EmailRow[] {
  const rows: EmailRow[] = [
    { label: "Name", value: data.name },
    { label: "Email", value: data.email },
  ];

  if (data.phone) rows.push({ label: "Phone", value: data.phone });

  rows.push(
    { label: "Project", value: data.projectType },
    { label: "Date", value: formatDate(data) }
  );

  if (data.location) {
    rows.push({ label: "Location", value: data.location });
  }

  rows.push({ label: "Group size", value: data.groupSize });

  if (data.feeling) {
    rows.push({ label: "Feeling", value: data.feeling });
  }

  rows.push({ label: "Investment", value: data.investment });

  if (data.notes) rows.push({ label: "Notes", value: data.notes });
  if (data.photoTitle) {
    rows.push({ label: "Photograph", value: data.photoTitle });
  }
  if (data.photoSlug) {
    rows.push({ label: "Photo slug", value: data.photoSlug });
  }

  return rows;
}

function buildAdminText(data: QuoteData, rows: EmailRow[]): string {
  return [
    "New quote request",
    "",
    ...rows.map(({ label, value }) => `${label}: ${value}`),
    "",
    `Reply to ${data.name}: mailto:${data.email}`,
  ].join("\n");
}

function buildAdminHtml(data: QuoteData, rows: EmailRow[]): string {
  const rowsHtml = rows
    .map(
      ({ label, value }) => `
        <tr>
          <td style="padding:10px 12px 10px 0;border-bottom:1px solid #e8e8e8;font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#6e6e73;vertical-align:top;width:150px;">${escapeHtml(label)}</td>
          <td style="padding:10px 0;border-bottom:1px solid #e8e8e8;font-size:14px;line-height:1.6;color:#1c1c1e;vertical-align:top;">${nl2br(value)}</td>
        </tr>`
    )
    .join("");

  return `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px;background:#f4f4f4;font-family:Arial,Helvetica,sans-serif;color:#1c1c1e;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;border-collapse:collapse;background:#ffffff;border:1px solid #e0e0e0;border-radius:12px;">
            <tr>
              <td style="padding:28px;">
                <p style="margin:0 0 6px;font-size:10px;letter-spacing:0.24em;text-transform:uppercase;color:#e53935;">New quote request</p>
                <h1 style="margin:0 0 20px;font-family:Georgia,'Times New Roman',serif;font-size:26px;line-height:1.2;color:#1c1c1e;">${escapeHtml(data.projectType)}</h1>
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">${rowsHtml}</table>
                <p style="margin:24px 0 0;">
                  <a href="mailto:${escapeHtml(data.email)}" style="display:inline-block;padding:12px 20px;border-radius:999px;background:#1c1c1e;color:#ffffff;font-size:13px;text-decoration:none;">Reply to ${escapeHtml(data.name)}</a>
                </p>
                <p style="margin:12px 0 0;font-size:12px;line-height:1.6;color:#6e6e73;">Or email ${escapeHtml(data.email)} directly.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function buildClientText(firstName: string): string {
  return [
    `Thank you, ${firstName}.`,
    "",
    `Hi ${firstName}, thank you for trusting me with this.`,
    "",
    `Said will personally review your request and reply within ${RESPONSE_TIME_TEXT}.`,
    "",
    "What happens next",
    "Reply — Said reads your request and writes back personally.",
    "Call — If it helps, you can talk it through together.",
    "Proposal — You receive a clear proposal for the session.",
    "Booking — Once it feels right, the date is yours.",
    "",
    "If you need to add anything, reply to this email or write to aziz.perspectives@gmail.com.",
    "",
    "Said Aziz",
    "AZIZ Photography",
  ].join("\n");
}

function buildClientHtml(firstName: string): string {
  const timeline = [
    { label: "Reply", description: "Said reads your request and writes back personally." },
    { label: "Call", description: "If it helps, you can talk it through together." },
    { label: "Proposal", description: "You receive a clear proposal for the session." },
    { label: "Booking", description: "Once it feels right, the date is yours." },
  ];

  const timelineHtml = timeline
    .map(
      ({ label, description }) => `
        <tr>
          <td style="padding:10px 0;border-top:1px solid #3a3a3e;font-size:13px;line-height:1.6;color:#ededed;width:92px;vertical-align:top;">${escapeHtml(label)}</td>
          <td style="padding:10px 0;border-top:1px solid #3a3a3e;font-size:13px;line-height:1.6;color:#a8a8ad;vertical-align:top;">${escapeHtml(description)}</td>
        </tr>`
    )
    .join("");

  return `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:0;background:#1c1c1e;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;background:#1c1c1e;">
      <tr>
        <td align="center" style="padding:32px 16px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;border-collapse:collapse;background:#242426;border:1px solid #3a3a3e;border-radius:12px;">
            <tr>
              <td style="padding:32px 28px;font-family:Arial,Helvetica,sans-serif;color:#ededed;">
                <p style="margin:0 0 10px;font-size:10px;letter-spacing:0.28em;text-transform:uppercase;color:#e53935;">AZIZ Photography</p>
                <h1 style="margin:0 0 16px;font-family:Georgia,'Times New Roman',serif;font-size:28px;line-height:1.25;color:#ededed;">Thank you, ${escapeHtml(firstName)}.</h1>
                <p style="margin:0 0 12px;font-size:15px;line-height:1.7;color:#c9c9cc;">Hi ${escapeHtml(firstName)}, thank you for trusting me with this.</p>
                <p style="margin:0 0 24px;font-size:15px;line-height:1.7;color:#c9c9cc;">Said will personally review your request and reply within ${RESPONSE_TIME_TEXT}.</p>
                <p style="margin:0 0 10px;font-size:10px;letter-spacing:0.24em;text-transform:uppercase;color:#8a8a8f;">What happens next</p>
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">${timelineHtml}</table>
                <p style="margin:24px 0 0;font-size:13px;line-height:1.7;color:#a8a8ad;">If you need to add anything, reply to this email or write to <a href="mailto:aziz.perspectives@gmail.com" style="color:#ededed;text-decoration:underline;">aziz.perspectives@gmail.com</a>.</p>
                <p style="margin:24px 0 0;font-size:13px;line-height:1.7;color:#ededed;">Said Aziz<br><span style="color:#8a8a8f;">AZIZ Photography</span></p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export async function saveQuoteAction(
  _previousState: QuoteActionState,
  formData: FormData
): Promise<QuoteActionState> {
  const website = formData.get("website");
  if (typeof website === "string" && website.trim() !== "") {
    return {
      success: true,
      firstName: firstNameFrom(formData.get("name")),
    };
  }

  const startedAtValue = formData.get("startedAt");
  const startedAt =
    typeof startedAtValue === "string" ? Number(startedAtValue) : Number.NaN;

  if (!Number.isFinite(startedAt) || Date.now() - startedAt < 3000) {
    return {
      success: true,
      firstName: firstNameFrom(formData.get("name")),
    };
  }

  const requestHeaders = await headers();
  const request = new Request("http://internal", {
    headers: requestHeaders,
  });

  if (!verifyOrigin(request)) {
    return {
      success: false,
      error:
        "This request could not be verified. Please refresh the page and try again.",
    };
  }

  const ip = clientIp(requestHeaders);

  // Basic in-memory limit, per server instance. This resets on cold starts;
  // a shared store such as Upstash Redis would be the production upgrade.
  if (!rateLimit(`quote:${ip}`, 5, 60 * 60 * 1000)) {
    return {
      success: false,
      error: "Too many requests. Please try again later.",
    };
  }

  const parsed = quoteSchema.safeParse({
    projectType: field(formData, "projectType"),
    eventDate: field(formData, "eventDate"),
    flexible: field(formData, "flexible") === "true",
    location: field(formData, "location"),
    groupSize: field(formData, "groupSize"),
    feeling: field(formData, "feeling"),
    investment: field(formData, "investment"),
    name: field(formData, "name"),
    email: field(formData, "email"),
    phone: field(formData, "phone"),
    notes: field(formData, "notes"),
    photoSlug: field(formData, "photoSlug"),
    photoTitle: field(formData, "photoTitle"),
  });

  if (!parsed.success) {
    return {
      success: false,
      error:
        parsed.error.issues[0]?.message ??
        "Please check your answers and try again.",
    };
  }

  const data = parsed.data;
  const firstName = firstNameFrom(data.name);
  const dateLabel = formatDate(data);
  const rows = buildRows(data);

  const adminResult = await sendEmail({
    to: ADMIN_EMAIL,
    subject: `New quote request: ${data.projectType}, ${dateLabel}, from ${data.name}`,
    text: buildAdminText(data, rows),
    html: buildAdminHtml(data, rows),
    replyTo: data.email,
  });

  if (!adminResult.ok) {
    return {
      success: false,
      error: "Your request could not be sent just now. Please try again.",
    };
  }

  const clientResult = await sendEmail({
    to: data.email,
    subject: `Thank you, ${firstName}. Your request has reached Said`,
    text: buildClientText(firstName),
    html: buildClientHtml(firstName),
    replyTo: ADMIN_EMAIL,
  });

  if (!clientResult.ok) {
    console.warn(
      "[quote] Client confirmation email failed; quote still accepted.",
      JSON.stringify({ to: data.email, error: clientResult.error })
    );
  }

  return { success: true, firstName };
}
