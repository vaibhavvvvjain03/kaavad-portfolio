"use client";

import { getContent } from "@/lib/content";
import { useKaavadStore } from "@/lib/store";

export function Hint() {
  const state = useKaavadStore((s) => s.state);
  const isClosing = useKaavadStore((s) => s.isClosing);
  const reducedMotion = useKaavadStore((s) => s.reducedMotion);
  const unlockAudio = useKaavadStore((s) => s.unlockAudio);
  const requestOpen = useKaavadStore((s) => s.requestOpen);
  const { hints } = getContent();

  const text = isClosing ? "" : hints[state];

  if (!text) {
    return (
      <div
        aria-live="polite"
        className="min-h-[44px] pointer-events-none opacity-0"
      />
    );
  }

  if (state === "closed" && !isClosing) {
    return (
      <div aria-live="polite" className="flex justify-center">
        <button
          type="button"
          onClick={() => {
            unlockAudio();
            requestOpen();
          }}
          className={`inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-full border border-flame/50 bg-soot-soft/80 px-5 py-2.5 text-sm font-medium tracking-[0.04em] text-ivory backdrop-blur-md transition-colors duration-200 hover:border-flame hover:bg-label-red/35 ${
            reducedMotion ? "" : "kaavad-hint-pulse"
          }`}
        >
          <span
            aria-hidden="true"
            className={`h-2 w-2 rounded-full bg-flame shadow-[0_0_8px_rgba(255,138,43,0.9)] ${
              reducedMotion ? "" : "kaavad-dot-pulse"
            }`}
          />
          <span>{text}</span>
        </button>
      </div>
    );
  }

  return (
    <div aria-live="polite" className="flex justify-center">
      <div className="pointer-events-none inline-flex min-h-[44px] items-center gap-2 rounded-full border border-ivory/20 bg-soot-soft/65 px-4 py-2 text-xs font-medium tracking-[0.05em] text-ivory/90 backdrop-blur-sm sm:text-sm">
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 rotate-45 bg-brass/90"
        />
        <span>{text}</span>
      </div>
    </div>
  );
}
