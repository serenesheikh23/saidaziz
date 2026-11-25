"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { deletePhotoAction } from "./actions";

export function DeletePhotoButton({
  slug,
  title,
}: {
  slug: string;
  title: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function remove() {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;

    startTransition(async () => {
      const result = await deletePhotoAction(slug);
      if ("error" in result) {
        window.alert(result.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <button
      type="button"
      onClick={remove}
      disabled={isPending}
      className="rounded-md border border-[#3A3A3E] px-2 py-1 text-xs text-[#9A9A9F] transition-colors hover:border-[#E53935] hover:text-[#EF5350] disabled:cursor-not-allowed disabled:opacity-30"
    >
      {isPending ? "Deleting..." : "Delete"}
    </button>
  );
}
