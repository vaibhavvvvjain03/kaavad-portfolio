import type { Metadata } from "next";
import Link from "next/link";
import { getContent } from "@/lib/content";

const skipContent = getContent();

export const metadata: Metadata = {
  title: `${skipContent.owner.name} — Portfolio`,
  description: `${skipContent.owner.title} · ${skipContent.owner.bio}`,
};

function LotusDivider() {
  return (
    <div aria-hidden="true" className="my-6 flex items-center gap-3 text-brass/60">
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-brass/45 to-label-red/60" />
      <svg viewBox="0 0 28 16" className="h-4 w-7 shrink-0" fill="none">
        <path
          d="M14 1.5C15.8 5 17 8 14 14.5C11 8 12.2 5 14 1.5Z"
          fill="#B5301F"
          stroke="#D4A259"
          strokeWidth="1"
        />
        <path
          d="M14 13.5C10 12.2 7 9.5 6.5 5.5C9.8 6.5 12.2 8.8 14 13.5Z"
          fill="#0F5C56"
          stroke="#D4A259"
          strokeWidth="0.9"
        />
        <path
          d="M14 13.5C18 12.2 21 9.5 21.5 5.5C18.2 6.5 15.8 8.8 14 13.5Z"
          fill="#0F5C56"
          stroke="#D4A259"
          strokeWidth="0.9"
        />
      </svg>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-brass/45 to-label-red/60" />
    </div>
  );
}

function PanelCorner({ position }: { position: "tl" | "tr" | "bl" | "br" }) {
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
      ? "top-2 left-2"
      : position === "tr"
        ? "top-2 right-2"
        : position === "br"
          ? "bottom-2 right-2"
          : "bottom-2 left-2";

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={`pointer-events-none absolute h-5 w-5 ${placement} ${rotation} text-brass/55`}
      fill="none"
    >
      <path d="M2 22V4a2 2 0 0 1 2-2h18" stroke="currentColor" strokeWidth="1" />
      <circle cx="5.5" cy="5.5" r="1.5" fill="#B5301F" />
    </svg>
  );
}

