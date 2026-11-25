import type { Metadata } from "next";
import { readSite } from "@/lib/content";

type PolicyBlock = {
  heading: string | null;
  body: string;
};

function parsePolicies(raw: string): PolicyBlock[] {
  return raw
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => {
      const lines = block.split("\n");
      const firstLine = lines[0]?.trim() ?? "";
      const headingCandidate = lines.join(" ").trim();

      if (headingCandidate.startsWith("## ")) {
        return {
          heading: firstLine.slice(3).trim(),
          body: lines.slice(1).join("\n").trim(),
        };
      }

      return { heading: null, body: block };
    });
}

export function generateMetadata(): Metadata {
  return {
    title: "Policies",
    description:
      "Shipping, returns, print quality, privacy and contact information for print orders.",
  };
}

export default function PoliciesPage() {
  const site = readSite();
  const raw = site.policiesText || "";
  const blocks = parsePolicies(raw);
  const showPlaceholder = raw.toLowerCase().includes("[replace");

  return (
    <div className="mx-auto w-full max-w-3xl px-5 pb-28 pt-32 sm:px-8 sm:pb-36 sm:pt-40">
      <header>
        {showPlaceholder ? (
          <p className="inline-flex rounded-full border border-[#E53935]/40 bg-[#E53935]/10 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.18em] text-[#E53935]">
            Placeholder &mdash; replace before launch
          </p>
        ) : null}
        <h1 className="mt-6 font-display text-5xl leading-[1.06] tracking-tight text-[#EDEDED] sm:text-6xl">
          Policies
        </h1>
        <p className="mt-5 max-w-xl text-base leading-7 text-[#9A9A9F]">
          The practical details behind every print order, from production and
          delivery to returns and privacy.
        </p>
      </header>

      <div className="mt-12 border-t border-white/5 pt-10 sm:mt-14">
        {blocks.length > 0 ? (
          <div className="space-y-10">
            {blocks.map((block, index) => (
              <section key={`${index}-${block.heading ?? "text"}`}>
                {block.heading ? (
                  <h2 className="font-display text-2xl tracking-tight text-[#EDEDED] sm:text-3xl">
                    {block.heading}
                  </h2>
                ) : null}
                {block.body ? (
                  <p
                    className={`whitespace-pre-line text-base leading-8 text-[#C9C9CC] ${
                      block.heading ? "mt-3" : ""
                    }`}
                  >
                    {block.body}
                  </p>
                ) : null}
              </section>
            ))}
          </div>
        ) : (
          <p className="text-base leading-8 text-[#9A9A9F]">
            Policies are being finalised.
          </p>
        )}
      </div>
    </div>
  );
}
