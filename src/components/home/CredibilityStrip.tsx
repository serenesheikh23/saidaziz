import { FadeIn } from "@/components/FadeIn";

interface CredibilityStripProps {
  credentials: string[];
  featuredWith: string[];
}

export default function CredibilityStrip({
  credentials,
  featuredWith,
}: CredibilityStripProps) {
  const items = [
    ...credentials,
    ...(featuredWith.length > 0 ? [featuredWith.join(" · ")] : []),
  ];

  return (
    <FadeIn>
      <section
        id="credibility"
        className="mx-auto w-full max-w-7xl px-5 py-28 sm:px-8 sm:py-36 lg:py-48"
      >
        <div className="flex flex-col divide-y divide-white/10 sm:flex-row sm:items-center sm:divide-x sm:divide-y-0">
          {items.map((item, index) => (
            <p
              key={index}
              className="label-caps flex-1 py-4 text-center text-[var(--text-muted)] sm:px-6 sm:py-2"
            >
              {item}
            </p>
          ))}
        </div>
      </section>
    </FadeIn>
  );
}