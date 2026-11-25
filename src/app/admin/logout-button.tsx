"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function LogoutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleLogout() {
    setPending(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
      router.push("/admin/login");
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={pending}
      className="flex w-full items-center justify-center rounded-lg border border-[#3A3A3E] px-3 py-2 text-sm font-medium text-[#9A9A9F] transition-colors hover:border-[#E53935] hover:text-[#EDEDED] disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? "Signing out..." : "Log out"}
    </button>
  );
}
