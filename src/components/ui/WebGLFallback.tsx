"use client";

import Link from "next/link";
import { getContent } from "@/lib/content";

interface WebGLFallbackProps {
  reason?: "unsupported" | "lost" | "render-error";
  onRetry?: () => void;
}

export function WebGLFallback({ reason = "unsupported", onRetry }: WebGLFallbackProps) {
  const { owner, skipTabLabel } = getContent();

  const heading =
    reason === "lost"
      ? "The 3D shrine paused"
      : reason === "render-error"
        ? "Could not unfold the 3D scene"
        : "3D view is unavailable here";

  const message =
    reason === "lost"
      ? "Your browser paused the graphics context. You can reload the shrine or read every project immediately in the plain view."
      : "Your browser or device does not have WebGL enabled right now. Every chapter, project, and link is ready in the fast plain view.";

  return (
    <div className="relative flex min-h-[100dvh] w-full items-center justify-center overflow-hidden bg-soot px-5 py-12 text-ivory">
      <div aria-hidden="true" className="kaavad-ember-glow pointer-events-none absolute inset-0" />

      <div className="kaavad-panel relative w-full max-w-md rounded-sm border border-label-red/60 bg-soot-soft/95 p-7 text-center sm:p-9">
        <div
          aria-hidden="true"
          className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full border border-brass/50 bg-label-red/25 text-flame"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 5h16v14H4z" />
            <path d="M12 5v14" />
            <path d="M9.5 12h.01" />
            <path d="M14.5 12h.01" />
          </svg>
        </div>

        <p className="text-xs font-medium uppercase tracking-[0.2em] text-brass">
          {owner.name}
        </p>
        <h1 className="mt-2 font-display text-2xl tracking-wide text-ivory sm:text-3xl">
          {heading}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ivory-muted">
          {message}
        </p>

        <div className="mt-7 flex flex-col items-stretch justify-center gap-3 sm:flex-row">
          <Link
            href="/skip"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-sm border border-brass/60 bg-label-red px-5 py-2.5 text-sm font-medium text-ivory transition-colors duration-200 hover:border-flame hover:bg-label-red-deep"
          >
            <span>{skipTabLabel}</span>
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M6 3.5 10.5 8 6 12.5" />
            </svg>
          </Link>

          {onRetry ? (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-sm border border-ivory/25 bg-transparent px-5 py-2.5 text-sm font-medium text-ivory/90 transition-colors duration-200 hover:border-flame hover:text-flame"
            >
              Retry 3D shrine
            </button>
          ) : null}
        </div>

        <p className="mt-6 text-xs text-ivory-muted/80">
          {owner.tagline}
        </p>
      </div>
    </div>
  );
}
