"use client";

import { ArrowUpRight, Briefcase, MapPin, Users } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import { experience } from "@/content/experience";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { MOTION_OK, gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

export function Experience() {
  const ref = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);

  // GSAP ScrollTrigger: the rail fills as you read, and each marker "fires" when the rail reaches it.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          railRef.current,
          { scaleY: 0 },
          { scaleY: 1, ease: "none", scrollTrigger: { trigger: ref.current, start: "top 70%", end: "bottom 60%", scrub: 0.6 } },
        );
        gsap.utils.toArray<HTMLElement>("[data-xp-marker]").forEach((m) => {
          gsap.fromTo(
            m,
            { scale: 0.5, opacity: 0.35 },
            {
              scale: 1,
              opacity: 1,
              duration: 0.7,
              ease: "back.out(2.2)",
              scrollTrigger: { trigger: m, start: "top 70%", toggleActions: "play none none reverse" },
            },
          );
        });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <section id="experience" aria-labelledby="experience-title" className="relative py-28 sm:py-36">
      <div aria-hidden className="absolute inset-x-0 top-0 hairline" />
      <div className="container-x">
        <SectionHeading
          id="experience-title"
          index="07"
          eyebrow="Experience"
          title="Where the work *happens.*"
          description="Production AI for real clients, plus the leadership role that taught me to run operations at scale."
        />

        <div ref={ref} className="relative mt-16 pl-8 sm:pl-14">
          {/* rail */}
          <div aria-hidden className="absolute bottom-0 left-[11px] top-2 w-px bg-line sm:left-[19px]" />
          <div
            ref={railRef}
            aria-hidden
            className="absolute bottom-0 left-[11px] top-2 w-px origin-top bg-gradient-to-b from-cyan via-blue to-violet sm:left-[19px]"
          />

          <ol className="space-y-16">
            {experience.map((job) => (
              <li key={job.id} className="relative">
                <span
                  aria-hidden
                  data-xp-marker
                  className={cn(
                    "absolute -left-8 top-1 flex h-6 w-6 items-center justify-center rounded-full border bg-ink-950 sm:-left-14 sm:h-10 sm:w-10",
                    job.type === "role" ? "border-cyan/60 text-cyan shadow-[0_0_24px_-4px_rgba(61,217,235,0.6)]" : "border-line-strong text-muted",
                  )}
                >
                  {job.type === "role" ? <Briefcase size={14} /> : <Users size={14} />}
                </span>

                <Reveal>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
                    <div>
                      <h3 className="text-2xl font-medium tracking-[-0.02em] text-fg sm:text-3xl">{job.role}</h3>
                      <p className="mt-1 text-base text-muted">
                        {job.org}
                        {job.location ? (
                          <span className="ml-2 inline-flex items-center gap-1 text-sm text-subtle">
                            <MapPin size={13} aria-hidden /> {job.location}
                          </span>
                        ) : null}
                      </p>
                    </div>
                    <span className="rounded-full border border-line-strong px-3 py-1 font-mono text-xs text-fg/80">{job.period}</span>
                  </div>
                  <p className="mt-5 max-w-3xl text-[15px] leading-relaxed text-muted sm:text-base">{job.summary}</p>
                </Reveal>

                <div className={cn("mt-8 grid gap-4", job.groups.length > 1 && "lg:grid-cols-3")}>
                  {job.groups.map((g, gi) => (
                    <Reveal key={g.title} delay={gi * 0.08} className="h-full">
                      <div className="h-full rounded-3xl border border-line bg-ink-900/50 p-5 sm:p-6">
                        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-cyan">{g.title}</p>
                        <ul className={cn("mt-4 space-y-4", job.groups.length === 1 && "sm:grid sm:grid-cols-3 sm:gap-4 sm:space-y-0")}>
                          {g.items.map((it) => (
                            <li key={it.text} className="text-sm leading-relaxed text-fg/85">
                              {it.metric ? (
                                <span className="mb-1.5 inline-flex rounded-md border border-line-strong bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] text-fg">
                                  {it.metric}
                                </span>
                              ) : null}
                              <p>{it.text}</p>
                              {it.project ? (
                                <Link
                                  href={`/projects/${it.project}`}
                                  scroll={false}
                                  className="group mt-1.5 inline-flex items-center gap-1 text-xs text-muted transition-colors hover:text-cyan"
                                >
                                  Case study
                                  <ArrowUpRight size={12} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
                                </Link>
                              ) : null}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </Reveal>
                  ))}
                </div>

                <Reveal delay={0.1}>
                  <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Technologies">
                    {job.stack.map((s) => (
                      <li key={s} className="rounded-md border border-line px-2 py-0.5 font-mono text-[11px] text-subtle">
                        {s}
                      </li>
                    ))}
                  </ul>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
