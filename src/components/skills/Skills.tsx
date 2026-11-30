"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, CircleDot } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { projects } from "@/content/projects";
import { categoryById, skillCategories, skills, type Skill, type SkillCategoryId } from "@/content/skills";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useMediaQuery, useScrollingRef } from "@/lib/hooks";
import { cn, round2 } from "@/lib/utils";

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

/** Phones: one large label, pushed outward from its domain (away from the domain name), kept inside the map. */
function phoneLabelOf(p: Placed) {
  const cos = Math.cos(p.angle);
  const sin = Math.sin(p.angle);
  const w = shortName(p.skill.name).length * 32 * 0.56;
  const anchor: "start" | "middle" | "end" = cos > 0.3 ? "start" : cos < -0.3 ? "end" : "middle";
  let lx = p.x + cos * 26;
  const left = anchor === "start" ? lx : anchor === "end" ? lx - w : lx - w / 2;
  lx += Math.max(0, 12 - left) - Math.max(0, left + w - (W - 12));
  const ly = Math.min(Math.max(p.y + sin * 30 + 11, 34), H - 12);
  return { anchor, lx: round2(lx), ly: round2(ly) };
}

/** Phones: a domain's name sits between its cluster and the centre of the map, clear of its dots. */
function phoneHubLabel(h: { x: number; y: number; r: number }) {
  const dx = C.x - h.x;
  const dy = C.y - h.y;
  const d = Math.hypot(dx, dy) || 1;
  const off = h.r + 34;
  return { x: round2(h.x + (dx / d) * off), y: round2(h.y + (dy / d) * off + 10) };
}

/** Where a skill's label sits on tablets and desktops. */
function labelOf(p: Placed) {
  const cos = Math.cos(p.angle);
  const sin = Math.sin(p.angle);
  // Labels lean away from their neighbours so crowded clusters don't collide. Nodes pointing
  // straight up or down keep a centred label, except near the bottom edge, where the label goes
  // beside the node to stay clear of the legend.
  const side = Math.abs(cos) <= 0.12 && sin > 0 && p.y > H - 80;
  const anchor: "start" | "middle" | "end" = side || cos > 0.12 ? "start" : cos < -0.12 ? "end" : "middle";
  const lx = round2(side ? p.x + 10 : p.x + (Math.abs(cos) > 0.35 ? cos * 12 : anchor === "middle" ? 0 : Math.sign(cos) * 6));
  const ly = round2(side ? p.y + 4.5 : p.y + sin * 15 + 4.5);
  return { anchor, lx, ly };
}

