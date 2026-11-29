"use client";

import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useReducedMotionPref } from "@/lib/hooks";
import { cn } from "@/lib/utils";

/*
 * Scripted walkthrough of the agentic RAG pattern behind the Cold Chain AI Copilot.
 * Shipments, SOP text, readings and scores are SAMPLE data. No model is called.
 */

type NodeId = "user" | "planner" | "sql" | "rag" | "env" | "reason" | "audit";

interface Step {
  node: NodeId;
  title: string;
  detail: string;
  code?: string;
  chunks?: { id: string; text: string; score: number }[];
}

interface Scenario {
  id: string;
  question: string;
  steps: Step[];
  answer: string;
}

const scenarios: Scenario[] = [
  {
    id: "breach",
    question: "Shipment CC-2041 ran warm overnight. Is that a compliance breach?",
    steps: [
      { node: "user", title: "Question received", detail: "Plain-language question from the operations team." },
      {
        node: "planner",
        title: "Plan",
        detail: "Break it into steps: (1) pull telemetry for CC-2041, (2) find the governing SOP rule, (3) check outside conditions on the route.",
      },
      {
        node: "sql",
        title: "Query telemetry · read-only role",
        detail: "Runs under a least-privilege role that can only SELECT from telemetry.",
        code: "SET ROLE agent_readonly;\nSELECT ts, temp_c FROM telemetry\nWHERE shipment_id = 'CC-2041' AND temp_c > 8;\n-- 3 rows · above 8 °C for 42 min",
      },
      {
        node: "rag",
        title: "Retrieve SOP passages",
        detail: "Embeds the question and searches the SOP index for the closest passages.",
        chunks: [
          { id: "SOP-CC-014 §3.2", text: "Excursions above 8 °C lasting longer than 30 minutes require a deviation report.", score: 0.91 },
          { id: "SOP-CC-009 §1.4", text: "Reefer units must log temperature at least every 5 minutes in transit.", score: 0.84 },
          { id: "SOP-CC-021 §2.1", text: "Record ambient conditions when assessing contributing factors.", score: 0.77 },
        ],
      },
      { node: "env", title: "Environmental context", detail: "Route weather lookup returns a heat advisory during the excursion window." },
      {
        node: "reason",
        title: "Reason over evidence",
        detail: "42 min above 8 °C exceeds the 30-minute tolerance in SOP-CC-014 §3.2, so it's reportable. The heat advisory is a contributing factor, not an exemption.",
      },
      {
        node: "audit",
        title: "Write immutable audit record",
        detail: "The decision, its evidence and the SOP citations go into an append-only log.",
        code: "INSERT INTO audit_log (shipment, decision, evidence, sop_refs)\nVALUES ('CC-2041', 'REPORTABLE', '3 readings…', 'SOP-CC-014 §3.2');",
      },
    ],
    answer:
      "Yes. CC-2041 stayed above 8 °C for 42 minutes, beyond the 30-minute tolerance in SOP-CC-014 §3.2. File a deviation report and note the route heat advisory as a contributing factor.",
  },
  {
    id: "sop",
    question: "What does our SOP say about pre-cooling reefer units?",
    steps: [
      { node: "user", title: "Question received", detail: "A policy question. No live data needed." },
      { node: "planner", title: "Plan", detail: "Documents only: route straight to retrieval and skip the telemetry and weather tools." },
      {
        node: "rag",
        title: "Retrieve SOP passages",
        detail: "Top passages from the SOP index.",
        chunks: [
          { id: "SOP-CC-006 §2.3", text: "Pre-cool reefer units to the product set-point before loading begins.", score: 0.93 },
          { id: "SOP-CC-006 §2.5", text: "Verify and record the set-point on the loading checklist.", score: 0.86 },
        ],
      },
      { node: "reason", title: "Compose a grounded answer", detail: "Summarize only what the retrieved passages say, and cite them." },
      { node: "audit", title: "Log the interaction", detail: "Question, retrieved passages and answer are appended to the audit log." },
    ],
    answer:
      "Pre-cool the reefer to the product set-point before loading (SOP-CC-006 §2.3), then verify and record the set-point on the loading checklist (§2.5).",
  },
  {
    id: "risk",
    question: "Which active shipments look at risk in the next 6 hours?",
    steps: [
      { node: "user", title: "Question received", detail: "Forward-looking question across the active fleet." },
      { node: "planner", title: "Plan", detail: "Combine live telemetry trends with forecast conditions along each route." },
      {
        node: "sql",
        title: "Query telemetry · read-only role",
        detail: "Finds shipments whose temperature is trending toward the upper limit.",
        code: "SELECT shipment_id, AVG(temp_c) AS avg_1h\nFROM telemetry WHERE ts > now() - interval '1 hour'\nGROUP BY shipment_id HAVING AVG(temp_c) > 7;\n-- CC-2077, CC-2090",
      },
      { node: "env", title: "Route forecast", detail: "CC-2077's route crosses a forecast heat band; CC-2090's does not." },
      { node: "reason", title: "Rank risk", detail: "CC-2077 combines a rising trend with forecast heat, so it's high. CC-2090 has a rising trend only, so it's moderate." },
      { node: "audit", title: "Log the assessment", detail: "Rankings and their evidence are appended to the audit log." },
    ],
    answer:
      "CC-2077 is high risk: a rising temperature trend plus forecast heat on its route. CC-2090 is moderate: the trend is rising but conditions are normal. I'd check CC-2077's reefer first.",
  },
];

