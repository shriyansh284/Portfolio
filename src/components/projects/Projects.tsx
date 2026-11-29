"use client";

import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useState } from "react";
import { projectCategories, projects, type ProjectCategory } from "@/content/projects";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { cn } from "@/lib/utils";
import { ProjectCard } from "./ProjectCard";

/** How many leading cards render large so the 6-column grid always fills complete rows. */
function largeCount(n: number) {
  if (n <= 2) return n;
  for (const l of [4, 2, 0]) if (l <= n && (n - l) % 3 === 0) return l;
  return 0;
}

export function Projects() {
  const [filter, setFilter] = useState<ProjectCategory | "all">("all");
  const filtered = filter === "all" ? projects : projects.filter((p) => p.categories.includes(filter));
  // featured first, otherwise keep authored order
  const visible = [...filtered].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  const L = largeCount(visible.length);
  const count = (id: ProjectCategory | "all") =>
    id === "all" ? projects.length : projects.filter((p) => p.categories.includes(id)).length;

  return (
    <section id="projects" aria-labelledby="projects-title" className="relative py-28 sm:py-36">
      <div aria-hidden className="absolute inset-x-0 top-0 hairline" />
      <div aria-hidden className="pointer-events-none absolute right-[-10%] top-40 h-[600px] w-[600px] rounded-full bg-violet/10 blur-[160px]" />
      <div className="container-x">
        <SectionHeading
          id="projects-title"
          index="04"
          eyebrow="Selected work"
          title="Systems I've *shipped.*"
          description="Production client work at Blu Parrot Ventures alongside my own end-to-end builds. Each card opens a case study: the problem, the architecture, how data moves, and what changed."
        />

        <Reveal delay={0.1}>
          <div
            role="toolbar"
            aria-label="Filter projects by category"
            className="no-scrollbar -mx-5 mt-12 flex gap-1.5 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0"
          >
            {projectCategories.map((c) => {
              const on = filter === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setFilter(c.id)}
                  aria-pressed={on}
                  className={cn(
                    "relative isolate inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-[13px] transition-colors duration-300",
                    on ? "border-transparent text-ink-950" : "border-line text-muted hover:border-line-strong hover:text-fg",
                  )}
                >
                  {on ? (
                    <motion.span
                      layoutId="project-filter"
                      className="absolute inset-0 -z-10 rounded-full bg-fg"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  ) : null}
                  {c.label}
                  <span className={cn("font-mono text-[10px]", on ? "text-ink-950/60" : "text-subtle")}>{count(c.id)}</span>
                </button>
              );
            })}
          </div>
        </Reveal>

        <LayoutGroup>
          <motion.ul layout className="mt-8 grid grid-flow-dense gap-5 md:grid-cols-2 lg:grid-cols-6">
            <AnimatePresence mode="popLayout" initial={false}>
              {visible.map((p, i) => {
                const large = i < L;
                return (
                  <motion.li
                    key={p.slug}
                    layout
                    initial={{ opacity: 0, y: 24, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.2 } }}
                    transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                    className={cn(large ? "lg:col-span-3" : "lg:col-span-2")}
                  >
                    <Reveal className="h-full" delay={(i % 3) * 0.06}>
                      <ProjectCard project={p} large={large} />
                    </Reveal>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </motion.ul>
        </LayoutGroup>
      </div>
    </section>
  );
}
