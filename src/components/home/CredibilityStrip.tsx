import { FadeIn } from "@/components/FadeIn";

interface CredibilityStripProps {
  credentials: string[];
  featuredWith: string[];
}

export default function CredibilityStrip({
  credentials,
  featuredWith,
}: CredibilityStripProps) {
  return (
    <FadeIn>
      <section
        id="credibility"
        className="mx-auto w-full max-w-7xl px-5 py-28 sm:px-8 sm:py-36 lg:py-48 border-t border-white/10 pt-12"
      >
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 text-center sm:text-left">
          {credentials.map((credential, index) => (
            <div key={index} className="px-4 py-6 border border-[var(--accent)]/30 rounded-xl bg-[var(--surface-1)]">
              <span className="block text-[10px] font-medium uppercase tracking-[0.3em] text-[var(--accent)]">
                Credential
              </span>
              <p className="mt-2 text-base leading-7 text-[var(--text)]">
                {credential}
              </p>
            </div>
          ))}
          {featuredWith.length > 0 ? (
            <div className="col-span-full sm:col-span-2 lg:col-span-3 px-4 py-6 border border-[var(--accent)]/30 rounded-xl bg-[var(--surface-1)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 sm:gap-0">
              <div>
                <span className="block text-[10px] font-medium uppercase tracking-[0.3em] text-[var(--accent)]">
                  Featured in / Worked with
                </span>
                <p className="mt-2 text-base leading-7 text-[var(--text)]">
                  {featuredWith.join(" · ")}
                </p>
              </div>
            </div>
          ) : null}
        </div>
      </section>
    </FadeIn>
  );
}
