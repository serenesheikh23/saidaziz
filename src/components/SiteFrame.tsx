"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import Navbar from "./Navbar";

export default function SiteFrame({
  children,
  footer,
  badge,
}: {
  children: ReactNode;
  footer: ReactNode;
  badge: ReactNode;
}) {
  const pathname = usePathname();

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return <>{children}</>;
  }

  return (
    <>
      <Navbar />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      {footer}
      {badge}
    </>
  );
}