export default function SkipPage() {
  const { owner, projects } = getContent();

  return (
    <div className="relative min-h-[100dvh] w-full overflow-x-clip bg-soot text-ivory">
      <div
        aria-hidden="true"
        className="kaavad-ember-glow pointer-events-none fixed inset-0"
      />

      <div className="relative mx-auto flex min-h-[100dvh] max-w-5xl flex-col px-4 py-6 sm:px-8 sm:py-10">
        {/* Top utility return bar */}
        <nav
          aria-label="Portfolio navigation"
          className="flex flex-wrap items-center justify-between gap-3"
        >
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-sm border border-brass/45 bg-soot-soft/85 px-4 py-2 text-sm font-medium text-ivory transition-colors duration-200 hover:border-flame hover:bg-label-red/35"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-4 w-4 text-flame"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M19 12H5" />
              <path d="m11 18-6-6 6-6" />
            </svg>
            <span>Return to the 3D shrine</span>
          </Link>

          <a
            href={owner.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-sm border border-ivory/20 bg-soot-soft/75 px-4 py-2 text-sm font-medium text-ivory/90 transition-colors duration-200 hover:border-flame hover:text-flame"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill="currentColor"
            >
              <path d="M12 2C6.48 2 2 6.58 2 12.23c0 4.51 2.87 8.34 6.84 9.69.5.09.68-.22.68-.49 0-.24-.01-.88-.01-1.72-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.62.07-.62 1 .07 1.53 1.05 1.53 1.05.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.27 2.75 1.05A9.3 9.3 0 0 1 12 6.96c.85 0 1.7.12 2.5.34 1.91-1.32 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.8-4.57 5.05.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.81 0 .27.18.59.69.49A10.22 10.22 0 0 0 22 12.23C22 6.58 17.52 2 12 2Z" />
            </svg>
            <span>GitHub</span>
          </a>
        </nav>

        <main className="mt-6 flex-1 space-y-10 sm:mt-8">
          {/* Framed Rajasthani Owner Dossier Header */}
          <header className="kaavad-panel relative overflow-hidden rounded-sm border border-label-red/65 bg-soot-soft/95 p-6 sm:p-10">
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-peacock via-label-red to-peacock"
            />
            <PanelCorner position="tl" />
            <PanelCorner position="tr" />
            <PanelCorner position="bl" />
            <PanelCorner position="br" />

            <p className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-flame">
              <span aria-hidden="true" className="h-1.5 w-1.5 rotate-45 bg-flame" />
              {owner.focus}
            </p>

            <h1 className="mt-3 font-display text-4xl leading-tight tracking-[0.02em] text-ivory sm:text-5xl">
              {owner.name}
            </h1>

            <p className="mt-2 text-base font-medium text-brass sm:text-lg">
              {owner.title}
              <span aria-hidden="true" className="mx-2 text-ivory-muted/50">
                ·
              </span>
              <span className="text-ivory-muted">{owner.tagline}</span>
            </p>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-ivory/90">
              {owner.bio}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href={owner.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-sm border border-brass/60 bg-label-red px-5 py-2.5 text-sm font-medium text-ivory transition-colors duration-200 hover:border-flame hover:bg-label-red-deep"
              >
                <span>Explore GitHub</span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  className="h-3.5 w-3.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 11 11 5" />
                  <path d="M6 5h5v5" />
                </svg>
              </a>

              {owner.email ? (
                <a
                  href={`mailto:${owner.email}`}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-sm border border-peacock-light/60 bg-peacock/25 px-5 py-2.5 text-sm font-medium text-ivory transition-colors duration-200 hover:border-flame hover:bg-peacock/40"
                >
                  {owner.email}
                </a>
              ) : (
                <span className="inline-flex min-h-[44px] items-center rounded-sm border border-ivory/15 bg-soot-card/80 px-4 py-2 text-xs font-medium text-ivory-muted">
                  Email: Available on request
                </span>
              )}

              {owner.resumeUrl ? (
                <a
                  href={owner.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-sm border border-brass/45 bg-soot-card px-5 py-2.5 text-sm font-medium text-ivory transition-colors duration-200 hover:border-flame hover:text-flame"
                >
                  Résumé
                </a>
              ) : (
                <span className="inline-flex min-h-[44px] items-center rounded-sm border border-ivory/15 bg-soot-card/80 px-4 py-2 text-xs font-medium text-ivory-muted">
                  Résumé: Available on request
                </span>
              )}
            </div>
          </header>

          {/* Projects Section */}
          <section aria-labelledby="projects-heading">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2
                id="projects-heading"
                className="font-display text-2xl tracking-[0.03em] text-ivory sm:text-3xl"
              >
                Selected Chapters
              </h2>
              <span className="text-xs font-medium uppercase tracking-[0.18em] text-brass/80">
                {projects.length} projects
              </span>
            </div>

            <LotusDivider />

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {projects.map((project, index) => {
                const chapterNum = String(index + 1).padStart(2, "0");
                const isLive = project.liveUrl !== null;

                return (
                  <article
                    key={project.id}
                    className="group relative flex h-full flex-col overflow-hidden rounded-sm border border-brass/30 bg-soot-soft/95 shadow-[0_12px_36px_rgba(0,0,0,0.45)] transition-colors duration-200 hover:border-flame/60"
                  >
                    {/* Lacquered Kaavad panel header strip */}
                    <div
                      aria-hidden="true"
                      className="h-1.5 w-full bg-gradient-to-r from-label-red via-flame/75 to-peacock"
                    />

                    <div className="flex flex-1 flex-col p-5 sm:p-6">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold tracking-[0.2em] text-brass/80">
                          CH. {chapterNum}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide ${
                            isLive
                              ? "border-flame/45 bg-flame/10 text-flame-soft"
                              : "border-peacock-light/50 bg-peacock/25 text-ivory/90"
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className={`h-1.5 w-1.5 rounded-full ${
                              isLive ? "bg-flame" : "bg-peacock-light"
                            }`}
                          />
                          {project.status}
                        </span>
                      </div>

                      <h3 className="mt-3 font-display text-2xl tracking-[0.02em] text-ivory">
                        {project.title}
                      </h3>
                      <p className="mt-0.5 text-sm font-medium text-brass">
                        {project.subtitle}
                      </p>

                      <p className="mt-3 flex-1 text-sm leading-relaxed text-ivory/85">
                        {project.summary}
                      </p>

                      <ul
                        aria-label={`${project.title} technology stack`}
                        className="mt-5 flex flex-wrap gap-1.5"
                      >
                        {project.stack.map((tech) => (
                          <li
                            key={tech}
                            className="rounded-sm border border-peacock-light/40 bg-peacock/20 px-2.5 py-1 text-[11px] font-medium tracking-wide text-ivory/90"
                          >
                            {tech}
                          </li>
                        ))}
                      </ul>

                      <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-ivory/10 pt-4">
                        {project.liveUrl ? (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-sm border border-brass/55 bg-label-red/90 px-3.5 py-2 text-xs font-medium tracking-wide text-ivory transition-colors duration-200 hover:border-flame hover:bg-label-red sm:text-sm"
                          >
                            <span>Live Demo</span>
                            <svg
                              aria-hidden="true"
                              viewBox="0 0 16 16"
                              className="h-3.5 w-3.5"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.75"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M5 11 11 5" />
                              <path d="M6 5h5v5" />
                            </svg>
                          </a>
                        ) : null}

                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-sm border border-ivory/25 bg-soot-card px-3.5 py-2 text-xs font-medium tracking-wide text-ivory/90 transition-colors duration-200 hover:border-flame hover:text-flame sm:text-sm ${
                            project.liveUrl ? "" : "flex-1"
                          }`}
                        >
                          <span>GitHub</span>
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 16 16"
                            className="h-3.5 w-3.5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.75"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M5 11 11 5" />
                            <path d="M6 5h5v5" />
                          </svg>
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </main>

        {/* Footer */}
        <footer className="mt-12 pb-4 text-center">
          <LotusDivider />
          <p className="font-display text-lg tracking-[0.03em] text-ivory/95 sm:text-xl">
            {owner.endingLine}
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center justify-center rounded-sm border border-brass/45 bg-soot-soft/80 px-4 py-2 text-xs font-medium tracking-[0.06em] text-ivory transition-colors duration-200 hover:border-flame hover:text-flame sm:text-sm"
            >
              Open the 3D shrine
            </Link>
            <a
              href={owner.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center rounded-sm border border-ivory/20 px-4 py-2 text-xs font-medium tracking-[0.06em] text-ivory-muted transition-colors duration-200 hover:border-flame hover:text-ivory sm:text-sm"
            >
              {owner.name} on GitHub
            </a>
          </div>
        </footer>
      </div>
    </div>
  );
}
