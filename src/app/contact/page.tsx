import type { Metadata } from "next";
import Link from "next/link";
import ContactForm from "@/components/ContactForm";
import { readSite } from "@/lib/content";

export function generateMetadata(): Metadata {
  return {
    title: "Contact",
    description: "Enquiries and commissions.",
  };
}

export default function ContactPage() {
  const site = readSite();

  const socials = [
    { label: "Instagram", href: site.socialLinks.instagram },
    { label: "Behance", href: site.socialLinks.behance },
  ].filter((social) => social.href.trim() !== "");

  return (
    <div className="mx-auto w-full max-w-6xl px-5 pb-28 pt-32 sm:px-8 sm:pb-36 sm:pt-40">
      <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.38em] text-[#E53935]">
            Contact
          </p>
          <h1 className="mt-4 font-display text-5xl leading-[1.05] tracking-tight text-[#EDEDED] sm:text-6xl">
            Get in touch
          </h1>
          <p className="mt-5 max-w-md text-base leading-7 text-[#9A9A9F]">
            For print enquiries, collaborations or commissions, send a note
            below. Tell me a little about what you are looking for and I will
            reply as soon as I can.
          </p>
          <p className="mt-4 text-sm text-[#9A9A9F]">
            Looking for a custom size or frame?{" "}
            <Link
              href="/custom-order"
              className="text-[#EDEDED] underline decoration-[#E53935] underline-offset-4 hover:text-[#E53935]"
            >
              Request a custom order
            </Link>
            .
          </p>

          <div className="mt-10 border-t border-white/5 pt-6">
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#6E6E73]">
              Email
            </p>
            <a
              href={`mailto:${site.contactEmail}`}
              className="mt-2 inline-block text-sm text-[#EDEDED] underline decoration-[#E53935] decoration-2 underline-offset-4 transition-colors hover:text-[#E53935]"
            >
              {site.contactEmail}
            </a>
          </div>

          {socials.length > 0 ? (
            <div className="mt-6 border-t border-white/5 pt-6">
              <p className="text-[10px] uppercase tracking-[0.3em] text-[#6E6E73]">
                Elsewhere
              </p>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
                {socials.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-[#9A9A9F] transition-colors hover:text-[#EDEDED]"
                  >
                    {social.label}
                  </a>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <ContactForm />
      </div>
    </div>
  );
}
