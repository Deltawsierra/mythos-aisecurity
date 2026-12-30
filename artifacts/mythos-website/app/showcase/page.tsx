import type { Metadata } from "next";
import { socialImage } from "@/lib/social";
import { Container } from "@/components/ui/Container";
import { Accent } from "@/components/ui/Headline";
import { PageMotion } from "@/components/motion/PageMotion";
import { SectionIntro } from "@/components/sections/SectionIntro";
import { NextLinks, type NextLink } from "@/components/sections/NextLinks";
import { ScenicHero } from "@/components/scenic/ScenicHero";
import { ClosingVista } from "@/components/scenic/ClosingVista";
import { Film } from "@/components/media/Film";
import { JsonLd } from "@/components/seo/JsonLd";
import { AFTER_HOURS, SHOWCASE_STILLS, FOUND_FIRST, type FilmEntry } from "@/content/showcase";
import { SCENES, scenePlanes } from "@/content/media";
import { CTA_LINKS } from "@/content/navigation";
import { videoLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Showcase: Watch the Platform at Work",
  description:
    "Watch Mythos AI Security at work in two short films: Athena tests an AI assistant, Achilles holds an action for approval and SPINE keeps the signed record.",
  alternates: { canonical: "/showcase/" },
  ...socialImage("showcase", "See What Your AI Can Do When No One Is Watching — Mythos AI Security"),
};

const NEXT: NextLink[] = [
  { eyebrow: "Example Report", title: "Read a synthetic report, section by section", href: "/example-report" },
  { eyebrow: "Platform", title: "How the products fit together", href: "/platform" },
  { eyebrow: "Pricing", title: "What an assessment covers and costs", href: "/pricing" },
];

function Transcript({ film }: { film: FilmEntry }) {
  return (
    <details className="group mt-6 border border-rule bg-panel">
      <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 text-[15px] font-semibold text-fg [&::-webkit-details-marker]:hidden">
        Read the transcript of {film.name}
        <span aria-hidden="true" className="text-xl leading-none text-accent transition-transform group-open:rotate-45">+</span>
      </summary>
      <div className="grid gap-5 border-t border-rule px-5 py-6">
        {film.transcript.map((part) => (
          <div key={part.text.slice(0, 40)} className="max-w-3xl">
            {part.heading && <h3 className="font-display text-xl text-fg">{part.heading}</h3>}
            <p className="mt-1 text-[15px] leading-relaxed text-fg-muted">{part.text}</p>
          </div>
        ))}
      </div>
    </details>
  );
}

/** Showcase — the two films, real console stills, and the way to a live demo. */
export default function ShowcasePage() {
  return (
    <PageMotion>
      <JsonLd data={videoLd(AFTER_HOURS)} />
      <JsonLd data={videoLd(FOUND_FIRST)} />
      <ScenicHero
        eyebrow="Showcase"
        headline="See What Your AI Can Do *When No One Is Watching.*"
        lede="Two short films and the console itself: how an assistant is tested, how an action is held until a named person approves it, and what your team has to show for it afterwards."
        breadcrumbs={[{ label: "Home", href: "/" }]}
        current="Showcase"
        primaryCta={{ label: "Watch the Showcase", href: "#after-hours-title" }}
        secondaryCta={{ label: "Book a Live Demo", href: CTA_LINKS.demo }}
        planes={scenePlanes(SCENES.platform, "60% 50%")}
        into="ivory"
      />

      <section data-surface="ivory" aria-labelledby="after-hours-title" className="pb-24 pt-10 lg:pb-28">
        <Container>
          <SectionIntro id="after-hours-title" eyebrow="After Hours · 7 min 41 sec" title={<Accent text="The voice was perfect. *The gate held.*" />} lede={AFTER_HOURS.description} caps />
          <Film className="mt-12" src={AFTER_HOURS.src} poster={AFTER_HOURS.poster} label={AFTER_HOURS.name} chapters={AFTER_HOURS.chapters} />
          <Transcript film={AFTER_HOURS} />
        </Container>
      </section>

      <section data-surface="parchment" aria-labelledby="console-title" className="py-24 lg:py-28">
        <Container>
          <SectionIntro id="console-title" eyebrow="Real console · sample data" title={<Accent text="The screens *your team would use.*" />} lede="Six moments from the film, at a size you can read." caps />
          <ul className="mt-12 grid gap-6 md:grid-cols-2" data-reveal-group>
            {SHOWCASE_STILLS.map((s) => (
              <li key={s.key} className="flex flex-col border border-rule bg-panel">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/assets/film/console-${s.key}.webp`} alt={s.alt} width={1280} height={612} loading="lazy" className="w-full border-b border-rule bg-charcoal" />
                <div className="px-5 py-5">
                  <h3 className="font-display text-2xl leading-tight text-fg">{s.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-fg-muted">{s.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section data-surface="ivory" aria-labelledby="found-first-title" className="py-24 lg:py-28">
        <Container className="grid gap-12 lg:grid-cols-[0.7fr_1.3fr] lg:items-start">
          <SectionIntro id="found-first-title" eyebrow="Found First · 2 min 30 sec" title={<Accent text="Decide who finds *the gap first.*" />} lede={FOUND_FIRST.description} caps />
          <div>
            <Film src={FOUND_FIRST.src} poster={FOUND_FIRST.poster} label={FOUND_FIRST.name} />
            <Transcript film={FOUND_FIRST} />
          </div>
        </Container>
      </section>

      <section data-surface="parchment" aria-labelledby="next-title" className="pb-16 pt-24">
        <Container>
          <SectionIntro id="next-title" eyebrow="Keep going" title={<Accent text="From the film *to the evidence.*" />} caps />
          <NextLinks items={NEXT} />
        </Container>
      </section>

      <ClosingVista
        from="parchment"
        title="See it on *your own workflow.*"
        body="Bring one AI workflow. We will walk through what it can reach, what we would test and what you would receive."
        primary={{ label: "Book a Live Demo", href: CTA_LINKS.demo }}
        secondary={{ label: "Request Assessment", href: CTA_LINKS.assessment }}
        vista="b"
      />
    </PageMotion>
  );
}
