import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { LogoutButton } from "./logout-button";

export const metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/photos", label: "Photos" },
  { href: "/admin/collections", label: "Collections" },
  { href: "/admin/case-studies", label: "Case Studies" },
  { href: "/admin/settings", label: "Site Settings" },
  { href: "/admin/site-copy", label: "Site Copy" },
] as const;

export default async function AdminLayout({
  children,
}: LayoutProps<"/admin">) {
  const h = await headers();
  const pathname = h.get("x-pathname") ?? "";

  if (pathname === "/admin/login" || pathname.startsWith("/admin/login/")) {
    return <>{children}</>;
  }

  const session = await getSession();
  if (!session) {
    redirect("/admin/login");
  }

  return (
    <div className="min-h-screen bg-[#1C1C1E] text-[#EDEDED]">
      <div className="mx-auto flex w-full max-w-7xl flex-col lg:flex-row">
        <aside className="w-full border-b border-[#3A3A3E] bg-[#242426] px-4 py-4 lg:min-h-screen lg:w-60 lg:shrink-0 lg:border-b-0 lg:border-r lg:px-5 lg:py-8">
          <div className="flex items-center justify-between gap-4 lg:block">
            <Link href="/admin" className="flex items-center gap-3">
              <span className="h-7 w-1 rounded-full bg-[#E53935]" />
              <span>
                <span className="block text-xs font-semibold uppercase tracking-[0.25em] text-[#E53935]">
                  Said
                </span>
                <span className="block text-sm font-medium text-[#EDEDED]">
                  Admin
                </span>
              </span>
            </Link>
            <div className="lg:hidden">
              <LogoutButton />
            </div>
          </div>

          <nav className="mt-4 flex gap-1 overflow-x-auto lg:mt-8 lg:flex-col lg:overflow-visible">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="shrink-0 rounded-lg px-3 py-2 text-sm font-medium text-[#9A9A9F] transition-colors hover:bg-[#323236] hover:text-[#EDEDED]"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-auto hidden border-t border-[#3A3A3E] pt-5 lg:block">
            <p className="mb-3 truncate text-xs text-[#6E6E73]">
              {session.email}
            </p>
            <LogoutButton />
          </div>
        </aside>

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
          {children}
        </main>
      </div>
    </div>
  );
}
