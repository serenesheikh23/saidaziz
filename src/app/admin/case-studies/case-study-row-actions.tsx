"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  deleteCaseStudyAction,
  setCaseStudyPublishedAction,
} from "./actions";

export function CaseStudyRowActions({
  slug,
  title,
  published,
}: {
  slug: string;
  title: string;
  published: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function togglePublished() {
    startTransition(async () => {
      const result = await setCaseStudyPublishedAction(slug, !published);
      if ("error" in result) {
        window.alert(result.error);
        return;
      }
      router.refresh();
    });
  }

  function remove() {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;

    startTransition(async () => {
      const result = await deleteCaseStudyAction(slug);
      if ("error" in result) {
        window.alert(result.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={togglePublished}
        disabled={isPending}
        className="rounded-md border border-[#3A3A3E] px-2 py-1 text-xs text-[#9A9A9F] transition-colors hover:border-[#E53935] hover:text-[#EDEDED] disabled:cursor-not-allowed disabled:opacity-30"
      >
        {isPending ? "Saving..." : published ? "Unpublish" : "Publish"}
      </button>
      <button
        type="button"
        onClick={remove}
        disabled={isPending}
        className="rounded-md border border-[#3A3A3E] px-2 py-1 text-xs text-[#9A9A9F] transition-colors hover:border-[#E53935] hover:text-[#EF5350] disabled:cursor-not-allowed disabled:opacity-30"
      >
        Delete
      </button>
    </div>
  );
}
