"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "saidaziz-preview-dismissed";

export function PreviewBadgeDismiss() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setVisible(window.localStorage.getItem(STORAGE_KEY) !== "1");
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  if (!visible) return null;

  function dismiss() {
    window.localStorage.setItem(STORAGE_KEY, "1");
    setVisible(false);
  }

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 z-40 max-w-[calc(100vw-2rem)] rounded-lg border border-[#E53935]/30 bg-[#2A2A2D]/95 px-4 py-3 shadow-2xl shadow-black/50 backdrop-blur sm:max-w-sm"
    >
      <div className="flex items-start gap-3">
        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#E53935]" />
        <p className="text-xs leading-5 text-[#EDEDED]">
          <span className="font-semibold">Preview mode:</span> placeholder
          content
        </p>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss preview notice"
          className="-mr-1 -mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-lg leading-none text-[#9A9A9F] transition-colors hover:text-[#EDEDED]"
        >
          &times;
        </button>
      </div>
    </div>
  );
}
