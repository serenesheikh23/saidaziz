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
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E53935] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1C1C1E]";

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

  return (
    <header
      className={`fixed top-0 w-full z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-white/5 bg-[#1C1C1E]/85 backdrop-blur-md"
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
          <motion.nav
            key="menu"
            aria-label="Mobile"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.35, ease: "easeOut" }}
            className="fixed right-0 top-0 z-50 flex h-full w-[80%] max-w-xs flex-col border-l border-white/10 bg-[#1C1C1E] px-6 py-5 md:hidden"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-[0.32em] text-[#6E6E73]">
                Menu
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className={`flex h-10 w-10 items-center justify-center text-2xl leading-none text-[#9A9A9F] hover:text-[#EDEDED] ${focusRing}`}
              >
                &times;
              </button>
            </div>

            <div className="mt-14 flex flex-col gap-7">
              {LINKS.map((link) => {
                const active = isActive(pathname, link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className={`font-display text-3xl tracking-tight transition-colors ${focusRing} ${
                      active ? "text-[#E53935]" : "text-[#EDEDED]"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </div>

            <Link
              href="/custom-order"
              onClick={() => setOpen(false)}
              className={`mt-8 inline-flex h-12 items-center justify-center rounded-full border border-white/25 px-6 text-[10px] font-medium uppercase tracking-[0.2em] text-[#EDEDED] transition-colors hover:border-[#EDEDED] hover:bg-white/5 ${focusRing}`}
            >
              Request a Quote
            </Link>

            <Link
              href="/policies"
              onClick={() => setOpen(false)}
              className={`mt-6 text-[10px] uppercase tracking-[0.3em] text-[#6E6E73] transition-colors hover:text-[#EDEDED] ${focusRing}`}
            >
              Policies
            </Link>

            <div className="mt-auto border-t border-white/10 pt-6">
              <p className="text-[10px] uppercase tracking-[0.3em] text-[#6E6E73]">
                Said Aziz Photography
              </p>
              <p className="mt-2 text-xs text-[#9A9A9F]">
                Light, shadow and silence.
              </p>
            </div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
