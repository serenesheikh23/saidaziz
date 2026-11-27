import { FadeIn } from "@/components/FadeIn";
import { isPlaceholder, PlaceholderNote } from "@/lib/placeholder";

interface Testimonial {
  quote: string;
  name: string;
  context: string;
}

interface TestimonialsProps {
  quotes: Testimonial[];
}

export default function Testimonials({ quotes }: TestimonialsProps) {
  const hasRealQuote = quotes.some(
    (q) => q.quote && !isPlaceholder(q.quote)
  );

  if (!hasRealQuote) {
    return null;
  }

  return (
    <FadeIn>
      <section
        id="testimonials"
        className="mx-auto w-full max-w-7xl px-5 py-28 sm:px-8 sm:py-36 lg:py-48 border-t border-white/10 pt-12"
      >
        <div className="flex flex-col gap-5 border-t border-white/10 pt-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.35em] text-[var(--accent)]">
              What People Say
            </p>
            <h2 className="mt-3 font-display text-5xl tracking-[-0.03em] text-[var(--text)] sm:text-6xl md:text-7xl">
              What People Say
            </h2>
          </div>
        </div>

        <div className="mt-20 grid gap-16 sm:grid-cols-2 lg:grid-cols-2">
          {quotes.map((quote, index) => {
            const isPlaceholderQuote = isPlaceholder(quote.quote);

            return (
              <article key={index} className="flex flex-col gap-4">
                <blockquote className="font-display italic text-2xl leading-snug text-[var(--text)] sm:text-3xl">
                  {isPlaceholderQuote ? (
                    <PlaceholderNote value={quote.quote} fallback="testimonial quote" />
                  ) : (
                    <p className="border-l-2 border-[var(--accent)] pl-4">
                      <span className="text-[var(--accent)]" aria-hidden="true">&ldquo;</span>
                      {" "}{quote.quote}{" "}
                      <span className="text-[var(--accent)]" aria-hidden="true">&rdquo;</span>
                    </p>
                  )}
                </blockquote>
                <div className="flex items-baseline gap-2">
                  <cite className="font-medium text-[var(--text)]">
                    {quote.name}
                  </cite>
                  <span className="text-[var(--text)]/50">·</span>
                  <span className="text-[var(--text-faint)]">{quote.context}</span>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </FadeIn>
  );
}
