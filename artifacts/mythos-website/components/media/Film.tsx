"use client";

import { useRef } from "react";

export interface FilmChapter {
  /** Seconds from the start. */
  at: number;
  title: string;
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/**
 * A self-hosted film with native controls. Nothing downloads until the visitor
 * presses play or picks a chapter (`preload="none"`); captions are part of the
 * picture, and the transcript sits beside it on the page.
 */
export function Film({ src, poster, label, chapters, className }: { src: string; poster: string; label: string; chapters?: FilmChapter[]; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  const jump = (at: number) => {
    const video = ref.current;
    if (!video) return;
    // Before the first play nothing is loaded, and Safari drops a seek made that early.
    const seek = () => {
      video.currentTime = at;
    };
    if (video.readyState >= HTMLMediaElement.HAVE_METADATA) seek();
    else video.addEventListener("loadedmetadata", seek, { once: true });
    void video.play().catch(() => {});
    video.focus({ preventScroll: true });
    video.scrollIntoView({ block: "nearest" });
  };

  return (
    <div className={className}>
      <video
        ref={ref}
        src={src}
        poster={poster}
        controls
        playsInline
        preload="none"
        aria-label={label}
        className="aspect-video w-full scroll-mt-24 border border-rule bg-charcoal shadow-[0_40px_80px_-50px_rgba(18,21,23,0.9)]"
      />
      {chapters && (
        <ol className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-4" aria-label={`Chapters of ${label}`}>
          {chapters.map((c) => (
            <li key={c.at}>
              <button
                type="button"
                onClick={() => jump(c.at)}
                className="flex h-full min-h-11 w-full items-baseline gap-3 border border-rule bg-panel px-4 py-3 text-left transition-colors hover:border-antique-gold/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bronze/60"
              >
                <span className="text-sm font-semibold tabular-nums text-accent">{clock(c.at)}</span>
                <span className="text-[15px] leading-snug text-fg">{c.title}</span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
