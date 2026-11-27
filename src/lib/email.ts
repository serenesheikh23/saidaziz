import { Resend } from "resend";

type SendEmailArgs = {
  to: string;
  subject: string;
  text: string;
  html?: string;
  replyTo?: string;
};

export async function sendEmail({
  to,
  subject,
  text,
  html,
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
    const from =
      process.env.RESEND_FROM_EMAIL?.trim() ||
      "AZIZ Photography <onboarding@resend.dev>";

    const { error } = await resend.emails.send({
      from,
      to,
      subject,
      text,
      html,
      replyTo,
    });

    if (error) {
      console.error(
        "[email] Resend rejected the message",
        JSON.stringify({ from, to, subject, error })
      );
      const message =
        typeof error === "object" && error !== null && "message" in error
          ? String(error.message)
          : JSON.stringify(error);
      return { ok: false, error: `Email delivery failed: ${message}` };
    }

    return { ok: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(
      "[email] Unexpected send failure",
      JSON.stringify({ to, subject, error: message })
    );
    return { ok: false, error: `Email delivery failed: ${message}` };
  }
}
