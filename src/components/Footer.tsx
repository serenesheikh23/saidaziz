import Link from "next/link";
import { readSite } from "@/lib/content";

export default function Footer() {
  const site = readSite();

  const socials = [
    { label: "Instagram", href: site.socialLinks.instagram },
    { label: "X", href: site.socialLinks.x },
    { label: "Behance", href: site.socialLinks.behance },
    { label: "Website", href: site.socialLinks.website },
  ].filter((social) => social.href.trim() !== "");

  return (
    <footer className="border-t border-white/5 bg-[#18181A]">
      <div className="mx-auto w-full max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
        <div className="flex flex-col gap-10 md:flex-row md:justify-between">
          <div className="max-w-sm">
            <p className="font-display text-2xl tracking-tight text-[#EDEDED]">
              {site.siteTitle}
            </p>
            <p className="mt-2 text-sm leading-6 text-[#9A9A9F]">
              {site.tagline}
            </p>
            <a
              href={`mailto:${site.contactEmail}`}
              className="mt-5 inline-block text-sm text-[#EDEDED] underline decoration-[#E53935] decoration-2 underline-offset-4 transition-colors hover:text-[#E53935]"
            >
              {site.contactEmail}
            </a>
          </div>

          <div className="flex flex-col gap-8 sm:flex-row sm:gap-16">
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-[#6E6E73]">
                Explore
              </p>
              <nav className="mt-4 flex flex-col gap-2.5 text-sm">
                <Link
                  href="/portfolio"
                  className="text-[#9A9A9F] transition-colors hover:text-[#EDEDED]"
                >
                  Portfolio
                </Link>
                <Link
                  href="/work"
                  className="text-[#9A9A9F] transition-colors hover:text-[#EDEDED]"
                >
                  Work
                </Link>
                <Link
                  href="/about"
                  className="text-[#9A9A9F] transition-colors hover:text-[#EDEDED]"
                >
                  About
                </Link>
                <Link
                  href="/contact"
                  className="text-[#9A9A9F] transition-colors hover:text-[#EDEDED]"
                >
                  Contact
                </Link>
                <Link
                  href="/policies"
                  className="text-[#9A9A9F] transition-colors hover:text-[#EDEDED]"
                >
                  Policies
                </Link>
                {process.env.NEXT_PUBLIC_GUIDE_LIVE === "1" && (
                  <Link
                    href="/guide"
                    className="text-[#9A9A9F] transition-colors hover:text-[#EDEDED]"
                  >
                    Guide
                  </Link>
                )}
              </nav>
            </div>

            {socials.length > 0 ? (
              <div>
                <p className="text-[10px] uppercase tracking-[0.3em] text-[#6E6E73]">
                  Elsewhere
                </p>
                <div className="mt-4 flex flex-col gap-2.5 text-sm">
                  {socials.map((social) => (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#9A9A9F] transition-colors hover:text-[#EDEDED]"
                    >
                      {social.label}
                    </a>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-white/5 pt-6 text-xs text-[#6E6E73] sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {new Date().getFullYear()} {site.siteTitle}. All rights
            reserved.
          </p>
          <p>Fine art photography</p>
        </div>
      </div>
    </footer>
  );
}
