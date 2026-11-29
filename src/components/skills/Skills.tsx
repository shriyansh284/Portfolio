"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, CircleDot } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { projects } from "@/content/projects";
import { categoryById, skillCategories, skills, type Skill, type SkillCategoryId } from "@/content/skills";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { cn } from "@/lib/utils";

const SHORT: Record<string, string> = {
  "Machine Learning": "ML",
  "Predictive Modeling": "Predictive",
  "Computer Vision (CNN)": "CNN",
  "Time-Series Forecasting": "Forecasting",
  "BERT & Transformers": "Transformers",
  "Generative AI": "GenAI",
  "Voice AI & Speech-to-Text": "Voice AI",
  "Exploratory Data Analysis": "EDA",
  "Data Cleaning & Preprocessing": "Data Cleaning",
  "Data Validation & Reconciliation": "Validation",
  "Statistical Analysis": "Statistics",
  "Feature Engineering": "Features",
  "Power BI (DAX)": "Power BI",
  "Dashboard Development": "Dashboards",
  "BI Reporting & Executive Presentations": "BI Reporting",
  "Azure (Container Apps · DevOps)": "Azure",
  "SQL Server (SSMS)": "SQL Server",
  "Jupyter Notebook": "Jupyter",
  "AWS (EC2)": "AWS",
};
const shortName = (s: string) => SHORT[s] ?? s;

const W = 900;
const H = 680;
const C = { x: 450, y: 340 };
const HUB_ORDER: SkillCategoryId[] = ["genai", "ml", "analytics", "viz", "eng", "lang"];

interface Placed {
  skill: Skill;
  x: number;
  y: number;
  angle: number;
}

function useLayout() {
  return useMemo(() => {
    const hubs = HUB_ORDER.map((id, i) => {
      const a = (-90 + i * 60) * (Math.PI / 180);
      return { id, x: C.x + 265 * Math.cos(a), y: C.y + 215 * Math.sin(a), angle: a };
    });
    const placed: Placed[] = [];
    hubs.forEach((hub) => {
      const members = skills.filter((s) => s.category === hub.id);
      const n = members.length;
      const r = n <= 4 ? 54 : n <= 7 ? 72 : 90;
      members.forEach((skill, k) => {
        const angle = hub.angle + (k * 2 * Math.PI) / n;
        placed.push({ skill, x: hub.x + r * Math.cos(angle), y: hub.y + r * Math.sin(angle), angle });
      });
    });
    const byName = new Map(placed.map((p) => [p.skill.name, p]));
    return { hubs, placed, byName };
  }, []);
}

function coUsed(skill: Skill) {
  if (!skill.usedIn.length) return new Set<string>();
  const set = new Set<string>();
  skills.forEach((s) => {
    if (s.name !== skill.name && s.usedIn.some((u) => skill.usedIn.includes(u))) set.add(s.name);
  });
  return set;
}

const evidenceTitle = (slug: string) =>
  slug === "blu-parrot"
    ? { title: "AI/ML Engineer role · Blu Parrot Ventures", href: "#experience", internal: false }
    : { title: projects.find((p) => p.slug === slug)?.title ?? slug, href: `/projects/${slug}`, internal: true };

