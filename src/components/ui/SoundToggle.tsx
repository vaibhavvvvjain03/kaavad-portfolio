"use client";

import { getContent } from "@/lib/content";
import { useKaavadStore } from "@/lib/store";

export function SoundToggle() {
  const soundEnabled = useKaavadStore((s) => s.soundEnabled);
  const toggleSound = useKaavadStore((s) => s.toggleSound);
  const unlockAudio = useKaavadStore((s) => s.unlockAudio);
  const { sound } = getContent();

  const label = soundEnabled ? sound.unmutedLabel : sound.mutedLabel;

  const handleToggle = () => {
    // Always unlock Web Audio on user gesture before flipping sound state
    unlockAudio();
    toggleSound();
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={soundEnabled}
      aria-label={label}
      title={label}
      className={`group inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-2 rounded-full border px-3 py-2 backdrop-blur-md transition-all duration-200 ${
        soundEnabled
          ? "border-flame/80 bg-soot-soft/85 text-flame shadow-[0_0_16px_rgba(255,138,43,0.22),inset_0_0_0_1px_rgba(255,138,43,0.2)]"
          : "border-ivory/25 bg-soot-soft/75 text-ivory/80 hover:border-brass/60 hover:text-ivory"
      }`}
    >
      {soundEnabled ? (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="h-5 w-5 shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M11 5 6.5 9H3v6h3.5L11 19V5Z" />
          <path d="M15.5 8.5a5 5 0 0 1 0 7" />
          <path d="M18.8 5.8a9 9 0 0 1 0 12.4" />
        </svg>
      ) : (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="h-5 w-5 shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M11 5 6.5 9H3v6h3.5L11 19V5Z" />
          <path d="m21 9-6 6" />
          <path d="m15 9 6 6" />
        </svg>
      )}
      <span className="hidden text-xs font-medium tracking-[0.04em] sm:inline">
        {label}
      </span>
    </button>
  );
}
