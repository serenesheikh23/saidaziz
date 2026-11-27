import Link from "next/link";
import { FadeIn } from "@/components/FadeIn";

interface FinalCTAProps {
  headline: string;
  buttonText: string;
  buttonUrl: string;
  responseTimeText: string;
}

export default function FinalCTA({
  headline,
  buttonText,
  buttonUrl,
  responseTimeText,
}: FinalCTAProps) {
  return (
    <FadeIn>
      <section
        id="final-cta"
        className="mx-auto w-full max-w-7xl px-5 py-28 sm:px-8 sm:py-36 lg:py-48 text-center"
      >
        <div className="max-w-3xl mx-auto">
          <div className="mx-auto mb-8 h-px w-16 bg-[var(--accent)]" aria-hidden="true" />
          <h2 className="font-display text-5xl leading-[1.05] tracking-tight text-[var(--text)] sm:text-6xl md:text-7xl xl:text-8xl mx-auto">
            {headline}
          </h2>
          <p className="mt-8 max-w-lg mx-auto text-base leading-7 text-[var(--text)]/70">
            {responseTimeText} response time.
          </p>
          <Link
            href={buttonUrl}
            className="mt-10 inline-flex h-12 items-center justify-center rounded-full bg-[var(--text)] px-8 text-xs font-medium uppercase tracking-[0.2em] text-[var(--bg)] transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)]"
          >
            {buttonText}
          </Link>
        </div>
      </section>
    </FadeIn>
  );
}
