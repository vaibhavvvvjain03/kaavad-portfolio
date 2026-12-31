import Link from "next/link";
import { getContent } from "@/lib/content";

export function SkipTab() {
  const { skipTabLabel } = getContent();

  return (
    <Link
      href="/skip"
      className="group relative inline-flex min-h-[44px] items-center gap-2 rounded-sm border border-brass/50 bg-label-red/90 px-3.5 py-2 text-xs font-medium tracking-[0.06em] text-ivory shadow-[0_6px_20px_rgba(0,0,0,0.45),inset_0_0_0_1px_rgba(242,230,208,0.18)] backdrop-blur-sm transition-colors duration-200 hover:border-flame hover:bg-label-red focus-visible:outline-2 focus-visible:outline-flame sm:px-4 sm:text-sm"
    >
      <span
        aria-hidden="true"
        className="h-1.5 w-1.5 rotate-45 border border-ivory/80 bg-flame/80 transition-transform duration-200 group-hover:scale-125"
      />
      <span className="whitespace-nowrap">{skipTabLabel}</span>
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className="h-3.5 w-3.5 shrink-0 text-ivory/85 transition-transform duration-200 group-hover:translate-x-0.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M6 3.5 10.5 8 6 12.5" />
      </svg>
    </Link>
  );
}
