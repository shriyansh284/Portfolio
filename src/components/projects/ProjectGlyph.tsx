import type { Accent, Glyph } from "@/content/projects";
import { accentHex, round2 } from "@/lib/utils";

const MUTED = "rgba(var(--fg-rgb), 0.16)";
const FAINT = "rgba(var(--fg-rgb), 0.08)";
const LABEL = "rgba(var(--fg-rgb), 0.45)";

function Label({ x, y, children, anchor = "middle" }: { x: number; y: number; children: string; anchor?: "start" | "middle" | "end" }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize="9" letterSpacing="1.2" style={{ fill: LABEL, fontFamily: "var(--font-code)" }}>
      {children}
    </text>
  );
}

function AgentGraph({ c }: { c: string }) {
  const n = {
    q: [46, 110],
    plan: [138, 110],
    sql: [240, 46],
    rag: [240, 110],
    env: [240, 174],
    out: [344, 110],
  } as const;
  const edges: [keyof typeof n, keyof typeof n, boolean][] = [
    ["q", "plan", true],
    ["plan", "sql", false],
    ["plan", "rag", true],
    ["plan", "env", false],
    ["sql", "out", false],
    ["rag", "out", true],
    ["env", "out", false],
  ];
  return (
    <>
      {edges.map(([a, b, hot]) => (
        <line key={`${a}${b}`} x1={n[a][0]} y1={n[a][1]} x2={n[b][0]} y2={n[b][1]} strokeWidth={hot ? 1.6 : 1} className={hot ? "flow-dash" : undefined} style={{ stroke: hot ? c : MUTED }} />
      ))}
      {(Object.keys(n) as (keyof typeof n)[]).map((k) => (
        <g key={k}>
          <circle cx={n[k][0]} cy={n[k][1]} r={k === "plan" || k === "out" ? 13 : 10} strokeWidth="1.4" style={{ fill: "var(--color-ink-900)", stroke: ["q", "plan", "rag", "out"].includes(k) ? c : MUTED }} />
          <circle cx={n[k][0]} cy={n[k][1]} r="3" style={{ fill: ["q", "plan", "rag", "out"].includes(k) ? c : MUTED }} />
          <Label x={n[k][0]} y={n[k][1] + 28}>{k === "out" ? "answer" : k}</Label>
        </g>
      ))}
      <rect x="196" y="18" width="88" height="186" rx="14" fill="none" strokeDasharray="3 5" style={{ stroke: FAINT }} />
      <Label x={240} y={14}>tools</Label>
    </>
  );
}

function Forecast({ c }: { c: string }) {
  const hist = [150, 138, 146, 124, 132, 112, 120, 98, 108, 92, 102, 84];
  const fc = [84, 80, 72, 76, 64, 60];
  const xs = (i: number) => 30 + i * 20;
  const histPts = hist.map((y, i) => `${xs(i)},${y}`).join(" ");
  const fcPts = fc.map((y, i) => `${xs(i + 11)},${y}`).join(" ");
  const band =
    fc.map((y, i) => `${xs(i + 11)},${y - 8 - i * 4}`).join(" ") +
    " " +
    [...fc].reverse().map((y, i) => `${xs(16 - i)},${y + 8 + (5 - i) * 4}`).join(" ");
  return (
    <>
      {[60, 100, 140, 180].map((y) => (
        <line key={y} x1="24" x2="376" y1={y} y2={y} style={{ stroke: FAINT }} />
      ))}
      <polygon points={band} fill={c} opacity="0.12" />
      <polyline points={histPts} fill="none" strokeWidth="1.6" strokeLinejoin="round" style={{ stroke: "rgba(var(--fg-rgb), 0.55)" }} />
      <polyline points={fcPts} fill="none" stroke={c} strokeWidth="2" strokeDasharray="5 5" className="flow-dash" />
      <line x1={xs(11)} x2={xs(11)} y1="30" y2="196" stroke={c} strokeOpacity="0.4" strokeDasharray="2 4" />
      <circle cx={xs(11)} cy={84} r="4" fill={c} />
      <Label x={xs(11)} y={24}>today</Label>
      <Label x={xs(16)} y={210} anchor="end">+30 days</Label>
    </>
  );
}

