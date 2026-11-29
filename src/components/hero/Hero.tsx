"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { ArrowDownRight, Download, Mail } from "lucide-react";
import { useRef } from "react";
import { impactMetrics, profile } from "@/content/profile";
import { useScrollTo } from "@/components/providers/SmoothScroll";
import { GithubIcon, LinkedinIcon } from "@/components/ui/BrandIcons";
import { CountUp } from "@/components/ui/CountUp";
import { ButtonLink, Magnetic } from "@/components/ui/Magnetic";
import { EASE_OUT_EXPO, SplitReveal } from "@/components/ui/Reveal";
import { SocialLink } from "@/components/layout/Navbar";
import { useIntroDone } from "@/lib/intro";
import { HeroCanvas } from "./HeroCanvas";
import { RoleRotator } from "./RoleRotator";

export function Hero() {
  const intro = useIntroDone();
  const scrollTo = useScrollTo();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const canvasY = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const canvasOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "-10%"]);

  const enter = (delay: number) => ({
    initial: { opacity: 0, y: 18 },
    animate: intro ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 },
    transition: { duration: 0.9, delay, ease: EASE_OUT_EXPO },
  });

  return (
    <section
      id="home"
      ref={ref}
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden"
    >
      {/* Atmosphere */}
      <div aria-hidden className="absolute inset-0 -z-30">
        <div className="absolute inset-0 bg-grid opacity-40 [mask-image:radial-gradient(ellipse_70%_60%_at_62%_42%,#000_15%,transparent_72%)]" />
        <div className="absolute -left-[12%] -top-48 h-[620px] w-[620px] rounded-full bg-blue/[0.16] blur-[150px]" />
        <div className="absolute -bottom-[25%] right-[-6%] h-[560px] w-[560px] rounded-full bg-violet/[0.16] blur-[150px]" />
      </div>

      <motion.div style={{ y: canvasY, opacity: canvasOpacity }} className="absolute inset-0 -z-20">
        <HeroCanvas className="absolute right-[-45%] top-[4%] h-[70vh] w-[190%] opacity-55 sm:right-[-20%] sm:w-[130%] lg:right-[-9%] lg:top-1/2 lg:h-[min(118vh,1080px)] lg:w-[min(70vw,1080px)] lg:-translate-y-1/2 lg:opacity-100" />
      </motion.div>

      {/* Readability scrims */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,#080B12_0%,rgba(8,11,18,0.82)_38%,rgba(8,11,18,0.1)_72%)] max-lg:bg-[linear-gradient(180deg,rgba(8,11,18,0.2)_0%,rgba(8,11,18,0.75)_45%,#080B12_100%)]" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-48 bg-gradient-to-t from-ink-950 via-ink-950/70 to-transparent" />

      <motion.div
        style={{ y: contentY }}
        className="container-x relative flex flex-1 flex-col justify-center pb-10 pt-28 sm:pt-36"
      >
        <motion.div {...enter(0.05)} className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="inline-flex items-center gap-2.5 rounded-full border border-line-strong bg-white/[0.035] py-1.5 pl-2.5 pr-3.5 text-xs text-muted backdrop-blur-md">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan/60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan" />
            </span>
            {profile.role} at <span className="text-fg">{profile.company}</span>
          </span>
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-subtle">{profile.location}</span>
        </motion.div>

        <motion.p {...enter(0.12)} className="mt-8 text-lg tracking-[-0.01em] text-muted sm:text-xl">
          Hi, I&apos;m <span className="font-medium text-fg">{profile.name}</span>.
        </motion.p>

        <h1
          id="hero-title"
          className="mt-3 text-[clamp(2.5rem,6vw,5rem)] font-medium leading-[1.02] tracking-[-0.045em] text-fg"
        >
          <span className="sr-only">{profile.name}, AI/ML Engineer and Data Analyst. </span>
          <span className="block">
            <SplitReveal play={intro} text="Building *Intelligence.*" delay={0.18} />
          </span>
          <span className="block">
            <SplitReveal play={intro} text="Turning Data Into *Decisions.*" delay={0.36} />
          </span>
        </h1>

        <motion.div {...enter(0.8)} className="mt-6 flex items-center gap-2.5 font-mono text-sm text-fg/90 sm:text-base">
          <span className="text-cyan" aria-hidden>
            ›
          </span>
          <RoleRotator roles={profile.roles} play={intro} />
        </motion.div>

        <motion.p
          {...enter(0.9)}
          className="mt-4 max-w-[34rem] text-base leading-relaxed text-muted text-pretty sm:text-lg"
        >
          {profile.intro}
        </motion.p>

        <motion.div {...enter(1.0)} className="mt-9 flex flex-wrap items-center gap-3">
          <ButtonLink
            href="#projects"
            onClick={(e) => {
              e.preventDefault();
              scrollTo("projects");
            }}
            icon={<ArrowDownRight size={16} aria-hidden />}
          >
            Explore My Work
          </ButtonLink>
          <ButtonLink
            href={profile.resumes.primary.href}
            download
            variant="ghost"
            icon={<Download size={16} aria-hidden />}
          >
            Download My Resume
          </ButtonLink>
          <div className="flex items-center gap-1.5 sm:ml-2">
            {[
              { href: profile.links.github, label: "GitHub", icon: <GithubIcon size={17} /> },
              { href: profile.links.linkedin, label: "LinkedIn", icon: <LinkedinIcon size={16} /> },
            ].map((s) => (
              <Magnetic key={s.label} strength={0.4}>
                <SocialLink
                  href={s.href}
                  label={s.label}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white/[0.02] text-muted hover:border-white/20"
                >
                  {s.icon}
                </SocialLink>
              </Magnetic>
            ))}
            <Magnetic strength={0.4}>
              <a
                href={`mailto:${profile.email}`}
                aria-label={`Email ${profile.name}`}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white/[0.02] text-muted transition-colors hover:border-white/20 hover:text-fg"
              >
                <Mail size={17} aria-hidden />
              </a>
            </Magnetic>
          </div>
        </motion.div>
      </motion.div>

      {/* Verified impact strip */}
      <motion.div {...enter(1.15)} className="container-x relative pb-8 sm:pb-10">
        <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.22em] text-subtle">
          Impact in production · Blu Parrot Ventures
        </p>
        <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line lg:grid-cols-4">
          {impactMetrics.map((m) => (
            <li key={m.label} className="bg-ink-950/75 p-4 backdrop-blur-xl sm:p-5">
              <div className="text-[clamp(1.75rem,3.2vw,2.5rem)] font-medium leading-none tracking-[-0.04em] text-gradient-soft tabular-nums">
                <CountUp value={m.value} suffix={m.suffix} start={intro} />
              </div>
              <div className="mt-2 text-[13px] leading-snug text-fg/85 sm:text-sm">{m.label}</div>
              <div className="mt-2 hidden font-mono text-[10px] uppercase tracking-[0.14em] text-subtle sm:block">
                {m.context}
              </div>
            </li>
          ))}
        </ul>
      </motion.div>
    </section>
  );
}
