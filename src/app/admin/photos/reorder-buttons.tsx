"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { reorderPhotosAction } from "./actions";

export function ReorderButtons({
  slugs,
  index,
}: {
  slugs: string[];
  index: number;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function move(direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= slugs.length) return;

    const next = [...slugs];
    const current = next[index];
    const swap = next[target];
    if (!current || !swap) return;
    next[index] = swap;
    next[target] = current;

    setError(null);
    startTransition(async () => {
      const result = await reorderPhotosAction(next);
      if ("error" in result) {
        setError(result.error);
        return;
      }
      router.refresh();
    });
  }

  const buttonClass =
    "flex h-7 w-7 items-center justify-center rounded-md border border-[#3A3A3E] text-sm text-[#9A9A9F] transition-colors hover:border-[#E53935] hover:text-[#EDEDED] disabled:cursor-not-allowed disabled:opacity-30";

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => move(-1)}
          disabled={isPending || index === 0}
          aria-label="Move up"
          title="Move up"
          className={buttonClass}
        >
          &uarr;
        </button>
        <button
          type="button"
          onClick={() => move(1)}
          disabled={isPending || index === slugs.length - 1}
          aria-label="Move down"
          title="Move down"
          className={buttonClass}
        >
          &darr;
        </button>
      </div>
      {error ? (
        <span role="alert" className="max-w-40 text-right text-[11px] text-[#EF5350]">
          {error}
        </span>
      ) : null}
    </div>
  );
}
