"use client";

import { getContent } from "@/lib/content";
import { useKaavadStore } from "@/lib/store";

export function BackControl() {
  const state = useKaavadStore((s) => s.state);
  const isClosing = useKaavadStore((s) => s.isClosing);
  const requestClose = useKaavadStore((s) => s.requestClose);
  const { backLabel } = getContent();

  const visible = (state === "open" || state === "popup") && !isClosing;

  return (
    <button
      type="button"
      onClick={requestClose}
      aria-label={backLabel}
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      disabled={!visible}
      className={`inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center gap-2 rounded-full border border-brass/45 bg-soot-soft/85 px-3.5 py-2 text-xs font-medium tracking-[0.04em] text-ivory backdrop-blur-md transition-all duration-300 hover:border-flame hover:bg-label-red/50 sm:text-sm ${
        visible
          ? "pointer-events-auto translate-y-0 opacity-100"
          : "pointer-events-none translate-y-2 opacity-0"
      }`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-4 w-4 shrink-0 text-flame"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M19 12H5" />
        <path d="m11 18-6-6 6-6" />
      </svg>
      <span>{backLabel}</span>
    </button>
  );
}
