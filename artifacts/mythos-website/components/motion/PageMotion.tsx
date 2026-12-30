"use client";

import { useRef, type ReactNode } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

/** True until the first page of this visit has set up its motion. */
let firstLoad = true;

/**
 * In-page links glide (globals.css, `html[data-smooth]`); everything else must
 * not. Back and Forward put the visitor straight back where they were, so the
 * glide is held off while the browser restores the position.
 */
let glideFrom = 0;
let glideTimer = 0;
function allowGlide() {
  window.clearTimeout(glideTimer);
  const wait = glideFrom - performance.now();
  if (wait > 0) glideTimer = window.setTimeout(allowGlide, wait);
  else document.documentElement.dataset.smooth = "";
}
function holdGlide() {
  delete document.documentElement.dataset.smooth;
  glideFrom = performance.now() + 1000;
  allowGlide();
}
// Once per visit, not per page: it must outlive the page being left.
if (typeof window !== "undefined") window.addEventListener("popstate", holdGlide);

/**
 * Page motion, driven by attributes on server-rendered markup so the sections
 * themselves stay server components:
 *
 * - `data-parallax="8"`  scroll-scrubbed vertical drift, in % of the element
 * - `data-drift="60"`    scroll-scrubbed horizontal drift, in px (cloud layers)
 * - `data-depth="12"`    pointer parallax, in px (desktop, fine pointer only)
 * - `data-reveal`        fade-up once on entering the viewport; children of a
 *                        `data-reveal-group` stagger
 *
 * Blueprint motion rules: native scrolling only, slow acceleration and a
 * precise stop (no bounce), transform/opacity only. prefers-reduced-motion
 * skips all of it, leaving every element in its final, visible state.
 *
 * Waiting reveals are transparent, never `visibility: hidden`, so the keyboard,
 * find-in-page and screen readers still reach them.
 */
export function PageMotion({
  children,
  cursorLight = true,
}: {
  children: ReactNode;
  /** One warm cursor light for the page (desktop only). */
  cursorLight?: boolean;
}) {
  const scope = useRef<HTMLDivElement>(null);
  const lightRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;
      const mm = gsap.matchMedia();
      const initial = firstLoad;
      firstLoad = false;

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        root.querySelectorAll<HTMLElement>("[data-parallax]").forEach((el) => {
          const amount = Number(el.dataset.parallax) || 6;
          gsap.fromTo(
            el,
            { yPercent: -amount },
            {
              yPercent: amount,
              ease: "none",
              scrollTrigger: { trigger: el.parentElement ?? el, start: "top bottom", end: "bottom top", scrub: 0.6 },
            },
          );
        });

        root.querySelectorAll<HTMLElement>("[data-drift]").forEach((el) => {
          const px = Number(el.dataset.drift) || 50;
          gsap.fromTo(
            el,
            { x: -px / 2 },
            {
              x: px / 2,
              ease: "none",
              scrollTrigger: { trigger: el.parentElement ?? el, start: "top bottom", end: "bottom top", scrub: 1 },
            },
          );
        });

        const reveal = (targets: HTMLElement[], trigger: HTMLElement) => {
          // On a fresh load the server's markup is already painted: hiding what
          // the visitor can see, only to fade it back in, would read as a flash.
          if (initial && trigger.getBoundingClientRect().top < window.innerHeight) return;
          gsap.from(targets, {
            opacity: 0,
            y: 28,
            duration: 1.1,
            ease: "power3.out",
            stagger: 0.12,
            clearProps: "opacity,transform",
            scrollTrigger: { trigger, start: "top 82%", once: true },
          });
        };
        root.querySelectorAll<HTMLElement>("[data-reveal-group]").forEach((group) => {
          reveal(Array.from(group.children) as HTMLElement[], group);
        });
        root.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => reveal([el], el));
      });

      mm.add("(prefers-reduced-motion: no-preference) and (pointer: fine) and (min-width: 1024px)", () => {
        const layers = Array.from(root.querySelectorAll<HTMLElement>("[data-depth]")).map((el) => ({
          depth: Number(el.dataset.depth) || 8,
          x: gsap.quickTo(el, "x", { duration: 1.4, ease: "power3.out" }),
          y: gsap.quickTo(el, "y", { duration: 1.4, ease: "power3.out" }),
        }));
        const light = lightRef.current;
        const lx = light && gsap.quickTo(light, "x", { duration: 0.9, ease: "power3.out" });
        const ly = light && gsap.quickTo(light, "y", { duration: 0.9, ease: "power3.out" });
        if (light) gsap.to(light, { autoAlpha: 1, duration: 1.2 });

        const onMove = (e: PointerEvent) => {
          const nx = e.clientX / window.innerWidth - 0.5;
          const ny = e.clientY / window.innerHeight - 0.5;
          layers.forEach((l) => {
            l.x(-nx * l.depth);
            l.y(-ny * l.depth);
          });
          lx?.(e.clientX);
          ly?.(e.clientY);
        };
        window.addEventListener("pointermove", onMove, { passive: true });
        return () => {
          window.removeEventListener("pointermove", onMove);
          if (light) gsap.set(light, { autoAlpha: 0 });
        };
      });

      // Fonts and media change layout after first paint. Hydration can land
      // after the load event, so refresh now in that case too.
      //
      // A re-measure can also move a #section the visitor was sent to, so on a
      // fresh load we land on it again, until they take over.
      const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
      let landing = initial && window.location.hash.length > 1 && nav?.type === "navigate";
      const release = () => {
        landing = false;
      };
      const takeover = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
      takeover.forEach((type) => window.addEventListener(type, release, { passive: true, once: true }));

      let live = true;
      const refresh = () => {
        if (!live) return;
        ScrollTrigger.refresh();
        if (landing) {
          document.getElementById(decodeURIComponent(window.location.hash.slice(1)))?.scrollIntoView({ behavior: "instant", block: "start" });
        }
        // Loaded and in place: in-page links may glide from here on.
        if (document.readyState === "complete") allowGlide();
      };
      window.addEventListener("load", refresh);
      if (document.readyState === "complete") refresh();
      document.fonts?.ready.then(refresh);

      // Filters, accordions and form steps change the page's height. Without a
      // re-measure, sections below a shrunken list would wait for a scroll
      // position that no longer exists and never appear.
      let height = root.offsetHeight;
      let timer = 0;
      const resized = new ResizeObserver(() => {
        if (Math.abs(root.offsetHeight - height) < 2) return;
        height = root.offsetHeight;
        window.clearTimeout(timer);
        timer = window.setTimeout(() => ScrollTrigger.refresh(true), 150);
      });
      resized.observe(root);

      return () => {
        live = false;
        window.clearTimeout(timer);
        resized.disconnect();
        window.removeEventListener("load", refresh);
        takeover.forEach((type) => window.removeEventListener(type, release));
        mm.revert();
      };
    },
    { scope },
  );

  return (
    <div ref={scope}>
      {/* One warm cursor light for the whole page (desktop only). */}
      <div
        ref={lightRef}
        hidden={!cursorLight}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[5] -ml-[300px] -mt-[300px] h-[600px] w-[600px] rounded-full opacity-0 mix-blend-screen"
        style={{
          background: "radial-gradient(circle, rgba(214,161,74,0.085) 0%, rgba(214,161,74,0.03) 35%, transparent 65%)",
        }}
      />
      {children}
    </div>
  );
}
