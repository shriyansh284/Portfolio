"use client";

import { AnimatePresence, motion } from "motion/react";
import { FileText, Image as ImageIcon, Table2 } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

type Modality = "image" | "text" | "tabular";
type Part = Modality | "fusion" | "xgb" | "out";

const info: Record<Part, { title: string; body: string }> = {
  image: {
    title: "Property images → CNN",
    body: "A convolutional neural network turns listing photos into visual signal, such as condition and finish, that a spreadsheet column can't hold.",
  },
  text: {
    title: "Listing descriptions → NLP",
    body: "Natural language processing turns free-text descriptions into signal the model can use, for example the amenities a listing mentions.",
  },
  tabular: {
    title: "Tabular features",
    body: "Structured attributes of the property and listing go in as engineered features.",
  },
  fusion: {
    title: "Multimodal fusion",
    body: "Signal from each modality is combined into a single representation, so the predictor sees the whole listing at once.",
  },
  xgb: {
    title: "XGBoost",
    body: "A gradient-boosted tree ensemble models the combined signal and handles mixed, non-linear relationships well.",
  },
  out: {
    title: "Rent prediction",
    body: "The output is a rent estimate. On the real project, this approach reached 85% model performance across 50K+ records.",
  },
};

const rows: { id: Modality; y: number; label: string; enc: string; Icon: typeof ImageIcon }[] = [
  { id: "image", y: 62, label: "Images", enc: "CNN", Icon: ImageIcon },
  { id: "text", y: 150, label: "Descriptions", enc: "NLP", Icon: FileText },
  { id: "tabular", y: 238, label: "Tabular", enc: "Features", Icon: Table2 },
];

