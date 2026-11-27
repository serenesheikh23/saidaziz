"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/work", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)]";

function isActive(pathname: string, href: string): boolean {
  return href === "/"
    ? pathname === "/"
    : pathname === href || pathname.startsWith(`${href}/`);
}

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 50);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Track if we've scrolled past 80px for header background
  const [scrolledPast80, setScrolledPast80] = useState(false);

  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      setScrolledPast80(window.scrollY >= 80);
    });
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <header
      className={`fixed top-0 w-full z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-[var(--hairline)] bg-[rgba(28,28,30,0.80)] backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link
          href="/"
          onClick={() => setOpen(false)}
          className={`flex items-baseline gap-2.5 ${focusRing}`}
        >
          <span className="font-display text-lg font-medium tracking-tight text-[#EDEDED]">
            Said Aziz
          </span>
          <span className="hidden text-[10px] uppercase tracking-[0.32em] text-[#6E6E73] sm:inline">
            Photography
          </span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Primary">
          {LINKS.map((link) => {
            const active = isActive(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative text-[11px] font-medium uppercase tracking-[0.22em] transition-colors ${focusRing} ${
                  active
                    ? "text-[#EDEDED]"
                    : "text-[#9A9A9F] hover:text-[#EDEDED]"
                }`}
              >
                {link.label}
                {active ? (
                  <span className="absolute -bottom-2 left-0 h-px w-full bg-[#E53935]" />
                ) : null}
              </Link>
            );
          })}
          <Link
            href="/custom-order"
            className={`inline-flex h-9 items-center justify-center rounded-full border border-white/25 px-4 text-[10px] font-medium uppercase tracking-[0.2em] text-[#EDEDED] transition-colors hover:border-[#EDEDED] hover:bg-white/5 ${focusRing}`}
          >
            Request a Quote
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          aria-expanded={open}
          className={`flex h-10 w-10 flex-col items-center justify-center gap-1.5 md:hidden ${focusRing}`}
        >
          <span className="h-px w-5 bg-[#EDEDED]" />
          <span className="h-px w-5 bg-[#EDEDED]" />
        </button>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.button
            key="overlay"
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className={`fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden ${focusRing}`}
          />
        ) : null}

{open ? (
  <div
    aria-label="Mobile menu"
    role="dialog"
    aria-modal="true"
    className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/80 backdrop-blur-md"
  >
    <button
      aria-label="Close menu"
      onClick={() => setOpen(false)}
      className="absolute top-4 right-4 text-2xl text-text-faint hover:text-close focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-[var(--bg)]"
    >
      {"\u00D7"}
    </button>

    <div className="flex flex-col items-center gap-8">
      {/* Navigation links with section-index numbers */}
      <div className="flex flex-col gap-4">
        {LINKS.map((link) => {
          const active = isActive(pathname, link.href);
          const index = LINKS.indexOf(link) + 1;
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              aria-label={link.label}
              className={`font-display text-5xl tracking-tight text-text transition-colors ${
                active ? "text-accent" : "text-text-faint"
              } pt-8`}
            >
              <span className="section-index">{index.toString().padStart(2, "0")}</span>
              {link.label}
            </Link>
          );
        })}
      </div>

      {/* Contact information */}
      <div className="mt-8 text-center">
        <p className="text-[10px] uppercase tracking-[0.3em] text-text-faint">
          Said Aziz Photography
        </p>
        <p className="mt-2 text-base leading-6 text-text">
          aziz.perspectives@gmail.com · +1 778-322-6565
        </p>
        <div className="mt-4">
          <a
            href="https://instagram.com/saidazizphoto"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block text-[10px] uppercase tracking-[0.3em] text-text-faint hover:text-close"
          >
            Instagram
          </a>
        </div>
      </div>
    </div>
  </div>
) : null}
      </AnimatePresence>
    </header>
  );
}