function Pitch({ c }: { c: string }) {
  const lines = [
    [130, 0.9, false],
    [150, 0.55, true],
    [130, 0.75, false],
    [150, 0.85, false],
    [130, 0.4, true],
  ] as const;
  return (
    <>
      <rect x="86" y="24" width="228" height="172" rx="14" style={{ fill: "var(--color-ink-900)", stroke: MUTED }} />
      <circle cx="110" cy="50" r="9" fill={c} opacity="0.25" stroke={c} />
      <rect x="126" y="44" width="74" height="5" rx="2.5" style={{ fill: "rgba(var(--fg-rgb), 0.4)" }} />
      <rect x="126" y="54" width="48" height="4" rx="2" style={{ fill: MUTED }} />
      <line x1="86" x2="314" y1="72" y2="72" style={{ stroke: FAINT }} />
      {lines.map(([, w, hot], i) => (
        <rect key={i} x="104" y={88 + i * 18} width={190 * w} height="6" rx="3" opacity={hot ? 0.85 : 1} style={{ fill: hot ? c : MUTED }} />
      ))}
      <rect x={104 + 190 * 0.4 + 4} y={160} width="2" height="10" fill={c} style={{ animation: "blink 1s steps(1) infinite" }} />
      <path d="M330 40 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4 z" fill={c} opacity="0.9" style={{ animation: "float-y 3s ease-in-out infinite" }} />
      <Label x={200} y={214}>personalized draft</Label>
    </>
  );
}

function Multimodal({ c }: { c: string }) {
  return (
    <>
      {/* image */}
      <rect x="30" y="22" width="56" height="44" rx="6" style={{ fill: "var(--color-ink-900)", stroke: MUTED }} />
      <path d="M36 60 l14 -16 l10 10 l8 -6 l12 12 z" fill={c} opacity="0.5" />
      <circle cx="74" cy="34" r="4" fill={c} opacity="0.8" />
      {/* text */}
      <rect x="30" y="88" width="56" height="44" rx="6" style={{ fill: "var(--color-ink-900)", stroke: MUTED }} />
      {[98, 108, 118].map((y, i) => (
        <rect key={y} x="38" y={y} width={[40, 32, 22][i]} height="4" rx="2" style={{ fill: MUTED }} />
      ))}
      {/* table */}
      <rect x="30" y="154" width="56" height="44" rx="6" style={{ fill: "var(--color-ink-900)", stroke: MUTED }} />
      {[168, 182].map((y) => (
        <line key={y} x1="30" x2="86" y1={y} y2={y} style={{ stroke: MUTED }} />
      ))}
      {[49, 67].map((x) => (
        <line key={x} x1={x} x2={x} y1="154" y2="198" style={{ stroke: MUTED }} />
      ))}
      {/* encoders */}
      {[44, 110, 176].map((y, i) => (
        <g key={y}>
          <path d={`M90 ${y} C 130 ${y}, 140 ${y}, 156 ${y}`} fill="none" style={{ stroke: MUTED }} />
          <rect x="156" y={y - 12} width="40" height="24" rx="6" stroke={c} strokeOpacity="0.7" style={{ fill: "var(--color-ink-900)" }} />
          <Label x={176} y={y + 3}>{["cnn", "nlp", "tab"][i]}</Label>
          <path d={`M196 ${y} C 236 ${y}, 236 110, 262 110`} stroke={c} strokeOpacity="0.6" fill="none" className="flow-dash" />
        </g>
      ))}
      <circle cx="276" cy="110" r="16" stroke={c} strokeWidth="1.6" style={{ fill: "var(--color-ink-900)" }} />
      <circle cx="276" cy="110" r="5" fill={c} />
      <line x1="292" x2="334" y1="110" y2="110" stroke={c} className="flow-dash" />
      <rect x="334" y="94" width="40" height="32" rx="8" fill={c} opacity="0.18" stroke={c} />
      <Label x={354} y={113}>rent</Label>
      <Label x={276} y={146}>fusion</Label>
    </>
  );
}

