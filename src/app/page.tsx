"use client";

import React, { Component, useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Canvas, type RootState } from "@react-three/fiber";
import { getContent } from "@/lib/content";
import { useKaavadStore } from "@/lib/store";
import { SoundToggle } from "@/components/ui/SoundToggle";
import { SkipTab } from "@/components/ui/SkipTab";
import { Hint } from "@/components/ui/Hint";
import { BackControl } from "@/components/ui/BackControl";
import { WebGLFallback } from "@/components/ui/WebGLFallback";

const Experience = dynamic(() => import("@/components/scene/Experience"), {
  ssr: false,
});

interface ErrorBoundaryProps {
  children: React.ReactNode;
  onError?: () => void;
  fallback: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class SceneErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  override componentDidCatch(): void {
    this.props.onError?.();
  }

  override render(): React.ReactNode {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

type WebGLStatus = "checking" | "supported" | "unsupported" | "lost" | "render-error";

function detectWebGLSupport(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { powerPreference: "high-performance" }) ??
      canvas.getContext("webgl", { powerPreference: "high-performance" }) ??
      canvas.getContext("experimental-webgl");
    if (!gl) return false;
    if ("getExtension" in gl && typeof gl.getExtension === "function") {
      const loseCtx = gl.getExtension("WEBGL_lose_context");
      loseCtx?.loseContext();
    }
    return true;
  } catch {
    return false;
  }
}

function CornerOrnament({ position }: { position: "tl" | "tr" | "bl" | "br" }) {
  const rotation =
    position === "tl"
      ? ""
      : position === "tr"
        ? "rotate-90"
        : position === "br"
          ? "rotate-180"
          : "-rotate-90";

  const placement =
    position === "tl"
      ? "top-2.5 left-2.5 sm:top-4 sm:left-4"
      : position === "tr"
        ? "top-2.5 right-2.5 sm:top-4 sm:right-4"
        : position === "br"
          ? "bottom-2.5 right-2.5 sm:bottom-4 sm:right-4"
          : "bottom-2.5 left-2.5 sm:bottom-4 sm:left-4";

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 36 36"
      className={`pointer-events-none absolute h-7 w-7 sm:h-9 sm:w-9 ${placement} ${rotation} text-brass/45`}
      fill="none"
    >
      <path d="M2 34V6a4 4 0 0 1 4-4h28" stroke="currentColor" strokeWidth="1" />
      <path
        d="M6.5 28V8.5a2 2 0 0 1 2-2H28"
        stroke="#B5301F"
        strokeOpacity="0.65"
        strokeWidth="0.9"
      />
      <rect
        x="4.5"
        y="4.5"
        width="4"
        height="4"
        transform="rotate(45 6.5 6.5)"
        fill="#B5301F"
        fillOpacity="0.7"
        stroke="currentColor"
        strokeWidth="0.7"
      />
    </svg>
  );
}

