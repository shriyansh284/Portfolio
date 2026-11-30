import { Award, BookOpen, GraduationCap, Trophy } from "lucide-react";
import { certifications, education, leadership } from "@/content/education";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { TiltCard } from "@/components/ui/TiltCard";

export function Education() {
  return (
    <section id="education" aria-labelledby="education-title" className="relative py-28 sm:py-32">
      <div aria-hidden className="absolute inset-x-0 top-0 hairline" />
      <div className="container-x">
        <SectionHeading id="education-title" eyebrow="Education & credentials" title="Education and leadership" />

        <div className="mt-14 grid gap-4 lg:grid-cols-12">
          {/* Degree */}
          <Reveal className="lg:col-span-7">
            <TiltCard max={3} className="h-full rounded-3xl">
              <div className="relative h-full overflow-hidden rounded-3xl border border-line bg-[linear-gradient(150deg,var(--card-from),var(--card-to)_60%)] p-6 sm:p-8">
                <div className="relative flex items-start justify-between gap-4">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-line-strong bg-tint/[0.04] text-blue">
                    <GraduationCap size={20} aria-hidden />
                  </span>
                  <span className="rounded-full border border-line-strong px-3 py-1 font-mono text-xs text-fg/80">{education.period}</span>
                </div>
                <h3 className="relative mt-8 text-2xl font-medium tracking-[-0.02em] text-fg sm:text-3xl">{education.degree}</h3>
                <p className="relative mt-2 text-muted">
                  {education.institution}, {education.city}
                </p>
                <div className="relative mt-6 inline-flex items-baseline gap-2 rounded-2xl border border-line bg-ink-950/60 px-4 py-3">
                  <span className="text-3xl font-medium tracking-tight text-fg">8.1</span>
                  <span className="font-mono text-xs text-subtle">CGPA</span>
                </div>
                <div className="relative mt-7">
                  <p className="flex items-center gap-2 font-mono text-xs text-subtle">
                    <BookOpen size={12} aria-hidden /> Relevant coursework
                  </p>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {education.coursework.map((c) => (
                      <li key={c} className="rounded-full border border-line bg-tint/[0.03] px-3 py-1 text-sm text-fg/85">
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </TiltCard>
          </Reveal>

          {/* Certification */}
          <div className="grid gap-4 lg:col-span-5">
            {certifications.map((c) => (
              <Reveal key={c.title} delay={0.08}>
                <div className="relative h-full overflow-hidden rounded-3xl border border-line bg-ink-900/60 p-6 sm:p-7">
                  <span className="relative inline-flex h-11 w-11 items-center justify-center rounded-xl border border-line-strong bg-tint/[0.04] text-blue">
                    <Award size={20} aria-hidden />
                  </span>
                  <p className="relative mt-6 font-mono text-xs text-subtle">
                    Certification · {c.issuer} · {c.year}
                  </p>
                  <h3 className="relative mt-2 text-xl font-medium tracking-tight text-fg">{c.title}</h3>
                  <p className="relative mt-2 text-sm leading-relaxed text-muted">
                    NPTEL is a national program for online courses run by IITs and IISc.
                  </p>
                </div>
              </Reveal>
            ))}

            <Reveal delay={0.14}>
              <div className="relative overflow-hidden rounded-3xl border border-line bg-ink-900/60 p-6 sm:p-7">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-line-strong bg-tint/[0.04] text-blue">
                  <Trophy size={20} aria-hidden />
                </span>
                <h3 className="mt-6 text-xl font-medium tracking-tight text-fg">Placement Cell President</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Led a 50-member team, ran campus recruitment drives and onboarded recruiters. I also organized a Sports Fest and a Techno-Cultural Fest.
                </p>
              </div>
            </Reveal>
          </div>

          {/* Leadership numbers */}
          <Reveal className="lg:col-span-12" delay={0.1}>
            <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-3 lg:grid-cols-5">
              {leadership.map((l) => (
                <li key={l.label} className="bg-ink-950 p-5 sm:p-6">
                  <p className="text-3xl font-medium tracking-[-0.02em] text-fg sm:text-4xl">{l.value}</p>
                  <p className="mt-2 text-sm leading-snug text-muted">{l.label}</p>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
