import { FadeIn } from "@/components/FadeIn";

interface StepProps {
  title: string;
  copy: string;
}

function Step({ title, copy }: StepProps) {
  return (
    <article className="flex gap-4">
      <span className="shrink-0 w-12 h-12 rounded-full border border-[var(--accent)] flex items-center justify-center font-display text-xl text-[var(--text)]">
        {title.charAt(0)}
      </span>
      <div>
        <h3 className="font-display text-xl leading-snug text-[var(--text)]">
          {title}
        </h3>
        <p className="mt-2 text-base leading-7 text-[var(--text)]/70">{copy}</p>
      </div>
    </article>
  );
}

interface HowItWorksProps {
  title: string;
  steps: StepProps[];
}

export default function HowItWorks({ title, steps }: HowItWorksProps) {
  return (
    <FadeIn>
      <section
        id="how-it-works"
        className="mx-auto w-full max-w-7xl px-5 py-28 sm:px-8 sm:py-36 lg:py-48"
      >
        <div className="flex flex-col gap-5 border-t border-white/10 pt-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.35em] text-[var(--accent)]">
              How It Works
            </p>
            <h2 className="mt-3 font-display text-5xl tracking-[-0.03em] text-[var(--text)] sm:text-6xl md:text-7xl">
              {title}
            </h2>
          </div>
        </div>

        <div className="mt-20 flex items-center justify-center gap-8 sm:gap-16 lg:grid lg:grid-cols-4">
          {steps.map((step, index) => (
            <Step key={index} title={step.title} copy={step.copy} />
          ))}
        </div>
      </section>
    </FadeIn>
  );
}