export default function HomePage() {
  const content = getContent();
  const state = useKaavadStore((s) => s.state);
  const isClosing = useKaavadStore((s) => s.isClosing);
  const setReducedMotion = useKaavadStore((s) => s.setReducedMotion);

  const [webglStatus, setWebglStatus] = useState<WebGLStatus>("checking");
  const [canvasKey, setCanvasKey] = useState(0);
  const cleanupContextListenersRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(media.matches);

    const handleChange = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
    };

    media.addEventListener("change", handleChange);
    return () => {
      media.removeEventListener("change", handleChange);
    };
  }, [setReducedMotion]);

  useEffect(() => {
    const supported = detectWebGLSupport();
    setWebglStatus(supported ? "supported" : "unsupported");

    return () => {
      cleanupContextListenersRef.current?.();
      cleanupContextListenersRef.current = null;
    };
  }, []);

  const handleCreated = useCallback(({ gl }: RootState) => {
    cleanupContextListenersRef.current?.();
    const domElement = gl.domElement;

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      setWebglStatus("lost");
    };

    const handleContextRestored = () => {
      setWebglStatus("supported");
    };

    domElement.addEventListener("webglcontextlost", handleContextLost, false);
    domElement.addEventListener("webglcontextrestored", handleContextRestored, false);

    cleanupContextListenersRef.current = () => {
      domElement.removeEventListener("webglcontextlost", handleContextLost, false);
      domElement.removeEventListener("webglcontextrestored", handleContextRestored, false);
    };
  }, []);

  const handleRetry = useCallback(() => {
    cleanupContextListenersRef.current?.();
    cleanupContextListenersRef.current = null;
    const supported = detectWebGLSupport();
    setCanvasKey((k) => k + 1);
    setWebglStatus(supported ? "supported" : "unsupported");
  }, []);

  if (
    webglStatus === "unsupported" ||
    webglStatus === "lost" ||
    webglStatus === "render-error"
  ) {
    return <WebGLFallback reason={webglStatus} onRetry={handleRetry} />;
  }

  const showWatermark = state === "closed" && !isClosing;
  const showBack = (state === "open" || state === "popup") && !isClosing;

  return (
    <main className="relative h-[100dvh] w-full overflow-hidden bg-soot select-none">
      {/* Interactive 3D Kaavad Canvas */}
      <div
        className="absolute inset-0"
        role="region"
        aria-label={`Interactive 3D Kaavad shrine portfolio for ${content.owner.name}`}
      >
        {webglStatus === "supported" ? (
          <SceneErrorBoundary
            key={canvasKey}
            onError={() => setWebglStatus("render-error")}
            fallback={<WebGLFallback reason="render-error" onRetry={handleRetry} />}
          >
            <Canvas
              dpr={[1, 1.5]}
              shadows={false}
              camera={{ fov: 42, near: 0.1, far: 60, position: [0, 0.15, 10] }}
              gl={{
                antialias: true,
                alpha: false,
                powerPreference: "high-performance",
              }}
              onCreated={handleCreated}
              style={{ width: "100%", height: "100%", touchAction: "none" }}
            >
              <Experience />
            </Canvas>
          </SceneErrorBoundary>
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-soot">
            <div className="kaavad-ember-glow pointer-events-none absolute inset-0" />
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-full bg-flame/80 shadow-[0_0_24px_rgba(255,138,43,0.75)] kaavad-dot-pulse"
            />
          </div>
        )}
      </div>

      {/* Atmospheric vignette and hairline Kaavad cover frame */}
      <div
        aria-hidden="true"
        className="kaavad-vignette pointer-events-none absolute inset-0"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-2.5 rounded-sm border border-brass/15 sm:inset-4"
      />
      <CornerOrnament position="tl" />
      <CornerOrnament position="tr" />
      <CornerOrnament position="bl" />
      <CornerOrnament position="br" />

      {/* Subtle owner title watermark when closed; fades out as doors open */}
      <header
        aria-hidden={!showWatermark}
        className={`pointer-events-none absolute inset-x-0 top-[calc(env(safe-area-inset-top)+4.5rem)] z-10 flex flex-col items-center px-6 text-center transition-all duration-700 sm:top-[calc(env(safe-area-inset-top)+1.65rem)] ${
          showWatermark
            ? "translate-y-0 opacity-90"
            : "-translate-y-2 opacity-0"
        }`}
      >
        <h1 className="font-display text-2xl tracking-[0.04em] text-ivory drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)] sm:text-3xl">
          {content.owner.name}
        </h1>
        <p className="mt-0.5 text-[11px] font-medium uppercase tracking-[0.22em] text-brass/85 drop-shadow-[0_1px_8px_rgba(0,0,0,0.9)] sm:text-xs">
          {content.owner.tagline}
        </p>
      </header>

      {/* Diegetic top corner controls (no navbar) */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between px-4 pt-[calc(env(safe-area-inset-top)+1rem)] sm:px-7 sm:pt-[calc(env(safe-area-inset-top)+1.5rem)]">
        <div className="pointer-events-auto">
          <SoundToggle />
        </div>
        <div className="pointer-events-auto">
          <SkipTab />
        </div>
      </div>

      {/* Bottom controls: BackControl (bottom-left when open/popup) & Hint (bottom-center) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-4 pb-[calc(env(safe-area-inset-bottom)+1.25rem)] sm:px-7 sm:pb-[calc(env(safe-area-inset-bottom)+1.6rem)]">
        <div className="flex flex-col-reverse items-center gap-2.5 sm:grid sm:grid-cols-[1fr_auto_1fr] sm:items-end">
          <div
            className={`pointer-events-auto self-start sm:justify-self-start ${
              showBack ? "block" : "hidden sm:block"
            }`}
          >
            <BackControl />
          </div>
          <div className="pointer-events-auto w-full sm:w-auto sm:justify-self-center">
            <Hint />
          </div>
          <div className="hidden sm:block" aria-hidden="true" />
        </div>
      </div>

      <p className="sr-only">
        Use the {content.skipTabLabel} link in the top right corner to view a plain HTML
        summary of {content.owner.name}&apos;s projects and profile.
      </p>
    </main>
  );
}