const nodes: Record<NodeId, { label: string; x: number; y: number }> = {
  user: { label: "User", x: 40, y: 120 },
  planner: { label: "Planner", x: 138, y: 120 },
  sql: { label: "SQL tool", x: 250, y: 44 },
  rag: { label: "RAG · SOPs", x: 250, y: 120 },
  env: { label: "Env data", x: 250, y: 196 },
  reason: { label: "Reasoner", x: 362, y: 120 },
  audit: { label: "Audit log", x: 460, y: 120 },
};
const edges: [NodeId, NodeId][] = [
  ["user", "planner"],
  ["planner", "sql"],
  ["planner", "rag"],
  ["planner", "env"],
  ["sql", "reason"],
  ["rag", "reason"],
  ["env", "reason"],
  ["reason", "audit"],
];

export function RagTrace() {
  const reduced = useReducedMotionPref();
  const [sid, setSid] = useState(scenarios[0].id);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const logRef = useRef<HTMLOListElement>(null);
  const scenario = scenarios.find((s) => s.id === sid)!;
  const total = scenario.steps.length;
  const done = step >= total;
  const visited = new Set(scenario.steps.slice(0, Math.min(step + 1, total)).map((s) => s.node));
  const current = scenario.steps[Math.min(step, total - 1)];

  useEffect(() => {
    if (!playing) return;
    if (done) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- stop autoplay at the end
      setPlaying(false);
      return;
    }
    const t = window.setTimeout(() => setStep((s) => s + 1), reduced ? 900 : 1250);
    return () => window.clearTimeout(t);
  }, [playing, step, done, reduced]);

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: reduced ? "auto" : "smooth" });
  }, [step, reduced]);

  const choose = (id: string) => {
    setSid(id);
    setStep(0);
    setPlaying(true);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-8">
      <div className="flex flex-col gap-5">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-subtle">Pick a question</p>
          <div className="mt-2 grid gap-2">
            {scenarios.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => choose(s.id)}
                aria-pressed={s.id === sid}
                className={cn(
                  "rounded-xl border px-4 py-3 text-left text-sm transition-colors",
                  s.id === sid ? "border-cyan/40 bg-cyan/[0.06] text-fg" : "border-line text-muted hover:border-line-strong hover:text-fg",
                )}
              >
                “{s.question}”
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-ink-950/70 p-3">
          <svg viewBox="0 0 500 240" className="h-auto w-full" role="img" aria-label={`Agent graph. Current step: ${done ? "answer ready" : current.title}.`}>
            {edges.map(([a, b]) => {
              const on = visited.has(a) && visited.has(b);
              return (
                <line
                  key={`${a}-${b}`}
                  x1={nodes[a].x}
                  y1={nodes[a].y}
                  x2={nodes[b].x}
                  y2={nodes[b].y}
                  stroke={on ? "#3DD9EB" : "rgba(232,236,244,0.12)"}
                  strokeWidth={on ? 1.6 : 1}
                  className={on ? "flow-dash" : undefined}
                  style={{ transition: "stroke .4s" }}
                />
              );
            })}
            <rect x="210" y="14" width="80" height="214" rx="14" fill="none" stroke="rgba(232,236,244,0.1)" strokeDasharray="3 5" />
            <text x="250" y="236" textAnchor="middle" fontSize="9" fill="#5D667C" style={{ fontFamily: "var(--font-geist-mono)" }}>
              TOOLS
            </text>
            {(Object.keys(nodes) as NodeId[]).map((id) => {
              const n = nodes[id];
              const isCurrent = !done && current.node === id;
              const on = visited.has(id);
              return (
                <g key={id}>
                  {isCurrent ? (
                    <circle cx={n.x} cy={n.y} r="22" fill="#3DD9EB" opacity="0.15" className="animate-pulse-soft" style={{ transformBox: "fill-box", transformOrigin: "center" }} />
                  ) : null}
                  <circle cx={n.x} cy={n.y} r="14" fill="#0b0f19" stroke={on ? "#3DD9EB" : "rgba(232,236,244,0.25)"} strokeWidth={isCurrent ? 2 : 1.3} style={{ transition: "stroke .4s" }} />
                  <circle cx={n.x} cy={n.y} r="4" fill={on ? "#3DD9EB" : "rgba(232,236,244,0.25)"} style={{ transition: "fill .4s" }} />
                  <text
                    x={n.x}
                    y={n.y + (id === "sql" ? -22 : 32)}
                    textAnchor="middle"
                    fontSize="10"
                    fill={on ? "#E8ECF4" : "#5D667C"}
                    style={{ fontFamily: "var(--font-geist-mono)", transition: "fill .4s" }}
                  >
                    {n.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => (done ? choose(sid) : setPlaying((p) => !p))}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-fg px-4 text-sm font-medium text-ink-950"
          >
            {done ? <RotateCcw size={15} aria-hidden /> : playing ? <Pause size={15} aria-hidden /> : <Play size={15} aria-hidden />}
            {done ? "Replay" : playing ? "Pause" : "Run trace"}
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStep((s) => Math.max(0, s - 1));
            }}
            disabled={step === 0}
            aria-label="Previous step"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line-strong text-fg disabled:opacity-30"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStep((s) => Math.min(total, s + 1));
            }}
            disabled={done}
            aria-label="Next step"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line-strong text-fg disabled:opacity-30"
          >
            <ChevronRight size={16} />
          </button>
          <span className="ml-auto font-mono text-[11px] text-subtle tabular-nums">
            step {Math.min(step + 1, total)}/{total}
          </span>
        </div>
      </div>

      {/* Trace log */}
      <div className="flex min-h-[420px] flex-col rounded-2xl border border-line bg-ink-950/70">
        <div className="flex items-center gap-2 border-b border-line px-4 py-3 font-mono text-[10.5px] uppercase tracking-[0.14em] text-subtle">
          <span className="h-2 w-2 rounded-full bg-cyan/70" /> trace · {scenario.id}
        </div>
        <ol ref={logRef} className="no-scrollbar max-h-[460px] flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite" data-lenis-prevent>
          <AnimatePresence initial={false}>
            {scenario.steps.slice(0, Math.min(step + 1, total)).map((s, i) => (
              <motion.li
                key={`${scenario.id}-${i}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="rounded-xl border border-line bg-white/[0.02] p-3.5"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-fg">{s.title}</p>
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-cyan">{nodes[s.node].label}</span>
                </div>
                <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{s.detail}</p>
                {s.code ? (
                  <pre className="mt-2.5 overflow-x-auto rounded-lg border border-line bg-ink-950 p-3 font-mono text-[11.5px] leading-relaxed text-fg/80">
                    {s.code}
                  </pre>
                ) : null}
                {s.chunks ? (
                  <ul className="mt-2.5 space-y-1.5">
                    {s.chunks.map((c) => (
                      <li key={c.id} className="rounded-lg border border-line bg-ink-950 p-2.5">
                        <div className="flex items-center justify-between font-mono text-[10.5px]">
                          <span className="text-fg/80">{c.id}</span>
                          <span className="text-cyan">sim {c.score.toFixed(2)}</span>
                        </div>
                        <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/5">
                          <div className="h-full rounded-full bg-gradient-to-r from-blue to-cyan" style={{ width: `${c.score * 100}%` }} />
                        </div>
                        <p className="mt-1.5 text-[12px] leading-snug text-muted">{c.text}</p>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </motion.li>
            ))}
            {done ? (
              <motion.li
                key={`${scenario.id}-answer`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-xl border border-cyan/30 bg-cyan/[0.06] p-4"
              >
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-cyan">Answer · grounded & logged</p>
                <p className="mt-2 text-sm leading-relaxed text-fg">{scenario.answer}</p>
              </motion.li>
            ) : null}
          </AnimatePresence>
        </ol>
      </div>
    </div>
  );
}
