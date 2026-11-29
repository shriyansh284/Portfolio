"use client";

import { MapPin } from "lucide-react";
import { education } from "@/content/education";
import { profile } from "@/content/profile";
import { Monogram } from "@/components/ui/BrandIcons";
import { TiltCard } from "@/components/ui/TiltCard";
import { useClock } from "@/lib/hooks";

const stack = ["Python", "SQL", "LangGraph", "RAG", "XGBoost", "Power BI", "FastAPI", "Docker"];

export function ProfileCard() {
  const time = useClock(profile.timezone);

  const rows: { k: string; v: React.ReactNode }[] = [
    {
      k: "Currently",
      v: (
        <>
          {profile.role} · <span className="text-fg">{profile.company}</span>
          <span className="block text-subtle">since {profile.since}</span>
        </>
      ),
    },
    { k: "Focus", v: "LLM systems, agentic RAG, voice AI, predictive ML and BI" },
    {
      k: "Education",
      v: (
        <>
          B.Tech CSE · AKTU, Lucknow
          <span className="block text-subtle">
            {education.period} · {education.grade}
          </span>
        </>
      ),
    },
    {
      k: "Base",
      v: (
        <span className="inline-flex items-center gap-1.5">
          <MapPin size={13} className="text-cyan" aria-hidden /> {profile.location}
          {time ? <span className="text-subtle">· {time} IST</span> : null}
        </span>
      ),
    },
  ];

  return (
    <TiltCard max={4} className="rounded-[28px]">
      <div className="border-glow rounded-[28px]">
        <div className="relative overflow-hidden rounded-[28px] bg-[linear-gradient(160deg,#121a2c_0%,#0c111d_55%,#0a0e18_100%)] p-6 sm:p-8">
          <div aria-hidden className="absolute -right-24 -top-24 h-64 w-64 rounded-full bg-violet/20 blur-3xl" />
          <div aria-hidden className="absolute inset-0 bg-dots opacity-30 [mask-image:linear-gradient(180deg,#000,transparent_60%)]" />

          <div className="relative flex items-center gap-4">
            <Monogram size={56} />
            <div>
              <p className="text-lg font-medium tracking-tight text-fg">{profile.name}</p>
              <p className="text-sm text-muted">AI/ML Engineer · Data Analyst</p>
            </div>
          </div>

          <div className="relative my-6 hairline" />

          <dl className="relative space-y-4">
            {rows.map((r) => (
              <div key={r.k} className="grid grid-cols-[92px_1fr] gap-3 text-sm">
                <dt className="pt-0.5 font-mono text-[10px] uppercase tracking-[0.18em] text-subtle">{r.k}</dt>
                <dd className="leading-relaxed text-muted">{r.v}</dd>
              </div>
            ))}
          </dl>

          <div className="relative mt-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-subtle">Daily stack</p>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {stack.map((s) => (
                <li
                  key={s}
                  className="rounded-full border border-line bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-fg/80"
                >
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </TiltCard>
  );
}