export function MultimodalFusion() {
  const [on, setOn] = useState<Record<Modality, boolean>>({ image: true, text: true, tabular: true });
  const [focus, setFocus] = useState<Part>("fusion");
  const activeCount = Object.values(on).filter(Boolean).length;
  const off = rows.filter((r) => !on[r.id]).map((r) => r.label.toLowerCase());

  const toggle = (m: Modality) => {
    setOn((s) => {
      const next = { ...s, [m]: !s[m] };
      return Object.values(next).some(Boolean) ? next : s; // keep at least one modality on
    });
    setFocus(m);
  };

  const accent = "#4C8DFF";

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-8">
      <div className="flex flex-col gap-4">
        <div className="rounded-2xl border border-line bg-ink-950/70 p-3 sm:p-4">
          <svg viewBox="0 0 640 300" className="h-auto w-full" role="img" aria-label={`Multimodal architecture with ${activeCount} of 3 modalities active.`}>
            {rows.map((r) => {
              const enabled = on[r.id];
              const stroke = enabled ? accent : "rgba(var(--fg-rgb), 0.1)";
              return (
                <g key={r.id} opacity={enabled ? 1 : 0.35} style={{ transition: "opacity .4s" }}>
                  {/* input */}
                  <g onMouseEnter={() => setFocus(r.id)} onClick={() => toggle(r.id)} style={{ cursor: "pointer" }} data-cursor>
                    <rect x="16" y={r.y - 26} width="120" height="52" rx="12" style={{ fill: "var(--color-ink-900)", stroke: enabled ? "rgba(var(--fg-rgb), 0.3)" : "rgba(var(--fg-rgb), 0.12)" }} />
                    <text x="76" y={r.y + 4} textAnchor="middle" fontSize="12" style={{ fill: "var(--color-fg)" }}>
                      {r.label}
                    </text>
                  </g>
                  <path d={`M136 ${r.y} H196`} strokeWidth="1.5" className={enabled ? "flow-dash" : undefined} style={{ stroke: stroke }} />
                  {/* encoder */}
                  <g onMouseEnter={() => setFocus(r.id)} style={{ cursor: "default" }}>
                    {r.id === "image" ? (
                      [0, 1, 2].map((k) => (
                        <rect key={k} x={200 + k * 8} y={r.y - 22 + k * 4} width="56" height="36" rx="6" strokeOpacity={0.5 + k * 0.25} style={{ fill: "var(--color-ink-900)", stroke: stroke }} />
                      ))
                    ) : r.id === "text" ? (
                      <>
                        <rect x="200" y={r.y - 22} width="72" height="44" rx="8" style={{ fill: "var(--color-ink-900)", stroke: stroke }} />
                        {[0, 1, 2].map((k) => (
                          <rect key={k} x={208 + k * 20} y={r.y - 6} width="16" height="12" rx="3" opacity="0.5" style={{ fill: stroke }} />
                        ))}
                      </>
                    ) : (
                      <>
                        <rect x="200" y={r.y - 22} width="72" height="44" rx="8" style={{ fill: "var(--color-ink-900)", stroke: stroke }} />
                        {[0, 1, 2, 3, 4].map((k) => (
                          <rect key={k} x={210 + k * 11} y={r.y + 12 - [16, 26, 10, 22, 18][k]} width="6" height={[16, 26, 10, 22, 18][k]} rx="2" opacity="0.6" style={{ fill: stroke }} />
                        ))}
                      </>
                    )}
                    <text x="236" y={r.y + 38} textAnchor="middle" fontSize="9.5" style={{ fill: "var(--color-muted)", fontFamily: "var(--font-code)" }}>
                      {r.enc}
                    </text>
                  </g>
                  <path d={`M276 ${r.y} C 340 ${r.y}, 340 150, 396 150`} fill="none" strokeWidth="1.5" className={enabled ? "flow-dash" : undefined} style={{ stroke: stroke }} />
                </g>
              );
            })}

            {/* fusion */}
            <g onMouseEnter={() => setFocus("fusion")} style={{ cursor: "default" }}>
              <circle cx="420" cy="150" r="26" stroke={accent} strokeWidth="1.8" style={{ fill: "var(--color-ink-900)" }} />
              {rows.map((r, k) => (
                <circle key={r.id} cx={410 + k * 10} cy="150" r="3.5" style={{ fill: on[r.id] ? accent : "rgba(var(--fg-rgb), 0.15)", transition: "fill .4s" }} />
              ))}
              <text x="420" y="196" textAnchor="middle" fontSize="9.5" style={{ fill: "var(--color-muted)", fontFamily: "var(--font-code)" }}>
                FUSION
              </text>
            </g>
            <path d="M446 150 H486" stroke={accent} strokeWidth="1.5" className="flow-dash" />
            {/* xgboost tree */}
            <g onMouseEnter={() => setFocus("xgb")} style={{ cursor: "default" }}>
              <rect x="486" y="118" width="64" height="64" rx="12" style={{ fill: "var(--color-ink-900)", stroke: "rgba(var(--fg-rgb), 0.3)" }} />
              <circle cx="518" cy="134" r="4" style={{ fill: "var(--color-fg)" }} />
              <path d="M518 134 L504 152 M518 134 L532 152 M504 152 L498 168 M504 152 L510 168 M532 152 L538 168" strokeOpacity="0.6" style={{ stroke: "var(--color-fg)" }} />
              {[504, 532].map((x) => (
                <circle key={x} cx={x} cy="152" r="3" fill={accent} />
              ))}
              <text x="518" y="200" textAnchor="middle" fontSize="9.5" style={{ fill: "var(--color-muted)", fontFamily: "var(--font-code)" }}>
                XGBOOST
              </text>
            </g>
            <path d="M550 150 H578" stroke={accent} strokeWidth="1.5" className="flow-dash" />
            <g onMouseEnter={() => setFocus("out")} style={{ cursor: "default" }}>
              <rect x="578" y="128" width="54" height="44" rx="10" fill={accent} fillOpacity="0.15" stroke={accent} />
              <text x="605" y="155" textAnchor="middle" fontSize="11" style={{ fill: "var(--color-fg)" }}>
                Rent
              </text>
            </g>
          </svg>
        </div>

        <div>
          <p className="font-mono text-xs text-subtle">Toggle a modality</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {rows.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                aria-pressed={on[id]}
                onClick={() => toggle(id)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition-colors",
                  on[id] ? "border-blue/50 bg-blue/10 text-fg" : "border-line text-subtle line-through hover:text-muted",
                )}
              >
                <Icon size={15} aria-hidden /> {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="min-h-[180px] rounded-2xl border border-line bg-ink-950/70 p-5" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.div key={focus} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
              <p className="font-mono text-xs text-blue">Component</p>
              <h4 className="mt-2 text-lg font-medium tracking-tight text-fg">{info[focus].title}</h4>
              <p className="mt-2 text-sm leading-relaxed text-muted">{info[focus].body}</p>
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="rounded-2xl border border-line bg-tint/[0.02] p-5 text-sm leading-relaxed text-muted">
          {off.length ? (
            <>
              With <span className="text-fg">{off.join(" and ")}</span> switched off, the model loses that part of the listing. Combining modalities exists to recover the signal a single-modality model misses.
            </>
          ) : (
            <>All three modalities feed the predictor: what the property looks like, how it&apos;s described, and its structured attributes.</>
          )}
        </div>
        <p className="font-mono text-xs leading-relaxed text-subtle">
          Illustrative and simplified. No model runs here, and toggling modalities doesn&apos;t produce scores.
        </p>
      </div>
    </div>
  );
}
