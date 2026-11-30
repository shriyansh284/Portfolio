"use client";

import { MapPin } from "lucide-react";
import { education } from "@/content/education";
import { profile } from "@/content/profile";
import { Avatar } from "@/components/ui/Avatar";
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
          <MapPin size={13} className="text-blue" aria-hidden /> {profile.location}
          {time ? <span className="text-subtle">· {time} IST</span> : null}
        </span>
      ),
    },
  ];

  return (
    <TiltCard max={4} className="rounded-[28px]">
      <div className="rounded-[28px] border border-line-strong">
        <div className="relative overflow-hidden rounded-[28px] bg-[linear-gradient(160deg,var(--card-from)_0%,var(--card-mid)_55%,var(--card-to)_100%)] p-6 sm:p-8">

          <div className="relative flex items-center gap-4">
            <Avatar size={60} />
            <div>
              <p className="text-lg font-medium tracking-tight text-fg">{profile.name}</p>
              <p className="text-sm text-muted">AI/ML Engineer · Data Analyst</p>
            </div>
          </div>

          <div className="relative my-6 hairline" />

          <dl className="relative space-y-4">
            {rows.map((r) => (
              <div key={r.k} className="grid grid-cols-[92px_1fr] gap-3 text-sm">
                <dt className="pt-0.5 font-mono text-xs text-subtle">{r.k}</dt>
                <dd className="leading-relaxed text-muted">{r.v}</dd>
              </div>
            ))}
          </dl>

          <div className="relative mt-6">
            <p className="font-mono text-xs text-subtle">Daily stack</p>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {stack.map((s) => (
                <li
                  key={s}
                  className="rounded-full border border-line bg-tint/[0.03] px-2.5 py-1 font-mono text-xs text-fg/80"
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
