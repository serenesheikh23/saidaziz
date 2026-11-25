"use client";

import { useState, useTransition, type FormEvent } from "react";
import { saveCustomOrderAction } from "@/app/custom-order/actions";

export default function CustomOrderForm({
  initialPhotoSlug,
  initialPhotoTitle,
}: {
  initialPhotoSlug?: string;
  initialPhotoTitle?: string;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [dimensions, setDimensions] = useState("");
  const [budget, setBudget] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(false);

    const formData = new FormData();
    formData.set("name", name);
    formData.set("email", email);
    formData.set("photoSlug", initialPhotoSlug ?? "");
    formData.set("photoTitle", initialPhotoTitle ?? "");
    formData.set("dimensions", dimensions);
    formData.set("budget", budget);
    formData.set("message", message);
    formData.set("website", website);

    startTransition(async () => {
      const result = await saveCustomOrderAction(formData);

      if ("error" in result) {
        setError(result.error);
        return;
      }

      setSuccess(true);
      setName("");
      setEmail("");
      setDimensions("");
      setBudget("");
      setMessage("");
      setWebsite("");
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-busy={isPending}
      className="relative rounded-xl border border-white/10 bg-[#2A2A2D] p-5 sm:p-7"
    >
      <div
        className="absolute -left-[9999px]"
        aria-hidden="true"
      >
        <label htmlFor="custom-order-website">Website</label>
        <input
          id="custom-order-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(event) => setWebsite(event.target.value)}
        />
      </div>

      {initialPhotoTitle ? (
        <div className="mb-5">
          <p className="inline-flex rounded-full border border-[#E53935]/30 bg-[#E53935]/10 px-3 py-1.5 text-xs text-[#EDEDED]">
            For: {initialPhotoTitle}
          </p>
          <input
            type="hidden"
            name="photoSlug"
            value={initialPhotoSlug ?? ""}
          />
          <input type="hidden" name="photoTitle" value={initialPhotoTitle} />
        </div>
      ) : null}

      {success ? (
        <p
          role="status"
          className="mb-5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm leading-6 text-emerald-200"
        >
          Thank you &mdash; your custom order enquiry is on its way. I will be
          in touch soon.
        </p>
      ) : null}

      <div className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="custom-order-name"
              className="mb-2 block text-[10px] uppercase tracking-[0.24em] text-[#9A9A9F]"
            >
              Name <span aria-hidden="true" className="text-[#E53935]">*</span>
            </label>
            <input
              id="custom-order-name"
              name="name"
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="h-11 w-full rounded-lg border border-white/10 bg-[#1C1C1E] px-3.5 text-sm text-[#EDEDED] outline-none transition-colors placeholder:text-[#5E5E63] focus:border-[#E53935] focus:ring-1 focus:ring-[#E53935]"
              placeholder="Your name"
            />
          </div>

          <div>
            <label
              htmlFor="custom-order-email"
              className="mb-2 block text-[10px] uppercase tracking-[0.24em] text-[#9A9A9F]"
            >
              Email <span aria-hidden="true" className="text-[#E53935]">*</span>
            </label>
            <input
              id="custom-order-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="h-11 w-full rounded-lg border border-white/10 bg-[#1C1C1E] px-3.5 text-sm text-[#EDEDED] outline-none transition-colors placeholder:text-[#5E5E63] focus:border-[#E53935] focus:ring-1 focus:ring-[#E53935]"
              placeholder="you@example.com"
            />
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="custom-order-dimensions"
              className="mb-2 block text-[10px] uppercase tracking-[0.24em] text-[#9A9A9F]"
            >
              Dimensions <span aria-hidden="true" className="text-[#E53935]">*</span>
            </label>
            <input
              id="custom-order-dimensions"
              name="dimensions"
              type="text"
              required
              value={dimensions}
              onChange={(event) => setDimensions(event.target.value)}
              className="h-11 w-full rounded-lg border border-white/10 bg-[#1C1C1E] px-3.5 text-sm text-[#EDEDED] outline-none transition-colors placeholder:text-[#5E5E63] focus:border-[#E53935] focus:ring-1 focus:ring-[#E53935]"
              placeholder="40x60 cm"
            />
          </div>

          <div>
            <label
              htmlFor="custom-order-budget"
              className="mb-2 block text-[10px] uppercase tracking-[0.24em] text-[#9A9A9F]"
            >
              Budget{" "}
              <span className="normal-case tracking-normal text-[#6E6E73]">
                (optional)
              </span>
            </label>
            <input
              id="custom-order-budget"
              name="budget"
              type="text"
              value={budget}
              onChange={(event) => setBudget(event.target.value)}
              className="h-11 w-full rounded-lg border border-white/10 bg-[#1C1C1E] px-3.5 text-sm text-[#EDEDED] outline-none transition-colors placeholder:text-[#5E5E63] focus:border-[#E53935] focus:ring-1 focus:ring-[#E53935]"
              placeholder="AED 800&ndash;1200"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="custom-order-message"
            className="mb-2 block text-[10px] uppercase tracking-[0.24em] text-[#9A9A9F]"
          >
            Message <span aria-hidden="true" className="text-[#E53935]">*</span>
          </label>
          <textarea
            id="custom-order-message"
            name="message"
            required
            rows={6}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            className="w-full resize-y rounded-lg border border-white/10 bg-[#1C1C1E] px-3.5 py-3 text-sm leading-6 text-[#EDEDED] outline-none transition-colors placeholder:text-[#5E5E63] focus:border-[#E53935] focus:ring-1 focus:ring-[#E53935]"
            placeholder="Share the image, setting, deadline and any other details that matter to you."
          />
        </div>
      </div>

      {error ? (
        <p
          role="alert"
          className="mt-5 rounded-lg border border-[#E53935]/30 bg-[#E53935]/10 px-4 py-3 text-sm leading-6 text-[#F2B8B6]"
        >
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={isPending}
        className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-full bg-[#E53935] px-6 text-xs font-medium uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#C92F2C] disabled:cursor-wait disabled:opacity-60 sm:w-auto"
      >
        {isPending ? "Sending..." : "Send enquiry"}
      </button>

      <p className="mt-4 text-xs leading-5 text-[#6E6E73]">
        Your details are only used to reply to this enquiry.
      </p>
    </form>
  );
}
