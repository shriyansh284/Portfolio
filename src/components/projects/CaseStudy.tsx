import { ArrowRight, ArrowUpRight, Building2, Check, Lock, User } from "lucide-react";
import Link from "next/link";
import { categoryLabel, projects, type Project } from "@/content/projects";
import { isPlaceholder } from "@/content/profile";
import { GithubIcon } from "@/components/ui/BrandIcons";
import { Reveal } from "@/components/ui/Reveal";
import { accentHex, cn } from "@/lib/utils";
import { ArchitectureDiagram } from "./ArchitectureDiagram";
import { CaseToc } from "./CaseToc";
import { ProjectGlyph } from "./ProjectGlyph";

function Section({
  id,
  index,
  title,
  children,
}: {
  id: string;
  index: number;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-8 border-t border-line py-10 first:border-t-0 first:pt-0 sm:py-12">
      <Reveal>
        <h3 id={`${id}-h`} className="flex items-baseline gap-3 text-xl font-medium tracking-tight text-fg sm:text-2xl">
          <span className="font-mono text-xs text-cyan">{String(index).padStart(2, "0")}</span>
          {title}
        </h3>
      </Reveal>
      <div className="mt-5">{children}</div>
    </section>
  );
}

export function CaseStudy({ project, variant }: { project: Project; variant: "modal" | "page" }) {
  const color = accentHex[project.accent];
  const idx = projects.findIndex((p) => p.slug === project.slug);
  const next = projects[(idx + 1) % projects.length];
  const metrics = project.results.filter((r) => r.metric);
  const qualitative = project.results.filter((r) => !r.metric);
  const Heading = variant === "page" ? "h1" : "h2";
  const p = (s: string) => `cs-${project.slug}-${s}`;

  const toc = [
    { id: p("overview"), label: "Overview" },
    { id: p("problem"), label: "Problem & solution" },
    { id: p("architecture"), label: "Architecture" },
    { id: p("flow"), label: "Data flow" },
    { id: p("tech"), label: "Technologies" },
    { id: p("impl"), label: "Implementation" },
    { id: p("results"), label: "Results" },
    ...(project.challenges.length ? [{ id: p("challenges"), label: "Challenges & decisions" }] : []),
  ];

  return (
    <article className="relative">
      {/* Header */}
      <header className="relative overflow-hidden border-b border-line">
        <div aria-hidden className="absolute inset-0 bg-grid opacity-25 [mask-image:linear-gradient(180deg,#000,transparent)]" />
        <div aria-hidden className="absolute -right-24 -top-32 h-96 w-96 rounded-full blur-[110px]" style={{ background: color, opacity: 0.18 }} />
        <div className="relative grid gap-8 px-5 pb-10 pt-16 sm:px-10 sm:pt-14 lg:grid-cols-[1.25fr_1fr] lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              {project.categories.map((c) => (
                <span key={c} className="rounded-full border border-line px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-fg/75">
                  {categoryLabel[c]}
                </span>
              ))}
              <span className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-subtle">
                {project.kind === "client" ? <Building2 size={12} aria-hidden /> : <User size={12} aria-hidden />}
                {project.kind === "client" ? "Client work" : "Personal project"}
              </span>
            </div>
            <Heading id="case-title" className="mt-5 text-[clamp(2rem,4.6vw,3.5rem)] font-medium leading-[1.04] tracking-[-0.035em] text-fg text-balance">
              {project.title}
            </Heading>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg text-pretty">{project.tagline}</p>

            <dl className="mt-7 grid max-w-xl grid-cols-2 gap-x-6 gap-y-4 text-sm sm:grid-cols-3">
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-subtle">Context</dt>
                <dd className="mt-1 text-fg/90">{project.org ?? "Independent build"}</dd>
              </div>
              {project.client ? (
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-subtle">Client</dt>
                  <dd className="mt-1 text-fg/90">{project.client}</dd>
                </div>
              ) : null}
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-subtle">Role</dt>
                <dd className="mt-1 text-fg/90">{project.kind === "client" ? "AI/ML Engineer" : "Developer, end to end"}</dd>
              </div>
            </dl>

            <div className="mt-7 flex flex-wrap gap-2.5">
              {project.links.repo ? (
                <a
                  href={project.links.repo}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={isPlaceholder(project.links.repo) ? "GitHub link coming soon" : undefined}
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-line-strong bg-white/[0.04] px-4 text-sm text-fg transition-colors hover:bg-white/[0.08]"
                >
                  <GithubIcon size={15} /> View on GitHub <ArrowUpRight size={14} aria-hidden />
                </a>
              ) : (
                <span className="inline-flex h-10 items-center gap-2 rounded-full border border-line px-4 text-sm text-muted">
                  <Lock size={14} aria-hidden /> Proprietary client work: code isn&apos;t public
                </span>
              )}
              {project.links.demo ? (
                <a
                  href={project.links.demo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-fg px-4 text-sm font-medium text-ink-950"
                >
                  Live demo <ArrowUpRight size={14} aria-hidden />
                </a>
              ) : null}
            </div>
          </div>

          <div className="relative hidden aspect-[16/9] rounded-3xl border border-line bg-ink-950/60 lg:block">
            <div aria-hidden className="absolute inset-0 bg-dots opacity-30 mask-radial" />
            <ProjectGlyph glyph={project.glyph} accent={project.accent} className="relative h-full w-full p-6" />
          </div>
        </div>

        {metrics.length ? (
          <ul className="relative grid border-t border-line sm:grid-flow-col sm:auto-cols-fr">
            {metrics.map((m) => (
              <li key={m.label} className="border-b border-line px-5 py-5 last:border-b-0 sm:border-b-0 sm:border-r sm:px-10 sm:last:border-r-0">
                <div className="text-3xl font-medium tracking-[-0.03em] sm:text-4xl" style={{ color }}>
                  {m.metric}
                </div>
                <div className="mt-1 text-sm text-muted">{m.label}</div>
              </li>
            ))}
          </ul>
        ) : null}
      </header>

      {/* Body */}
      <div className="grid gap-10 px-5 py-12 sm:px-10 lg:grid-cols-[200px_1fr] lg:gap-14">
        <aside className="hidden lg:block">
          <CaseToc items={toc} />
        </aside>

        <div className="min-w-0">
          <Section id={p("overview")} index={1} title="Overview">
            <p className="max-w-3xl text-base leading-[1.8] text-muted sm:text-[17px]">{project.overview}</p>
          </Section>

          <Section id={p("problem")} index={2} title="Problem & solution">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-line bg-white/[0.02] p-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-subtle">The problem</p>
                <p className="mt-3 text-[15px] leading-relaxed text-fg/85">{project.problem}</p>
              </div>
              <div className="rounded-2xl border p-5" style={{ borderColor: `${color}40`, background: `${color}0d` }}>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em]" style={{ color }}>
                  The solution
                </p>
                <p className="mt-3 text-[15px] leading-relaxed text-fg/85">{project.solution}</p>
              </div>
            </div>
          </Section>

          <Section id={p("architecture")} index={3} title="Architecture">
            <ArchitectureDiagram stages={project.architecture.stages} accent={project.accent} caption={project.architecture.caption} />
          </Section>

          <Section id={p("flow")} index={4} title="Data flow">
            <ol className="relative space-y-0">
              {project.dataFlow.map((step, i) => (
                <li key={i} className="relative flex gap-4 pb-6 last:pb-0">
                  {i < project.dataFlow.length - 1 ? (
                    <span aria-hidden className="absolute left-[15px] top-8 h-[calc(100%-2rem)] w-px bg-gradient-to-b from-line-strong to-transparent" />
                  ) : null}
                  <span
                    className="relative z-10 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border font-mono text-[11px]"
                    style={{ borderColor: `${color}66`, color }}
                  >
                    {i + 1}
                  </span>
                  <p className="pt-1 text-[15px] leading-relaxed text-fg/85">{step}</p>
                </li>
              ))}
            </ol>
          </Section>

          <Section id={p("tech")} index={5} title="Technologies">
            <ul className="flex flex-wrap gap-2">
              {project.stack.map((t) => (
                <li key={t} className="rounded-lg border border-line bg-white/[0.03] px-3 py-1.5 font-mono text-[12.5px] text-fg/85">
                  {t}
                </li>
              ))}
            </ul>
          </Section>

          <Section id={p("impl")} index={6} title="Implementation">
            <ul className="space-y-3">
              {project.implementation.map((it) => (
                <li key={it} className="flex gap-3 text-[15px] leading-relaxed text-fg/85">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: color }} />
                  {it}
                </li>
              ))}
            </ul>
            <div className="mt-6 rounded-2xl border border-line bg-ink-950/60 p-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-subtle">My contribution</p>
              <p className="mt-2 text-[15px] leading-relaxed text-fg/90">{project.contribution}</p>
            </div>
          </Section>

          <Section id={p("results")} index={7} title="Results">
            <ul className="grid gap-3 sm:grid-cols-2">
              {[...metrics, ...qualitative].map((r) => (
                <li key={r.label} className="flex gap-3 rounded-2xl border border-line bg-white/[0.02] p-4 text-[15px] leading-snug text-fg/85">
                  <Check size={18} className="mt-0.5 shrink-0" style={{ color }} aria-hidden />
                  <span>
                    {r.metric ? <strong className="font-medium text-fg">{r.metric} </strong> : null}
                    {r.label}
                  </span>
                </li>
              ))}
            </ul>
          </Section>

          {project.challenges.length ? (
            <Section id={p("challenges")} index={8} title="Challenges & decisions">
              <div className="grid gap-4 md:grid-cols-2">
                {project.challenges.map((c) => (
                  <div key={c.title} className="rounded-2xl border border-line bg-white/[0.02] p-5">
                    <h4 className="text-base font-medium tracking-tight text-fg">{c.title}</h4>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{c.body}</p>
                  </div>
                ))}
              </div>
            </Section>
          ) : null}

          {/* Next */}
          <Link
            href={`/projects/${next.slug}`}
            scroll={variant === "page"}
            replace={variant === "modal"}
            className={cn(
              "group mt-6 flex items-center justify-between gap-6 rounded-3xl border border-line bg-white/[0.02] p-6 transition-colors hover:border-line-strong hover:bg-white/[0.04] sm:p-8",
            )}
          >
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-subtle">Next case study</p>
              <p className="mt-2 text-xl font-medium tracking-tight text-fg sm:text-2xl">{next.title}</p>
            </div>
            <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-line-strong transition-all duration-500 group-hover:translate-x-1 group-hover:bg-fg group-hover:text-ink-950">
              <ArrowRight size={18} aria-hidden />
            </span>
          </Link>
        </div>
      </div>
    </article>
  );
}