function useLayout() {
  return useMemo(() => {
    const hubs = HUB_ORDER.map((id, i) => {
      const a = (-90 + i * 60) * (Math.PI / 180);
      const n = skills.filter((s) => s.category === id).length;
      const r = n <= 4 ? 54 : n <= 7 ? 72 : 90;
      return { id, x: round2(C.x + 265 * Math.cos(a)), y: round2(C.y + 215 * Math.sin(a)), angle: a, r };
    });
    const placed: Placed[] = [];
    hubs.forEach((hub) => {
      const members = skills.filter((s) => s.category === hub.id);
      const n = members.length;
      members.forEach((skill, k) => {
        const angle = hub.angle + (k * 2 * Math.PI) / n;
        placed.push({ skill, x: round2(hub.x + hub.r * Math.cos(angle)), y: round2(hub.y + hub.r * Math.sin(angle)), angle });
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
  const scrolling = useScrollingRef();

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
  // Phones get the whole map too, drawn for a small screen: domain names and the selected skill
  // are enlarged, the other skill labels are left to the list in the panel below.
  const wide = useMediaQuery("(min-width: 768px)", true);
  const k = wide ? 1 : 1.9; // dot and tap-target scale on phones

  return (
    <section id="skills" aria-labelledby="skills-title" className="relative py-28 sm:py-36">
      <div aria-hidden className="absolute inset-x-0 top-0 hairline" />
      <div className="container-x">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeading
            id="skills-title"
            eyebrow="Skills"
            title="Skills, and where I used them"
            description="No proficiency bars. Each skill links to the projects where I used it. Hover the map or pick a domain."
          />
          <Reveal delay={0.2}>
            <dl className="flex gap-8 font-mono text-xs text-subtle lg:pb-2">
              <div>
                <dt>Skills</dt>
                <dd className="mt-1 text-2xl tracking-normal text-fg">{skills.length}</dd>
              </div>
              <div>
                <dt>Domains</dt>
                <dd className="mt-1 text-2xl tracking-normal text-fg">{skillCategories.length}</dd>
              </div>
              <div>
                <dt>Used in projects</dt>
                <dd className="mt-1 text-2xl tracking-normal text-fg">{withEvidence}</dd>
              </div>
            </dl>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Constellation (pointer enhancement; the panel is the accessible equivalent) */}
          <Reveal className="relative lg:col-span-7" y={20}>
            <div className="relative overflow-hidden rounded-[28px] border border-line bg-[radial-gradient(ellipse_at_center,var(--map-from)_0%,var(--map-to)_70%)]">
              <svg
                viewBox={`0 0 ${W} ${H}`}
                className="relative block h-auto w-full"
                aria-hidden
              >
                <defs>
                  <radialGradient id="core-g">
                    <stop offset="0%" stopColor="#4C8DFF" stopOpacity="0.9" />
                    <stop offset="100%" stopColor="#4C8DFF" stopOpacity="0" />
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
                          stroke="#4C8DFF"
                          strokeOpacity="0.45"
                          strokeWidth="1"
                          className="flow-dash"
                        />
                      );
                    })
                  : null}

                {/* core */}
                <circle cx={C.x} cy={C.y} r="46" fill="url(#core-g)" opacity="0.25" />
                <circle cx={C.x} cy={C.y} r="5" style={{ fill: "var(--color-fg)" }} />
                <circle cx={C.x} cy={C.y} r="14" fill="none" strokeOpacity="0.2" style={{ stroke: "var(--color-fg)" }} />

                {/* hubs */}
                {hubs.map((h) => {
                  const c = categoryById[h.id];
                  const on = h.id === cat;
                  const hl = wide ? { x: h.x, y: h.y + (h.y < C.y ? -16 : 26) } : phoneHubLabel(h);
                  return (
                    <g
                      key={`h-${h.id}`}
                      onMouseEnter={() => !scrolling.current && selectCat(h.id)}
                      onClick={() => selectCat(h.id)}
                      style={{ cursor: "pointer" }}
                      data-cursor
                    >
                      <circle cx={h.x} cy={h.y} r={20 * k} fill="transparent" />
                      <circle cx={h.x} cy={h.y} r={(on ? 9 : 7) * k} stroke={c.color} strokeWidth={(on ? 2 : 1.2) * k} style={{ fill: "var(--color-ink-900)", transition: "all .4s" }} />
                      {on ? <circle cx={h.x} cy={h.y} r={16 * k} fill="none" stroke={c.color} strokeOpacity="0.35" className="origin-center" /> : null}
                      <text
                        x={hl.x}
                        y={hl.y}
                        textAnchor="middle"
                        className="font-mono "
                        fontSize={wide ? 12.5 : 30}
                        letterSpacing="0.3"
                        style={{ fill: on ? c.color : "var(--color-subtle)", paintOrder: "stroke", stroke: "var(--halo)", strokeWidth: wide ? 5 : 9, transition: "fill .4s" }}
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
                  // Related skills stay highlighted; their labels appear on hover (avoids collisions).
                  // On phones only the selected skill is labelled, large enough to read.
                  const showLabel = wide ? inCat || isActive : isActive;
                  const { anchor, lx, ly } = wide ? labelOf(p) : phoneLabelOf(p);
                  return (
                    <g
                      key={`n-${p.skill.name}`}
                      onMouseEnter={() => !scrolling.current && selectSkill(p.skill)}
                      onClick={() => selectSkill(p.skill)}
                      style={{ cursor: "pointer" }}
                      data-cursor
                    >
                      <circle cx={p.x} cy={p.y} r={13 * (wide ? 1 : 2.2)} fill="transparent" />
                      {isActive ? (
                        <circle
                          cx={p.x}
                          cy={p.y}
                          r={13 * k}
                          fill={c.color}
                          opacity="0.2"
                          style={{ transformBox: "fill-box", transformOrigin: "center" }}
                        />
                      ) : null}
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r={(isActive ? 5.5 : p.skill.usedIn.length ? 4 : 3) * k}
                        stroke={c.color}
                        strokeWidth={1.2 * k}
                        opacity={inCat || isRelated || isActive ? 1 : 0.32}
                        style={{ fill: p.skill.usedIn.length ? c.color : "var(--color-ink-900)", transition: "opacity .4s" }}
                      />
                      <text
                        x={lx}
                        y={ly}
                        textAnchor={anchor}
                        fontSize={wide ? 14.5 : 32}
                        opacity={showLabel ? 1 : 0}
                        style={{ fill: isActive ? "var(--color-strong)" : isRelated && !inCat ? "#4C8DFF" : "var(--color-soft)", paintOrder: "stroke", stroke: "var(--halo)", strokeWidth: wide ? 4 : 9, transition: "opacity .35s, fill .35s" }}
                        fontWeight={isActive ? 600 : 400}
                      >
                        {shortName(p.skill.name)}
                      </text>
                    </g>
                  );
                })}
              </svg>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-5 pb-4 pt-1 font-mono text-xs text-subtle md:absolute md:bottom-4 md:left-5 md:p-0">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-blue" /> Used in documented work
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full border border-blue" /> Toolkit
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-px w-4 bg-blue" /> Used together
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
                          className="absolute inset-0 -z-10 rounded-full border border-tint/10 bg-tint/[0.07]"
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
                          onMouseEnter={() => !scrolling.current && selectSkill(s)}
                          onFocus={() => selectSkill(s)}
                          aria-pressed={on}
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[13px] transition-all duration-300",
                            on
                              ? "border-tint/25 bg-tint/[0.08] text-fg"
                              : "border-line bg-tint/[0.02] text-fg/75 hover:border-line-strong hover:text-fg",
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
                    <div className="flex items-center gap-2 font-mono text-xs " style={{ color: categoryById[active.category].color }}>
                      <CircleDot size={12} aria-hidden /> {categoryById[active.category].label}
                    </div>
                    <h3 className="mt-2 text-xl font-medium tracking-tight text-fg">{active.name}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">{active.blurb}</p>

                    <p className="mt-5 font-mono text-xs text-subtle">
                      {active.usedIn.length ? "Applied in" : "Evidence"}
                    </p>
                    {active.usedIn.length ? (
                      <ul className="mt-2 space-y-1.5">
                        {active.usedIn.map((slug) => {
                          const ev = evidenceTitle(slug);
                          const cls =
                            "group flex items-center justify-between gap-3 rounded-lg border border-transparent px-2.5 py-2 -mx-2.5 text-sm text-fg/90 transition-colors hover:border-line hover:bg-tint/[0.03]";
                          return (
                            <li key={slug}>
                              {ev.internal ? (
                                <Link href={ev.href} scroll={false} className={cls}>
                                  {ev.title}
                                  <ArrowUpRight size={14} className="shrink-0 text-subtle transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-blue" />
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
                        On my resume toolkit; not tied to a project write-up here yet.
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