function Voice({ c }: { c: string }) {
  const bars = Array.from({ length: 34 }, (_, i) => i);
  return (
    <>
      <line x1="30" x2="370" y1="110" y2="110" style={{ stroke: FAINT }} />
      {bars.map((i) => {
        const h = round2(18 + Math.abs(Math.sin(i * 0.55)) * 60 + (i % 3) * 6);
        return (
          <rect
            key={i}
            x={round2(44 + i * 9.6)}
            y={round2(110 - h / 2)}
            width="4"
            height={h}
            rx="2"
            style={{ fill: i > 12 && i < 22 ? c : "rgba(var(--fg-rgb), 0.28)", transformBox: "fill-box", transformOrigin: "center", animation: `wave-bar ${1 + (i % 5) * 0.18}s ease-in-out ${i * 0.04}s infinite` }}
          />
        );
      })}
      <g>
        <path d="M40 34 h40" stroke={c} strokeWidth="1.4" markerEnd="" />
        <path d="M74 28 l8 6 l-8 6" stroke={c} fill="none" strokeWidth="1.4" />
        <Label x={40} y={52} anchor="start">inbound</Label>
        <path d="M360 186 h-40" stroke={c} strokeWidth="1.4" />
        <path d="M326 180 l-8 6 l8 6" stroke={c} fill="none" strokeWidth="1.4" />
        <Label x={360} y={176} anchor="end">outbound</Label>
      </g>
    </>
  );
}

function Languages({ c }: { c: string }) {
  const pills = [
    { x: 58, label: "हिन्दी" },
    { x: 158, label: "English" },
    { x: 258, label: "Hinglish" },
  ];
  return (
    <>
      {pills.map((p, i) => (
        <g key={p.label} style={{ animation: `float-y 3.4s ease-in-out ${i * 0.4}s infinite` }}>
          <rect x={p.x} y="40" width="88" height="34" rx="17" style={{ fill: "var(--color-ink-900)", stroke: i === 2 ? c : MUTED }} />
          <text x={p.x + 44} y="62" textAnchor="middle" fontSize="13" style={{ fill: i === 2 ? c : "rgba(var(--fg-rgb), 0.75)" }}>
            {p.label}
          </text>
        </g>
      ))}
      {pills.map((p) => (
        <path key={`l${p.x}`} d={`M${p.x + 44} 78 C ${p.x + 44} 110, 200 104, 200 126`} fill="none" style={{ stroke: MUTED }} />
      ))}
      <rect x="120" y="126" width="160" height="30" rx="8" stroke={c} strokeOpacity="0.7" style={{ fill: "var(--color-ink-900)" }} />
      <Label x={200} y={145}>speech → text → fields</Label>
      <line x1="200" x2="200" y1="156" y2="176" stroke={c} className="flow-dash" />
      <rect x="150" y="176" width="100" height="26" rx="8" fill={c} opacity="0.15" stroke={c} />
      <Label x={200} y={193}>explainable</Label>
    </>
  );
}

function Verify({ c }: { c: string }) {
  return (
    <>
      <rect x="40" y="50" width="120" height="120" rx="14" style={{ fill: "var(--color-ink-900)", stroke: MUTED }} />
      <circle cx="100" cy="88" r="18" fill={c} opacity="0.2" stroke={c} />
      <rect x="66" y="118" width="68" height="5" rx="2.5" style={{ fill: "rgba(var(--fg-rgb), 0.4)" }} />
      <rect x="76" y="130" width="48" height="4" rx="2" style={{ fill: MUTED }} />
      <rect x="70" y="142" width="60" height="4" rx="2" style={{ fill: MUTED }} />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx="160" cy="110" r={30 + i * 26} fill="none" stroke={c} strokeOpacity={0.35 - i * 0.1} strokeDasharray="2 5" />
      ))}
      {[40, 110, 180].map((y, i) => (
        <g key={y}>
          <line x1="190" y1="110" x2="300" y2={y} className={i === 1 ? "flow-dash" : undefined} style={{ stroke: MUTED }} />
          <rect x="300" y={y - 16} width="52" height="32" rx="7" style={{ fill: "var(--color-ink-900)", stroke: i === 1 ? c : MUTED }} />
          <rect x="310" y={y - 6} width="10" height="12" opacity="0.7" style={{ fill: i === 1 ? c : MUTED }} />
          <rect x="324" y={y - 10} width="10" height="16" opacity="0.5" style={{ fill: i === 1 ? c : MUTED }} />
        </g>
      ))}
      <circle cx="352" cy="94" r="10" fill={c} />
      <path d="M347 94 l3.5 3.5 l6 -7" strokeWidth="2" fill="none" style={{ stroke: "var(--color-ink-900)" }} />
      <Label x={326} y={212}>employers</Label>
    </>
  );
}

