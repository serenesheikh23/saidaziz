import type { Metadata } from "next";
import QuoteConcierge from "@/components/QuoteConcierge";
import { getPhoto } from "@/lib/content";
import { RESPONSE_TIME_TEXT } from "@/lib/site-config";

export function generateMetadata(): Metadata {
  return {
    title: "Request a Custom Quote",
    description:
      "Tell Said about your event, portrait, or story. A private consultation, one question at a time.",
  };
}

type CustomOrderPageProps = {
  searchParams: Promise<{ photo?: string | string[] }>;
};

export default async function CustomOrderPage({
  searchParams,
}: CustomOrderPageProps) {
  const { photo } = await searchParams;
  const photoSlug = typeof photo === "string" ? photo : undefined;
  const selectedPhoto = photoSlug ? getPhoto(photoSlug) : undefined;

  return (
    <div className="mx-auto w-full max-w-6xl px-5 pb-28 pt-32 sm:px-8 sm:pb-36 sm:pt-40">
      <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.38em] text-[#E53935]">
            Custom quote
          </p>
          <h1 className="mt-4 font-display text-5xl leading-[1.05] tracking-tight text-[#EDEDED] sm:text-6xl">
            Tell me about what you&rsquo;re imagining.
          </h1>
          <p className="mt-5 max-w-md text-base leading-7 text-[#9A9A9F]">
            A few quiet questions so Said can understand the story, the setting,
            and how you&rsquo;d like the photographs to feel.
          </p>

          <div className="mt-10 border-t border-white/5 pt-6">
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#6E6E73]">
              A private consultation
            </p>
            <p className="mt-3 max-w-md text-sm leading-6 text-[#9A9A9F]">
              One question at a time. No obligation, and Said replies
              personally within {RESPONSE_TIME_TEXT}.
            </p>
            <p className="mt-4 text-sm leading-6 text-[#9A9A9F]">
              Prefer email?{" "}
              <a
                href="mailto:aziz.perspectives@gmail.com"
                className="text-[#EDEDED] underline decoration-[#E53935] underline-offset-4 transition-colors hover:text-[#E53935]"
              >
                aziz.perspectives@gmail.com
              </a>
            </p>
          </div>
        </div>

        <QuoteConcierge
          initialPhotoSlug={selectedPhoto?.slug}
          initialPhotoTitle={selectedPhoto?.title}
          responseTimeText={RESPONSE_TIME_TEXT}
        />
      </div>
    </div>
  );
}
