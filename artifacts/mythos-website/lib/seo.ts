/**
 * Structured-data helpers (schema.org JSON-LD). Only facts already on the page:
 * breadcrumbs mirror the visible trail, FAQ answers mirror the visible text.
 */
export const SITE_URL = "https://www.mythosaisecurity.com";

/** Absolute, trailing-slash URL for a site path (trailingSlash is on in next.config). */
export function absoluteUrl(path: string): string {
  const clean = path.split(/[?#]/)[0];
  return `${SITE_URL}${clean === "/" ? "/" : `${clean.replace(/\/$/, "")}/`}`;
}

export function breadcrumbLd(crumbs: readonly { label: string; href: string }[], current: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      ...crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.label, item: absoluteUrl(c.href) })),
      // Google accepts the current page as the last item without a URL.
      { "@type": "ListItem", position: crumbs.length + 1, name: current },
    ],
  };
}

export function faqLd(items: readonly { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })),
  };
}

/** schema.org VideoObject for a self-hosted film. */
export function videoLd(film: { name: string; description: string; src: string; poster: string; length: number }) {
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: `${film.name} — Mythos AI Security`,
    description: film.description,
    thumbnailUrl: [`${SITE_URL}${film.poster}`],
    contentUrl: `${SITE_URL}${film.src}`,
    uploadDate: "2026-12-30T00:00:00-05:00",
    duration: `PT${Math.floor(film.length / 60)}M${film.length % 60}S`,
  };
}