function Pipeline({ c }: { c: string }) {
  const stages = ["ingest", "validate", "reconcile", "report"];
  return (
    <>
      <line x1="60" x2="340" y1="110" y2="110" style={{ stroke: MUTED }} />
      {[0, 1, 2].map((i) => (
        <circle
          key={i}
          cx="60"
          cy="110"
          r="4"
          fill={c}
          style={{ animation: `packet-x 3.6s linear ${i * 1.2}s infinite`, ["--dist" as string]: "280px" }}
        />
      ))}
      {stages.map((s, i) => {
        const x = 60 + i * 93.3;
        return (
          <g key={s}>
            <rect x={x - 30} y="82" width="60" height="56" rx="12" strokeWidth="1.3" style={{ fill: "var(--color-ink-900)", stroke: i === 1 || i === 2 ? c : MUTED }} />
            {i === 1 || i === 2 ? (
              <path d={`M${x - 7} 110 l5 5 l9 -10`} stroke={c} strokeWidth="2" fill="none" />
            ) : (
              <circle cx={x} cy="110" r="4" style={{ fill: MUTED }} />
            )}
            <Label x={x} y={160}>{s}</Label>
          </g>
        );
      })}
      <rect x="122" y="54" width="156" height="104" rx="18" fill="none" stroke={c} strokeOpacity="0.35" strokeDasharray="3 5" />
      <Label x={200} y={48}>quality controls</Label>
    </>
  );
}

function Churn({ c }: { c: string }) {
  const R = 46;
  const circ = 2 * Math.PI * R;
  const churn = 0.27;
  return (
    <>
      <circle cx="100" cy="110" r={R} fill="none" strokeWidth="14" style={{ stroke: MUTED }} />
      <circle
        cx="100"
        cy="110"
        r={R}
        fill="none"
        stroke={c}
        strokeWidth="14"
        strokeDasharray={`${circ * churn} ${circ}`}
        transform="rotate(-90 100 110)"
        strokeLinecap="round"
      />
      <Label x={100} y={114}>churn</Label>
      {[62, 88, 50, 104, 70].map((h, i) => (
        <g key={i}>
          <rect x={196 + i * 34} y={170 - h} width="20" height={h} rx="4" style={{ fill: i === 3 ? c : MUTED }} />
        </g>
      ))}
      <line x1="186" x2="374" y1="170" y2="170" style={{ stroke: FAINT }} />
      <rect x={292} y={42} width="70" height="20" rx="10" fill={c} opacity="0.18" stroke={c} />
      <Label x={327} y={55}>high risk</Label>
    </>
  );
}

function Loan({ c }: { c: string }) {
  const mtd = [70, 84, 76, 96, 90, 112];
  const pmtd = [64, 72, 80, 82, 86, 94];
  return (
    <>
      <rect x="30" y="26" width="96" height="48" rx="10" style={{ fill: "var(--color-ink-900)", stroke: MUTED }} />
      <Label x={42} y={44} anchor="start">funded</Label>
      <rect x="42" y="52" width="46" height="8" rx="4" style={{ fill: "rgba(var(--fg-rgb), 0.5)" }} />
      <path d="M100 62 l6 -8 l6 8" fill="none" stroke={c} strokeWidth="1.6" />
      {mtd.map((h, i) => {
        const x = 160 + i * 36;
        return (
          <g key={i}>
            <rect x={x} y={190 - pmtd[i]} width="12" height={pmtd[i]} rx="3" style={{ fill: MUTED }} />
            <rect x={x + 14} y={190 - h} width="12" height={h} rx="3" fill={c} opacity={i === 5 ? 1 : 0.65} />
          </g>
        );
      })}
      <line x1="150" x2="380" y1="190" y2="190" style={{ stroke: FAINT }} />
      <g>
        <rect x="30" y="160" width="10" height="10" rx="2" fill={c} />
        <Label x={46} y={168} anchor="start">mtd</Label>
        <rect x="80" y="160" width="10" height="10" rx="2" style={{ fill: MUTED }} />
        <Label x={96} y={168} anchor="start">pmtd</Label>
      </g>
    </>
  );
}

const map: Record<Glyph, (p: { c: string }) => React.ReactElement> = {
  "agent-graph": AgentGraph,
  forecast: Forecast,
  pitch: Pitch,
  multimodal: Multimodal,
  voice: Voice,
  languages: Languages,
  verify: Verify,
  pipeline: Pipeline,
  churn: Churn,
  loan: Loan,
};

export function ProjectGlyph({ glyph, accent, className }: { glyph: Glyph; accent: Accent; className?: string }) {
  const G = map[glyph];
  return (
    <svg viewBox="0 0 400 220" className={className} aria-hidden preserveAspectRatio="xMidYMid meet">
      <G c={accentHex[accent]} />
    </svg>
  );
}