export function Skills() {
  const { hubs, placed, byName } = useLayout();
  const [cat, setCat] = useState<SkillCategoryId>("genai");
  const [activeName, setActiveName] = useState<string>("RAG");

  const active = skills.find((s) => s.name === activeName) ?? skills[0];
  const related = useMemo(() => coUsed(active), [active]);
  const withEvidence = skills.filter((s) => s.usedIn.length > 0).length;
  const catSkills = skills.filter((s) => s.category === cat);

  const selectCat = (id: SkillCategoryId) => {
    setCat(id);
    const first = skills.find((s) => s.category === id && s.usedIn.length) ?? skills.find((s) => s.category === id);
    if (first) setActiveName(first.name);
  };
  const selectSkill = (s: Skill) => {
    setActiveName(s.name);
    if (s.category !== cat) setCat(s.category);
  };

  const activePos = byName.get(active.name);

  return (
    <section id="skills" aria-labelledby="skills-title" className="relative py-28 sm:py-36">
      <div aria-hidden className="absolute inset-x-0 top-0 hairline" />
      <div aria-hidden className="pointer-events-none absolute left-[-10%] top-1/3 h-[520px] w-[520px] rounded-full bg-blue/10 blur-[140px]" />
      <div className="container-x">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeading
            id="skills-title"
            index="03"
            eyebrow="Skills"
            title="Proof, not *percentages.*"
            description="No made-up proficiency bars. Every skill links to the work where I used it. Hover the constellation or pick a domain to trace it."
          />
          <Reveal delay={0.2}>
            <dl className="flex gap-8 font-mono text-xs uppercase tracking-[0.16em] text-subtle lg:pb-2">
              <div>
                <dt>Skills</dt>
                <dd className="mt-1 text-2xl tracking-normal text-fg">{skills.length}</dd>
              </div>
              <div>
                <dt>Domains</dt>
                <dd className="mt-1 text-2xl tracking-normal text-fg">{skillCategories.length}</dd>
              </div>
              <div>
                <dt>Backed by work</dt>
                <dd className="mt-1 text-2xl tracking-normal text-fg">{withEvidence}</dd>
              </div>
            </dl>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Constellation (pointer enhancement; the panel is the accessible equivalent) */}
          <Reveal className="relative hidden lg:col-span-7 lg:block" y={20}>
            <div className="relative overflow-hidden rounded-[28px] border border-line bg-[radial-gradient(ellipse_at_center,#0f1526_0%,#0a0d16_70%)]">
              <div aria-hidden className="absolute inset-0 bg-dots opacity-25 mask-radial" />
              <svg
                viewBox={`0 0 ${W} ${H}`}
                className="relative block h-auto w-full"
                aria-hidden
              >
                <defs>
                  <radialGradient id="core-g">
                    <stop offset="0%" stopColor="#3DD9EB" stopOpacity="0.9" />
                    <stop offset="100%" stopColor="#3DD9EB" stopOpacity="0" />
                  </radialGradient>
                </defs>

                {/* core → hubs */}
                {hubs.map((h) => (
                  <line
                    key={h.id}
                    x1={C.x}
                    y1={C.y}
                    x2={h.x}
                    y2={h.y}
                    stroke={categoryById[h.id].color}
                    strokeOpacity={h.id === cat ? 0.55 : 0.12}
                    strokeWidth={h.id === cat ? 1.4 : 1}
                    className={h.id === cat ? "flow-dash" : undefined}
                  />
                ))}

                {/* hub → skills */}
                {placed.map((p) => {
                  const hub = hubs.find((h) => h.id === p.skill.category)!;
                  const on = p.skill.category === cat;
                  return (
                    <line
                      key={`l-${p.skill.name}`}
                      x1={hub.x}
                      y1={hub.y}
                      x2={p.x}
                      y2={p.y}
                      stroke={categoryById[p.skill.category].color}
                      strokeOpacity={on ? 0.3 : 0.07}
                      style={{ transition: "stroke-opacity .5s" }}
                    />
                  );
                })}

                {/* evidence links: skills used together on the same project */}
                {activePos
                  ? [...related].map((name) => {
                      const q = byName.get(name);
                      if (!q) return null;
                      const cx = (activePos.x + q.x) / 2 + (C.x - (activePos.x + q.x) / 2) * 0.45;
                      const cy = (activePos.y + q.y) / 2 + (C.y - (activePos.y + q.y) / 2) * 0.45;
                      return (
                        <path
                          key={`r-${name}`}
                          d={`M${activePos.x},${activePos.y} Q${cx},${cy} ${q.x},${q.y}`}
                          fill="none"
                          stroke="#3DD9EB"
                          strokeOpacity="0.45"
                          strokeWidth="1"
                          className="flow-dash"
                        />
                      );
                    })
                  : null}

                {/* core */}
                <circle cx={C.x} cy={C.y} r="46" fill="url(#core-g)" opacity="0.25" />
                <circle cx={C.x} cy={C.y} r="5" fill="#E8ECF4" />
                <circle cx={C.x} cy={C.y} r="14" fill="none" stroke="#E8ECF4" strokeOpacity="0.2" />

                {/* hubs */}
                {hubs.map((h) => {
                  const c = categoryById[h.id];
                  const on = h.id === cat;
                  return (
                    <g
                      key={`h-${h.id}`}
                      onMouseEnter={() => selectCat(h.id)}
                      onClick={() => selectCat(h.id)}
                      style={{ cursor: "pointer" }}
                      data-cursor
                    >
                      <circle cx={h.x} cy={h.y} r="20" fill="transparent" />
                      <circle cx={h.x} cy={h.y} r={on ? 9 : 7} fill="#0b0f19" stroke={c.color} strokeWidth={on ? 2 : 1.2} style={{ transition: "all .4s" }} />
                      {on ? <circle cx={h.x} cy={h.y} r="16" fill="none" stroke={c.color} strokeOpacity="0.35" className="origin-center" /> : null}
                      <text
                        x={h.x}
                        y={h.y + (h.y < C.y ? -16 : 26)}
                        textAnchor="middle"
                        className="font-mono uppercase"
                        fontSize="12.5"
                        letterSpacing="1.6"
                        fill={on ? c.color : "#5D667C"}
                        style={{ paintOrder: "stroke", stroke: "#0a0d16", strokeWidth: 5, transition: "fill .4s" }}
                      >
                        {c.short}
                      </text>
                    </g>
                  );
                })}

                {/* skill nodes */}
                {placed.map((p) => {
                  const c = categoryById[p.skill.category];
                  const isActive = p.skill.name === active.name;
                  const isRelated = related.has(p.skill.name);
                  const inCat = p.skill.category === cat;
                  const showLabel = inCat || isActive; // related skills stay highlighted; their labels appear on hover (avoids collisions)
                  const cos = Math.cos(p.angle);
                  const anchor = cos > 0.35 ? "start" : cos < -0.35 ? "end" : "middle";
                  const lx = p.x + cos * 12;
                  const ly = p.y + Math.sin(p.angle) * 15 + 4.5;
                  return (
                    <g
                      key={`n-${p.skill.name}`}
                      onMouseEnter={() => selectSkill(p.skill)}
                      onClick={() => selectSkill(p.skill)}
                      style={{ cursor: "pointer" }}
                      data-cursor
                    >
                      <circle cx={p.x} cy={p.y} r="13" fill="transparent" />
                      {isActive ? (
                        <circle
                          cx={p.x}
                          cy={p.y}
                          r="13"
                          fill={c.color}
                          opacity="0.2"
                          className="animate-pulse-soft"
                          style={{ transformBox: "fill-box", transformOrigin: "center" }}
                        />
                      ) : null}
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r={isActive ? 5.5 : p.skill.usedIn.length ? 4 : 3}
                        fill={p.skill.usedIn.length ? c.color : "#0b0f19"}
                        stroke={c.color}
                        strokeWidth="1.2"
                        opacity={inCat || isRelated || isActive ? 1 : 0.32}
                        style={{ transition: "opacity .4s" }}
                      />
                      <text
                        x={lx}
                        y={ly}
                        textAnchor={anchor}
                        fontSize="14.5"
                        fill={isActive ? "#FFFFFF" : isRelated && !inCat ? "#3DD9EB" : "#B9C2D6"}
                        opacity={showLabel ? 1 : 0}
                        style={{ paintOrder: "stroke", stroke: "#0a0d16", strokeWidth: 4, transition: "opacity .35s, fill .35s" }}
                        fontWeight={isActive ? 600 : 400}
                      >
                        {shortName(p.skill.name)}
                      </text>
                    </g>
                  );
                })}
              </svg>

              <div className="absolute bottom-4 left-5 flex items-center gap-4 font-mono text-[10px] uppercase tracking-[0.16em] text-subtle">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-blue" /> Used in documented work
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full border border-blue" /> Toolkit
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-px w-4 bg-cyan" /> Used together
                </span>
              </div>
            </div>
          </Reveal>

          {/* Panel */}
          <Reveal className="lg:col-span-5" delay={0.1}>
            <div className="flex h-full flex-col rounded-[28px] border border-line bg-ink-900/60 p-5 backdrop-blur-xl sm:p-7">
              <div role="tablist" aria-label="Skill domains" className="flex flex-wrap gap-1.5">
                {skillCategories.map((c) => {
                  const on = c.id === cat;
                  return (
                    <button
                      key={c.id}
                      role="tab"
                      type="button"
                      aria-selected={on}
                      aria-controls="skill-panel"
                      onClick={() => selectCat(c.id)}
                      className={cn(
                        "relative isolate inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs transition-colors",
                        on ? "text-fg" : "text-muted hover:text-fg",
                      )}
                    >
                      {on ? (
                        <motion.span
                          layoutId="skill-cat"
                          className="absolute inset-0 -z-10 rounded-full border border-white/10 bg-white/[0.07]"
                          transition={{ type: "spring", stiffness: 400, damping: 34 }}
                        />
                      ) : null}
                      <span className="h-1.5 w-1.5 rounded-full" style={{ background: c.color }} />
                      {c.label}
                    </button>
                  );
                })}
              </div>

              <div id="skill-panel" role="tabpanel" className="mt-6">
                <p className="text-sm text-muted">{categoryById[cat].description}</p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {catSkills.map((s) => {
                    const on = s.name === active.name;
                    return (
                      <li key={s.name}>
                        <button
                          type="button"
                          onClick={() => selectSkill(s)}
                          onMouseEnter={() => selectSkill(s)}
                          onFocus={() => selectSkill(s)}
                          aria-pressed={on}
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[13px] transition-all duration-300",
                            on
                              ? "border-white/25 bg-white/[0.08] text-fg shadow-[0_0_24px_-8px_rgba(61,217,235,0.6)]"
                              : "border-line bg-white/[0.02] text-fg/75 hover:border-line-strong hover:text-fg",
                          )}
                        >
                          {s.usedIn.length ? (
                            <span className="h-1.5 w-1.5 rounded-full" style={{ background: categoryById[s.category].color }} />
                          ) : null}
                          {s.name}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="mt-6 flex-1 rounded-2xl border border-line bg-ink-950/60 p-5" aria-live="polite">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={active.name}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.25 }}
                  >
                    <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em]" style={{ color: categoryById[active.category].color }}>
                      <CircleDot size={12} aria-hidden /> {categoryById[active.category].label}
                    </div>
                    <h3 className="mt-2 text-xl font-medium tracking-tight text-fg">{active.name}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">{active.blurb}</p>

                    <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.18em] text-subtle">
                      {active.usedIn.length ? "Applied in" : "Evidence"}
                    </p>
                    {active.usedIn.length ? (
                      <ul className="mt-2 space-y-1.5">
                        {active.usedIn.map((slug) => {
                          const ev = evidenceTitle(slug);
                          const cls =
                            "group flex items-center justify-between gap-3 rounded-lg border border-transparent px-2.5 py-2 -mx-2.5 text-sm text-fg/90 transition-colors hover:border-line hover:bg-white/[0.03]";
                          return (
                            <li key={slug}>
                              {ev.internal ? (
                                <Link href={ev.href} scroll={false} className={cls}>
                                  {ev.title}
                                  <ArrowUpRight size={14} className="shrink-0 text-subtle transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cyan" />
                                </Link>
                              ) : (
                                <a href={ev.href} className={cls}>
                                  {ev.title}
                                  <ArrowUpRight size={14} className="shrink-0 text-subtle" />
                                </a>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    ) : (
                      <p className="mt-2 text-sm text-muted">
                        On my résumé toolkit; not tied to a project write-up here yet.
                      </p>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
