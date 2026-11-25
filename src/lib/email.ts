import { Resend } from "resend";

type SendEmailArgs = {
  to: string;
  subject: string;
  text: string;
  replyTo?: string;
};

export async function sendEmail({
  to,
  subject,
  text,
  replyTo,
}: SendEmailArgs): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!process.env.RESEND_API_KEY) {
    if (process.env.NODE_ENV === "production") {
      return { ok: false, error: "Email is not configured." };
    }

    console.log("[email:dev] would send", { to, subject, replyTo });
    console.log(text);
    return { ok: true };
  }

  try {
    const resend = new Resend(process.env.RESEND_API_KEY);

    const { error } = await resend.emails.send({
      from:
        process.env.RESEND_FROM_EMAIL ??
        "Ghadir Shaar <onboarding@resend.dev>",
      to,
      subject,
      text,
      replyTo,
    });

    if (error) {
      console.error("[email] Resend rejected the message");
      return { ok: false, error: "Could not send email." };
    }

    return { ok: true };
  } catch {
    console.error("[email] Unexpected send failure");
    return { ok: false, error: "Could not send email." };
  }
}
