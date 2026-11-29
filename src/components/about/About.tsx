import { Gauge, Rocket, ShieldCheck, Workflow } from "lucide-react";
import { aboutStory, focusAreas, principles, profile } from "@/content/profile";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Manifesto } from "./Manifesto";
import { ProfileCard } from "./ProfileCard";

const principleIcons = [Gauge, Workflow, ShieldCheck, Rocket];

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="relative py-28 sm:py-36">
      <div aria-hidden className="absolute inset-x-0 top-0 hairline" />
      <div className="container-x">
        <div className="max-w-5xl">
          <p className="mb-8 font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
            <span className="text-cyan">01</span> <span className="mx-2 inline-block h-px w-8 bg-line-strong align-middle" />{" "}
            Manifesto
          </p>
          <Manifesto text={profile.manifesto} accentFrom={5} />
        </div>

        <div className="mt-24 grid gap-14 lg:mt-32 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <SectionHeading
              id="about-title"
              index="02"
              eyebrow="About"
              title="An engineer who thinks like an *analyst.*"
            />
            <div className="mt-8 space-y-5 text-base leading-[1.75] text-muted sm:text-[17px]">
              {aboutStory.map((p, i) => (
                <Reveal key={i} delay={0.05 * i}>
                  <p className="text-pretty">{p}</p>
                </Reveal>
              ))}
            </div>

            <Reveal delay={0.1}>
              <div className="mt-10">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-subtle">What I&apos;m focused on</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {focusAreas.map((f) => (
                    <li
                      key={f}
                      className="rounded-full border border-line-strong bg-white/[0.025] px-3.5 py-1.5 text-sm text-fg/85"
                    >
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-5 lg:pt-10">
            <Reveal y={40}>
              <div className="lg:sticky lg:top-28">
                <ProfileCard />
              </div>
            </Reveal>
          </div>
        </div>

        <div className="mt-24 lg:mt-32">
          <Reveal>
            <h3 className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted">How I work</h3>
          </Reveal>
          <ol className="mt-6 grid gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {principles.map((p, i) => {
              const Icon = principleIcons[i];
              return (
                <Reveal as="li" key={p.title} delay={i * 0.08} className="group relative bg-ink-950 p-6 sm:p-7">
                  <div className="absolute inset-0 bg-[radial-gradient(400px_circle_at_0%_0%,rgba(76,141,255,0.08),transparent_60%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                  <div className="relative flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-line-strong bg-white/[0.03] text-cyan">
                      <Icon size={18} aria-hidden />
                    </span>
                    <span className="font-mono text-xs text-subtle">0{i + 1}</span>
                  </div>
                  <h4 className="relative mt-6 text-lg font-medium tracking-tight text-fg">{p.title}</h4>
                  <p className="relative mt-2.5 text-sm leading-relaxed text-muted">{p.body}</p>
                </Reveal>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
