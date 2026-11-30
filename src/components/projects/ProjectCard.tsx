"use client";

import { ArrowUpRight, Building2, User } from "lucide-react";
import Link from "next/link";
import { categoryLabel, type Project } from "@/content/projects";
import { TiltCard } from "@/components/ui/TiltCard";
import { cn } from "@/lib/utils";
import { ProjectGlyph } from "./ProjectGlyph";

const glowRgb = { blue: "var(--tint-rgb)" } as const;

export function ProjectCard({ project, large }: { project: Project; large?: boolean }) {
  const headline = project.results.find((r) => r.metric);
  const extra = project.stack.length - 4;

  return (
    <TiltCard max={3.5} glow={glowRgb[project.accent]} className="h-full rounded-[26px]">
      <Link
        href={`/projects/${project.slug}`}
        scroll={false}
        data-cursor-label="Open"
        className="group relative flex h-full flex-col overflow-hidden rounded-[26px] border border-line bg-ink-900/70 transition-[border-color,box-shadow] duration-500 hover:border-tint/15 hover:shadow-[0_30px_80px_-40px_var(--shadow-strong)]"
        aria-label={`${project.title}: read the case study`}
      >
        {/* animated gradient edge on hover */}

        <div
          className={cn(
            "relative overflow-hidden border-b border-line bg-tint/[0.015]",
            large ? "aspect-[16/8]" : "aspect-[16/9]",
          )}
        >
          <ProjectGlyph
            glyph={project.glyph}
            accent={project.accent}
            className="relative h-full w-full px-4 pb-3 pt-12 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04] sm:px-6 sm:pb-4 sm:pt-12"
          />
          <div className="absolute left-4 top-4 flex flex-wrap gap-1.5">
            {project.categories.map((c) => (
              <span
                key={c}
                className="rounded-full border border-line bg-ink-950/70 px-2.5 py-1 font-mono text-xs text-fg/75 backdrop-blur-md"
              >
                {categoryLabel[c]}
              </span>
            ))}
          </div>
          {headline ? (
            <div className="absolute bottom-4 right-4 rounded-xl border border-line-strong bg-ink-950/80 px-3 py-2 text-right backdrop-blur-md">
              <div className="text-lg font-medium leading-none tracking-tight text-fg">{headline.metric}</div>
              <div className="mt-1 max-w-[150px] text-xs leading-tight text-muted">{headline.label}</div>
            </div>
          ) : null}
        </div>

        <div className="relative flex flex-1 flex-col p-5 sm:p-6">
          <div className="flex items-center gap-2 font-mono text-xs text-subtle">
            {project.kind === "client" ? (
              <>
                <Building2 size={12} aria-hidden /> Client work
                {project.client ? <span className="text-muted normal-case tracking-normal">· {project.client}</span> : null}
              </>
            ) : (
              <>
                <User size={12} aria-hidden /> Personal project
              </>
            )}
          </div>
          <h3
            className={cn(
              "mt-3 font-medium tracking-[-0.02em] text-fg text-balance",
              large ? "text-2xl sm:text-[28px] sm:leading-tight" : "text-xl",
            )}
          >
            {project.title}
          </h3>
          <p className="mt-2.5 text-sm leading-relaxed text-muted text-pretty">{project.tagline}</p>

          <div className="mt-auto flex items-end justify-between gap-4 pt-6">
            <ul className="flex flex-wrap gap-1.5">
              {project.stack.slice(0, 4).map((t) => (
                <li key={t} className="rounded-md border border-line bg-tint/[0.025] px-2 py-0.5 font-mono text-xs text-fg/70">
                  {t}
                </li>
              ))}
              {extra > 0 ? (
                <li className="rounded-md px-1.5 py-0.5 font-mono text-xs text-subtle">+{extra}</li>
              ) : null}
            </ul>
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line-strong text-fg transition-all duration-500 group-hover:rotate-45 group-hover:border-transparent group-hover:bg-fg group-hover:text-ink-950">
              <ArrowUpRight size={17} aria-hidden />
            </span>
          </div>
        </div>
      </Link>
    </TiltCard>
  );
}
