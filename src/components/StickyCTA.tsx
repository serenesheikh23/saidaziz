"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

function isExcluded(pathname: string): boolean {
  return (
    pathname === "/custom-order" ||
    pathname.startsWith("/custom-order/") ||
    pathname === "/admin" ||
    pathname.startsWith("/admin/")
  );
}

export default function StickyCTA() {
  const pathname = usePathname();
  const sentinelRef = useRef<HTMLDivElement>(null);
  const [scrollState, setScrollState] = useState<{
    path: string;
    pastHero: boolean;
  }>({ path: pathname, pastHero: false });
  const [viewerOpen, setViewerOpen] = useState(false);
  const excluded = isExcluded(pathname);

  useEffect(() => {
    if (excluded) return;

    const hero = document.getElementById("hero");
    const sentinel = sentinelRef.current;

    if (hero) {
      const observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry) {
            setScrollState({
              path: pathname,
              pastHero: !entry.isIntersecting,
            });
          }
        },
        { threshold: 0 }
      );
      observer.observe(hero);
      return () => observer.disconnect();
    }

    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setScrollState({
            path: pathname,
            pastHero: !entry.isIntersecting,
          });
        }
      },
      { threshold: 0 }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [excluded, pathname]);

  useEffect(() => {
    const body = document.body;
    const update = () => setViewerOpen(body.dataset.photoViewer === "open");
    update();
    const observer = new MutationObserver(update);
    observer.observe(body, {
      attributes: true,
      attributeFilter: ["data-photo-viewer"],
    });
    return () => observer.disconnect();
  }, []);

  if (excluded) return null;

  const pastHero = scrollState.path === pathname && scrollState.pastHero;
  const visible = pastHero && !viewerOpen;

  return (
    <>
      <div
        ref={sentinelRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-[400px] h-px w-px"
      />
      <div
        aria-hidden={!visible}
        className={`fixed inset-x-4 bottom-0 z-40 flex justify-center pb-[calc(env(safe-area-inset-bottom)+1rem)] transition-all duration-300 ease-out sm:inset-x-auto sm:right-6 sm:justify-end ${
          visible
            ? "translate-y-0 opacity-100"
            : "pointer-events-none translate-y-3 opacity-0"
        }`}
      >
        <Link
          href="/custom-order"
          tabIndex={visible ? 0 : -1}
          className="inline-flex h-12 w-full items-center justify-center rounded-full bg-[var(--text)] px-6 text-[10px] font-medium uppercase tracking-[0.22em] text-[var(--bg)] shadow-lg shadow-black/30 transition-colors duration-300 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)] sm:w-auto"
        >
          Request a Quote
        </Link>
      </div>
    </>
  );
}
