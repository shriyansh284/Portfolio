"use client";

import { ArrowUpRight, Check, Copy, Download, Mail } from "lucide-react";
import { useState } from "react";
import { isPlaceholder, profile } from "@/content/profile";
import { GithubIcon, LinkedinIcon } from "@/components/ui/BrandIcons";
import { Reveal, SplitReveal } from "@/components/ui/Reveal";
import { ContactForm } from "./ContactForm";

export function Contact() {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  const links = [
    { href: profile.links.linkedin, label: "LinkedIn", sub: "Connect professionally", Icon: LinkedinIcon },
    { href: profile.links.github, label: "GitHub", sub: "Code & experiments", Icon: GithubIcon },
  ];

  return (
    <section id="contact" aria-labelledby="contact-title" className="relative overflow-hidden py-28 sm:py-40">
      <div aria-hidden className="absolute inset-x-0 top-0 hairline" />
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-[-10%] h-[700px] w-[1000px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse,rgba(76,141,255,0.18),rgba(155,123,255,0.08)_45%,transparent_70%)] blur-2xl" />
        <div className="absolute inset-0 bg-grid opacity-25 [mask-image:radial-gradient(ellipse_60%_50%_at_50%_20%,#000,transparent_75%)]" />
      </div>

      <div className="container-x relative">
        <div className="mx-auto max-w-4xl text-center">
          <Reveal>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
              <span className="text-cyan">09</span> <span className="mx-2 inline-block h-px w-8 bg-line-strong align-middle" /> Contact
            </p>
          </Reveal>
          <h2 id="contact-title" className="mt-6 text-[clamp(2.5rem,7vw,5.75rem)] font-medium leading-[1] tracking-[-0.045em] text-fg text-balance">
            <SplitReveal text="Have an Interesting *Problem* to Solve?" stagger={0.05} />
          </h2>
          <Reveal delay={0.2}>
            <p className="mx-auto mt-6 max-w-xl text-lg text-muted sm:text-xl">
              Let&apos;s build something intelligent, meaningful, and impactful.
            </p>
          </Reveal>
        </div>

        <div className="mt-16 grid gap-5 lg:grid-cols-12">
          <Reveal className="lg:col-span-5" delay={0.05}>
            <div className="flex h-full flex-col gap-3">
              <div className="rounded-3xl border border-line bg-ink-900/60 p-6 backdrop-blur-xl">
                <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-subtle">
                  <Mail size={12} aria-hidden /> Email
                </p>
                <a href={`mailto:${profile.email}`} className="mt-3 block break-all text-lg font-medium tracking-tight text-fg transition-colors hover:text-cyan sm:text-xl">
                  {profile.email}
                </a>
                <div className="mt-4 flex gap-2">
                  <a
                    href={`mailto:${profile.email}`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-fg px-4 text-xs font-medium text-ink-950"
                  >
                    Write to me <ArrowUpRight size={13} aria-hidden />
                  </a>
                  <button
                    type="button"
                    onClick={copy}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line-strong px-4 text-xs text-fg hover:bg-white/5"
                    aria-live="polite"
                  >
                    {copied ? <Check size={13} className="text-[#53c556]" aria-hidden /> : <Copy size={13} aria-hidden />}
                    {copied ? "Copied" : "Copy address"}
                  </button>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {links.map(({ href, label, sub, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={isPlaceholder(href) ? `${label}: link coming soon` : undefined}
                    className="group flex items-center justify-between rounded-2xl border border-line bg-ink-900/60 p-5 transition-colors hover:border-line-strong hover:bg-white/[0.04]"
                  >
                    <span className="flex items-center gap-3">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-line-strong text-fg">
                        <Icon size={17} />
                      </span>
                      <span>
                        <span className="block text-sm font-medium text-fg">{label}</span>
                        <span className="block text-xs text-subtle">{sub}</span>
                      </span>
                    </span>
                    <ArrowUpRight size={16} className="text-subtle transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-fg" aria-hidden />
                  </a>
                ))}
              </div>

              <div className="rounded-2xl border border-line bg-ink-900/60 p-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-subtle">Résumé</p>
                <div className="mt-3 flex flex-col gap-2 sm:flex-row lg:flex-col xl:flex-row">
                  {[profile.resumes.primary, profile.resumes.secondary].map((r) => (
                    <a
                      key={r.href}
                      href={r.href}
                      download
                      className="inline-flex flex-1 items-center justify-between gap-3 rounded-xl border border-line px-4 py-3 text-sm text-fg transition-colors hover:border-line-strong hover:bg-white/[0.04]"
                    >
                      {r.label}
                      <Download size={15} className="text-subtle" aria-hidden />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal className="lg:col-span-7" delay={0.12}>
            <div className="h-full rounded-3xl border border-line bg-ink-900/60 p-6 backdrop-blur-xl sm:p-8">
              <p className="text-lg font-medium tracking-tight text-fg">Send a message</p>
              <p className="mt-1 text-sm text-muted">Roles, collaborations, or a dataset that needs a second pair of eyes.</p>
              <div className="mt-6">
                <ContactForm />
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
