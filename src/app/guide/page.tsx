"use client";

import { useState, useRef } from "react";
import { sendEmail } from "@/lib/email";
import { validateGuideForm, HONEYPOT_FIELD } from "@/lib/spam";

type GuideState = {
  type: "idle" | "submitting" | "error" | "success";
  message?: string;
};

const inputClass =
  "shadow-sm rounded-lg border border-[#3A3A3E] bg-[#1C1C1E] px-3 text-sm text-[#EDEDED] placeholder:text-[#6E6E73] focus:border-[#E53935] focus:outline-none";

export default function GuidePage() {
  const guideLive = process.env.NEXT_PUBLIC_GUIDE_LIVE === "1";
  const [state, setState] = useState<GuideState>({ type: "idle" });
  const formRef = useRef<HTMLFormElement>(null);
  const honeypotRef = useRef<HTMLInputElement>(null);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setState({ type: "submitting" });

    if (!formRef.current) return;

    const formData = new FormData(formRef.current);

    const honeypotValue = formData.get(HONEYPOT_FIELD);
    if (typeof honeypotValue === "string" && honeypotValue.length > 0) {
      setState({ type: "error", message: "Spam detected. Please try again." });
      return;
    }

    const validation = validateGuideForm(
      Object.fromEntries(formData.entries()) as Record<string, unknown>
    );

    if (!validation.success) {
      setState({ type: "error", message: validation.errors });
      return;
    }

    const firstName = String(validation.data.firstName);
    const email = String(validation.data.email);
    const phone = String(validation.data.phone || "");

    sendEmail({
      to: "aziz.perspectives@gmail.com",
      subject: `New guide subscriber: ${firstName} (${email})`,
      text: `New subscriber to the Event Photography Planning Guide.\n\nName: ${firstName}\nEmail: ${email}\nPhone: ${phone || "not provided"}`,
    });

    sendEmail({
      to: email,
      subject: "Thank you for subscribing — The Event Photography Planning Guide",
      text: `Thank you, ${firstName}, for subscribing to the Event Photography Planning Guide!`,
    });

    setState({ type: "success" });
  }

  function handleReset() {
    setState({ type: "idle" });
    if (formRef.current) formRef.current.reset();
    if (honeypotRef.current) honeypotRef.current.value = "";
  }

  if (!guideLive) {
    return (
      <div className="mx-auto w-full max-w-md px-5 py-24 sm:px-8">
        <h1 className="text-center mb-12 font-display text-4xl leading-[1.1] tracking-tight text-[#EDEDED] sm:text-5xl">
          The Event Photography Planning Guide
        </h1>

        <p className="text-center mb-2 text-lg text-[#9A9A9F] sm:text-xl">
          Metro Vancouver Edition
        </p>

        <div className="rounded-xl border border-[#3A393E]/50 bg-[#1C1C1E]/50 px-6 py-8 text-center mb-12">
          <p className="text-sm text-[#6E6E73] mb-2">
            <strong>Guide status:</strong> The PDF guide must be supplied by the photographer.
          </p>
          <p className="text-xs text-[#9A9A9F]">
            Contact Said to confirm when the guide is live.
          </p>
        </div>

        <p className="text-center text-base text-[#9A9A9F]">
          Guide currently unavailable. Please check back later.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-md px-5 py-24 sm:px-8">
      <h1 className="text-center mb-12 font-display text-4xl leading-[1.1] tracking-tight text-[#EDEDED] sm:text-5xl">
        The Event Photography Planning Guide
      </h1>

      <p className="text-center mb-2 text-lg text-[#9A9A9F] sm:text-xl">
        Metro Vancouver Edition
      </p>

      <form
        ref={formRef}
        onSubmit={handleSubmit}
        className="rounded-xl border border-[#3A3A3E] bg-[#2A2A2D] p-8 sm:p-10 max-w-md mx-auto"
      >
        <input
          type={HONEYPOT_FIELD}
          name={HONEYPOT_FIELD}
          className="hidden"
          aria-hidden="true"
        />
        <input
          type="text"
          name="firstName"
          placeholder="First name"
          className={inputClass}
          required
          disabled={state.type !== "idle"}
        />
        <input
          type="email"
          name="email"
          placeholder="Email address"
          className={inputClass}
          required
          disabled={state.type !== "idle"}
        />
        <button
          type="submit"
          disabled={state.type !== "idle"}
          className={state.type === "idle"
            ? `w-full rounded-lg bg-[#E53935] px-6 text-xs font-medium uppercase tracking-[0.24em] text-[#1C1C1E] transition-colors hover:bg-[#EF5350]`
            : "w-full rounded-lg bg-[#3A3A3E] px-6 text-sm font-medium text-[#EDEDED] transition-colors disabled:cursor-not-allowed disabled:opacity-60"}
        >
          {state.type === "idle" ? "Get the Guide" : state.type === "submitting" ? "Sending..." : "Sent!"}
        </button>
      </form>

      {state.type === "success" && (
        <div className="mt-8 text-center">
          <p className="text-lg text-[#EDEDED]">
            We&apos;ll send the guide to your email once it&apos;s ready.
          </p>
          <button
            onClick={handleReset}
            className="mt-4 inline-flex h-10 items-center justify-center rounded-lg border border-[#3A3A3E] px-5 text-sm font-medium text-[#9A9A9F] hover:text-[#EDEDED] transition-colors"
          >
            Return to site
          </button>
        </div>
      )}
    </div>
  );
}
