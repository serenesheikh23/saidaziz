"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  deleteCollectionAction,
  reorderCollectionsAction,
} from "./actions";

const buttonClass =
  "flex h-7 w-7 items-center justify-center rounded-md border border-[#3A3A3E] text-sm text-[#9A9A9F] transition-colors hover:border-[#E53935] hover:text-[#EDEDED] disabled:cursor-not-allowed disabled:opacity-30";

export function CollectionRowActions({
  slug,
  title,
  slugs,
  index,
}: {
  slug: string;
  title: string;
  slugs: string[];
  index: number;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function move(direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= slugs.length) return;

    const next = [...slugs];
    const current = next[index];
    const swap = next[target];
    if (!current || !swap) return;
    next[index] = swap;
    next[target] = current;

    startTransition(async () => {
      const result = await reorderCollectionsAction(next);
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
      const result = await deleteCollectionAction(slug);
      if ("error" in result) {
        window.alert(result.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="flex items-center justify-end gap-1">
      <button
        type="button"
        onClick={() => move(-1)}
        disabled={isPending || index === 0}
        aria-label={`Move ${title} up`}
        title="Move up"
        className={buttonClass}
      >
        &uarr;
      </button>
      <button
        type="button"
        onClick={() => move(1)}
        disabled={isPending || index === slugs.length - 1}
        aria-label={`Move ${title} down`}
        title="Move down"
        className={buttonClass}
      >
        &darr;
      </button>
      <button
        type="button"
        onClick={remove}
        disabled={isPending}
        className="ml-1 h-7 rounded-md border border-[#3A3A3E] px-2 text-xs text-[#9A9A9F] transition-colors hover:border-[#E53935] hover:text-[#EF5350] disabled:cursor-not-allowed disabled:opacity-30"
      >
        Delete
      </button>
    </div>
  );
}
