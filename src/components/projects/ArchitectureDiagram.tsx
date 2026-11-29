"use client";

import { motion } from "motion/react";
import { useReducedMotionPref as useReducedMotion } from "@/lib/hooks";
import { Fragment } from "react";
import type { Accent, ArchStage } from "@/content/projects";
import { accentHex } from "@/lib/utils";

function Connector({ color }: { color: string }) {
  return (
    <>
      {/* horizontal (desktop) */}
      <div aria-hidden className="hidden w-8 shrink-0 items-center lg:flex">
        <svg viewBox="0 0 32 12" className="w-full overflow-visible">
          <line x1="0" y1="6" x2="26" y2="6" stroke={color} strokeWidth="1.5" className="flow-dash" />
          <path d="M24 2 L30 6 L24 10" fill="none" stroke={color} strokeWidth="1.5" />
        </svg>
      </div>
      {/* vertical (mobile) */}
      <div aria-hidden className="flex h-7 justify-center lg:hidden">
        <svg viewBox="0 0 12 28" className="h-full overflow-visible">
          <line x1="6" y1="0" x2="6" y2="22" stroke={color} strokeWidth="1.5" className="flow-dash" />
          <path d="M2 20 L6 26 L10 20" fill="none" stroke={color} strokeWidth="1.5" />
        </svg>
      </div>
    </>
  );
}

export function ArchitectureDiagram({ stages, accent, caption }: { stages: ArchStage[]; accent: Accent; caption?: string }) {
  const color = accentHex[accent];
  const reduced = useReducedMotion();
  return (
    <figure>
      <div className="relative overflow-hidden rounded-3xl border border-line bg-ink-950/70 p-4 sm:p-6">
        <div aria-hidden className="absolute inset-0 bg-grid opacity-30 mask-radial" />
        <ol className="relative flex flex-col lg:flex-row lg:items-stretch" aria-label="Architecture stages">
          {stages.map((s, i) => (
            <Fragment key={s.label}>
              <motion.li
                initial={{ opacity: 0, y: reduced ? 0 : 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.6, delay: i * 0.09, ease: [0.16, 1, 0.3, 1] }}
                className="relative min-w-0 flex-1 rounded-2xl border border-line bg-ink-900/90 p-3.5"
              >
                <div className="font-mono text-[10px] uppercase tracking-[0.16em]" style={{ color }}>
                  {String(i + 1).padStart(2, "0")} · {s.label}
                </div>
                <ul className="mt-3 space-y-1.5">
                  {s.nodes.map((n) => (
                    <li
                      key={n}
                      className="rounded-lg border border-line bg-white/[0.03] px-2.5 py-1.5 text-[12.5px] leading-snug text-fg/85"
                    >
                      {n}
                    </li>
                  ))}
                </ul>
              </motion.li>
              {i < stages.length - 1 ? <Connector color={color} /> : null}
            </Fragment>
          ))}
        </ol>
      </div>
      {caption ? (
        <figcaption className="mt-3 font-mono text-[10.5px] uppercase tracking-[0.14em] text-subtle">{caption}</figcaption>
      ) : null}
    </figure>
  );
}
