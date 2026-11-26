"use client";

import { useState, useTransition, type FormEvent, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SiteCopySchema, type SiteCopy, type Photo } from "@/types/content";
import { saveSiteCopyAction } from "./actions";

const inputClass =
  "h-10 w-full rounded-lg border border-[#3A3A3E] bg-[#1C1C1E] px-3 text-sm text-[#EDEDED] placeholder:text-[#6E6E73] focus:border-[#E53935] focus:outline-none";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[11px] font-medium uppercase tracking-wider text-[#9A9A9F]">
        {label}
      </span>
      {children}
    </label>
  );
}

function isPlaceholder(value: string) {
  return value.trim().startsWith("[[PLACEHOLDER]]");
}

function PlaceholderBadge(value: string) {
  return isPlaceholder(value) ? (
    <span
      role="img"
      aria-label="Placeholder text"
      className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#E53935]/15 text-xs font-semibold text-[#EF5350]"
    >
      ⚠
    </span>
  ) : null;
}

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export default function SiteCopyForm({
  initialData,
  photosList,
}: {
  initialData: SiteCopy;
  photosList: Photo[];
}) {
  const router = useRouter();
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  // State for whatIDo
  const [whatIDoTitle, setWhatIDoTitle] = useState(
    initialData.whatIDo.title
  );
  const [whatIDoTiles, setWhatIDoTiles] = useState<
    (typeof initialData.whatIDo.tiles)[number][]
  >(initialData.whatIDo.tiles);

  // State for featuredStory
  const [featuredStoryTitle, setFeaturedStoryTitle] = useState(
    initialData.featuredStory.title
  );
  const [featuredStorySummary, setFeaturedStorySummary] = useState(
    initialData.featuredStory.summary
  );
  const [featuredStoryImage, setFeaturedStoryImage] = useState(
    initialData.featuredStory.image
  );
  const [featuredStoryReadMoreUrl, setFeaturedStoryReadMoreUrl] = useState(
    initialData.featuredStory.readMoreUrl ?? ""
  );

  // State for howItWorks
  const [howItWorksTitle, setHowItWorksTitle] = useState(
    initialData.howItWorks.title
  );
  const [howItWorksSteps, setHowItWorksSteps] = useState<
    (typeof initialData.howItWorks.steps)[number][]
  >(initialData.howItWorks.steps);

  // State for credibilityStrip
  const [credibilityStripCredentials, setCredibilityStripCredentials] = useState<
    string[]
  >(initialData.credibilityStrip.credentials);
  const [credibilityStripFeaturedWith, setCredibilityStripFeaturedWith] = useState<
    string[]
  >(initialData.credibilityStrip.featuredWith);

  // State for testimonials
  const [testimonialsQuotes, setTestimonialsQuotes] = useState<
    (typeof initialData.testimonials.quotes)[number][]
  >(initialData.testimonials.quotes);

  // State for finalCTA
  const [finalCTAHeadline, setFinalCTAHeadline] = useState(
    initialData.finalCTA.headline
  );
  const [finalCTAButtonText, setFinalCTAButtonText] = useState(
    initialData.finalCTA.buttonText
  );
  const [finalCTAButtonUrl, setFinalCTAButtonUrl] = useState(
    initialData.finalCTA.buttonUrl ?? ""
  );
  const [finalCTAResponseTimeText, setFinalCTAResponseTimeText] = useState(
    initialData.finalCTA.responseTimeText
  );

  // State for about
  const [aboutOpeningBelief, setAboutOpeningBelief] = useState(
    initialData.about.openingBelief
  );
  const [aboutOriginStory, setAboutOriginStory] = useState(
    initialData.about.originStory
  );
  const [aboutUnexpectedCombination, setAboutUnexpectedCombination] = useState(
    initialData.about.unexpectedCombination
  );
  const [aboutPersonalDetail, setAboutPersonalDetail] = useState(
    initialData.about.personalDetail
  );
  const [aboutWorkInActionImage, setAboutWorkInActionImage] = useState(
    initialData.about.workInActionImage
  );
  const [aboutSoftClose, setAboutSoftClose] = useState(initialData.about.softClose);
  const [aboutCtaButtonUrl, setAboutCtaButtonUrl] = useState(
    initialData.about.ctaButtonUrl ?? ""
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice(null);

    // Reconstruct the full site-copy object from form state
    const formData = new FormData(event.currentTarget as HTMLFormElement);
    const copy = SiteCopySchema.parse({
      whatIDo: {
        title: text(formData, "whatIDoTitle"),
        tiles: JSON.parse(text(formData, "whatIDoTiles")) || [],
      },
      featuredStory: {
        title: text(formData, "featuredStoryTitle"),
        summary: text(formData, "featuredStorySummary"),
        image: text(formData, "featuredStoryImage"),
        readMoreUrl: text(formData, "featuredStoryReadMoreUrl"),
      },
      howItWorks: {
        title: text(formData, "howItWorksTitle"),
        steps: JSON.parse(text(formData, "howItWorksSteps")) || [],
      },
      credibilityStrip: {
        credentials: JSON.parse(text(formData, "credibilityStripCredentials")) || [],
        featuredWith: JSON.parse(text(formData, "credibilityStripFeaturedWith")) || [],
      },
      testimonials: {
        quotes: JSON.parse(text(formData, "testimonialsQuotes")) || [],
      },
      finalCTA: {
        headline: text(formData, "finalCTAHeadline"),
        buttonText: text(formData, "finalCTAButtonText"),
        buttonUrl: text(formData, "finalCTAButtonUrl"),
        responseTimeText: text(formData, "finalCTAResponseTimeText"),
      },
      about: {
        openingBelief: text(formData, "aboutOpeningBelief"),
        originStory: text(formData, "aboutOriginStory"),
        unexpectedCombination: text(formData, "aboutUnexpectedCombination"),
        personalDetail: text(formData, "aboutPersonalDetail"),
        workInActionImage: text(formData, "aboutWorkInActionImage"),
        softClose: text(formData, "aboutSoftClose"),
        ctaButtonUrl: text(formData, "aboutCtaButtonUrl"),
      },
    });

    startTransition(async () => {
      const result = await saveSiteCopyAction(formData);
      if ("error" in result) {
        setNotice({ type: "error", message: result.error });
        return;
      }
      setNotice({
        type: "success",
        message: "Saved. The live site updates in 1 to 2 minutes.",
      });
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <section className="rounded-xl border border-[#3A3A3E] bg-[#2A2A2D] p-5 sm:p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-[#EDEDED]">
          What I Do
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Title">
            <input
              className={inputClass}
              value={whatIDoTitle}
              onChange={(e) => setWhatIDoTitle(e.target.value)}
            />
          </Field>
          <Field label="Tiles (JSON array)">
            <textarea
              className={`${inputClass} h-32 resize-y py-2`}
              value={JSON.stringify(whatIDoTiles, null, 2)}
              onChange={(e) => {
                const parsed = JSON.parse(e.target.value || "[]");
                setWhatIDoTiles(parsed);
              }}
            />
          </Field>
        </div>
        <p className="mt-2 text-xs text-[#6E6E73]">
          Each tile needs: title, feeling, collectionSlug, image
        </p>
      </section>

      <section className="rounded-xl border border-[#3A3A3E] bg-[#2A2A2D] p-5 sm:p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-[#EDEDED]">
          Featured Story
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Title">
            <input
              className={inputClass}
              value={featuredStoryTitle}
              onChange={(e) => setFeaturedStoryTitle(e.target.value)}
            />
          </Field>
          <Field label="Summary">
            <textarea
              className={`${inputClass} h-32 resize-y py-2`}
              value={featuredStorySummary}
              onChange={(e) => setFeaturedStorySummary(e.target.value)}
            />
          </Field>
          <Field label="Image">
            <input
              className={inputClass}
              value={featuredStoryImage}
              onChange={(e) => setFeaturedStoryImage(e.target.value)}
              placeholder="e.g. collection-portrait"
            />
          </Field>
          <Field label="Read More URL">
            <input
              className={inputClass}
              type="url"
              value={featuredStoryReadMoreUrl}
              onChange={(e) => setFeaturedStoryReadMoreUrl(e.target.value)}
              placeholder="https://example.com"
            />
          </Field>
        </div>
        <p className="mt-2 text-xs text-[#6E6E73]">
          Image refers to a collection slug for automatic cover photo selection
        </p>
      </section>

      <section className="rounded-xl border border-[#3A3A3E] bg-[#2A2A2D] p-5 sm:p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-[#EDEDED]">
          How It Works
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Title">
            <input
              className={inputClass}
              value={howItWorksTitle}
              onChange={(e) => setHowItWorksTitle(e.target.value)}
            />
          </Field>
          <Field label="Steps (JSON array)">
            <textarea
              className={`${inputClass} h-32 resize-y py-2`}
              value={JSON.stringify(howItWorksSteps, null, 2)}
              onChange={(e) => {
                const parsed = JSON.parse(e.target.value || "[]");
                setHowItWorksSteps(parsed);
              }}
            />
          </Field>
        </div>
        <p className="mt-2 text-xs text-[#6E6E73]">
          Each step needs: title, copy
        </p>
      </section>

      <section className="rounded-xl border border-[#3A3A3E] bg-[#2A2A2D] p-5 sm:p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-[#EDEDED]">
          Credibility Strip
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Credentials (JSON array)">
            <textarea
              className={`${inputClass} h-32 resize-y py-2`}
              value={JSON.stringify(credibilityStripCredentials, null, 2)}
              onChange={(e) => {
                const parsed = JSON.parse(e.target.value || "[]");
                setCredibilityStripCredentials(parsed);
              }}
            />
          </Field>
          <Field label="Featured With (JSON array)">
            <textarea
              className={`${inputClass} h-32 resize-y py-2`}
              value={JSON.stringify(credibilityStripFeaturedWith, null, 2)}
              onChange={(e) => {
                const parsed = JSON.parse(e.target.value || "[]");
                setCredibilityStripFeaturedWith(parsed);
              }}
            />
          </Field>
        </div>
      </section>

      <section className="rounded-xl border border-[#3A3A3E] bg-[#2A2A2D] p-5 sm:p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-[#EDEDED]">
          Testimonials
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Quotes (JSON array)">
            <textarea
              className={`${inputClass} h-32 resize-y py-2`}
              value={JSON.stringify(testimonialsQuotes, null, 2)}
              onChange={(e) => {
                const parsed = JSON.parse(e.target.value || "[]");
                setTestimonialsQuotes(parsed);
              }}
            />
          </Field>
        </div>
        <p className="mt-2 text-xs text-[#6E6E73]">
          Each quote needs: quote, name, context
        </p>
      </section>

      <section className="rounded-xl border border-[#3A3A3E] bg-[#2A2A2D] p-5 sm:p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-[#EDEDED]">
          Final CTA
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Headline">
            <input
              className={inputClass}
              value={finalCTAHeadline}
              onChange={(e) => setFinalCTAHeadline(e.target.value)}
            />
          </Field>
          <Field label="Button Text">
            <input
              className={inputClass}
              value={finalCTAButtonText}
              onChange={(e) => setFinalCTAButtonText(e.target.value)}
            />
          </Field>
          <Field label="Button URL">
            <input
              className={inputClass}
              type="url"
              value={finalCTAButtonUrl}
              onChange={(e) => setFinalCTAButtonUrl(e.target.value)}
              placeholder="https://example.com"
            />
          </Field>
          <Field label="Response Time Text">
            <input
              className={inputClass}
              value={finalCTAResponseTimeText}
              onChange={(e) => setFinalCTAResponseTimeText(e.target.value)}
            />
          </Field>
        </div>
      </section>

      <section className="rounded-xl border border-[#3A3A3E] bg-[#2A2A2D] p-5 sm:p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-[#EDEDED]">
          About
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Opening Belief">
            <textarea
              className={`${inputClass} h-24 resize-y py-2`}
              value={aboutOpeningBelief}
              onChange={(e) => setAboutOpeningBelief(e.target.value)}
            />
          </Field>
          <Field label="Origin Story">
            <textarea
              className={`${inputClass} h-24 resize-y py-2`}
              value={aboutOriginStory}
              onChange={(e) => setAboutOriginStory(e.target.value)}
            />
          </Field>
          <Field label="Unexpected Combination">
            <textarea
              className={`${inputClass} h-24 resize-y py-2`}
              value={aboutUnexpectedCombination}
              onChange={(e) => setAboutUnexpectedCombination(e.target.value)}
            />
          </Field>
          <Field label="Personal Detail">
            <textarea
              className={`${inputClass} h-24 resize-y py-2`}
              value={aboutPersonalDetail}
              onChange={(e) => setAboutPersonalDetail(e.target.value)}
            />
          </Field>
        </div>
        <div className="mt-4 sm:grid-cols-2 sm:gap-4">
          <Field label="Work in Action Image">
            <select
              className={inputClass}
              value={aboutWorkInActionImage}
              onChange={(e) => setAboutWorkInActionImage(e.target.value)}
            >
              <option value="" disabled>
                Select a photo
              </option>
              {photosList.map((photo) => (
                <option key={photo.slug} value={photo.slug}>
                  {photo.title}
                </option>
              ))}
            </select>
          </Field>
          <Field label="CTA Button URL">
            <input
              className={inputClass}
              type="url"
              value={aboutCtaButtonUrl}
              onChange={(e) => setAboutCtaButtonUrl(e.target.value)}
              placeholder="https://example.com"
            />
          </Field>
        </div>
        <Field label="Soft Close">
          <textarea
            className={`${inputClass} h-24 resize-y py-2`}
            value={aboutSoftClose}
            onChange={(e) => setAboutSoftClose(e.target.value)}
          />
        </Field>
      </section>

      {notice ? (
        <div
          role="alert"
          className={
            notice.type === "success"
              ? "flex flex-col gap-2 rounded-lg border border-[#2E7D32]/40 bg-[#2E7D32]/10 px-4 py-3 text-sm text-[#81C784] sm:flex-row sm:items-center sm:justify-between"
              : "rounded-lg border border-[#E53935]/40 bg-[#E53935]/10 px-4 py-3 text-sm text-[#FF8A80]"
          }
        >
          <p>{notice.message}</p>
          {notice.type === "success" ? (
            <Link
              href="/admin/site-copy"
              className="font-medium text-[#81C784] underline underline-offset-2"
            >
              Return to list
            </Link>
          ) : null}
        </div>
      ) : null}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isPending}
          className="h-10 rounded-lg bg-[#E53935] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#EF5350] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Saving..." : "Save site copy"}
        </button>
      </div>
    </form>
  );
}