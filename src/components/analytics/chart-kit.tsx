"use client";

import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import type { TooltipContentProps } from "recharts";
import type { NameType, ValueType } from "recharts/types/component/DefaultTooltipContent";
import { cn } from "@/lib/utils";

/* Validated with the dataviz palette checker on the dark chart surface #0E1320 (all checks pass). */
export const SERIES = ["#4C8DFF", "#E2793A", "#13A88A", "#9B7BFF"] as const;
export const STATUS = { good: "#0aac23", neutral: "#4C8DFF", critical: "#dc3c3d" } as const;

export const INK = { primary: "#E8ECF4", secondary: "#8B93A7", grid: "#1A2131", axis: "#2A3349", surface: "#0E1320" };

export const axisProps = {
  stroke: INK.axis,
  tick: { fill: INK.secondary, fontSize: 11 },
  tickLine: false,
  axisLine: { stroke: INK.axis },
} as const;

export const compact = (v: number) =>
  Math.abs(v) >= 1e6 ? `${(v / 1e6).toFixed(v >= 1e7 ? 0 : 1)}M` : Math.abs(v) >= 1e3 ? `${(v / 1e3).toFixed(v >= 1e4 ? 0 : 1)}K` : `${Math.round(v)}`;

export const pct = (v: number, d = 1) => `${(v * 100).toFixed(d)}%`;

export function ChartCard({
  title,
  subtitle,
  children,
  className,
  legend,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
  legend?: { label: string; color: string }[];
}) {
  return (
    <figure className={cn("flex flex-col rounded-2xl border border-line bg-[#0E1320] p-4 sm:p-5", className)}>
      <figcaption className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div>
          <p className="text-sm font-medium text-fg">{title}</p>
          {subtitle ? <p className="mt-0.5 text-xs text-muted">{subtitle}</p> : null}
        </div>
        {legend ? (
          <ul className="flex flex-wrap gap-3 text-xs text-muted">
            {legend.map((l) => (
              <li key={l.label} className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-sm" style={{ background: l.color }} />
                {l.label}
              </li>
            ))}
          </ul>
        ) : null}
      </figcaption>
      <div className="mt-4 flex-1">{children}</div>
    </figure>
  );
}

export function makeTooltip(format: (v: number, key?: string) => string) {
  return function ChartTooltip({ active, payload, label }: TooltipContentProps<ValueType, NameType>) {
    if (!active || !payload?.length) return null;
    return (
      <div className="rounded-xl border border-line-strong bg-ink-950/95 px-3 py-2.5 shadow-xl backdrop-blur-md">
        {label !== undefined && label !== null ? <p className="mb-1.5 text-xs font-medium text-fg">{String(label)}</p> : null}
        <ul className="space-y-1">
          {payload.map((p) => (
            <li key={String(p.dataKey)} className="flex items-center justify-between gap-6 text-xs">
              <span className="inline-flex items-center gap-1.5 text-muted">
                <span className="h-2 w-2 rounded-sm" style={{ background: p.color ?? SERIES[0] }} />
                {p.name}
              </span>
              <span className="font-mono text-fg tabular-nums">{format(Number(p.value), String(p.dataKey))}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  };
}

export function KpiTile({
  label,
  value,
  delta,
  upIsGood,
  note,
}: {
  label: string;
  value: string;
  delta?: number; // fractional change vs previous period
  upIsGood?: boolean;
  note?: string;
}) {
  const dir = delta === undefined || Math.abs(delta) < 0.0005 ? 0 : delta > 0 ? 1 : -1;
  const good = upIsGood === undefined ? null : dir === 0 ? null : (dir > 0) === upIsGood;
  const Icon = dir > 0 ? ArrowUpRight : dir < 0 ? ArrowDownRight : Minus;
  return (
    <div className="rounded-2xl border border-line bg-[#0E1320] p-4">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-fg sm:text-[26px]">{value}</p>
      {delta !== undefined ? (
        <p
          className={cn(
            "mt-1.5 inline-flex items-center gap-1 text-xs",
            good === null ? "text-muted" : good ? "text-[#53c556]" : "text-[#eb6263]",
          )}
        >
          <Icon size={13} aria-hidden />
          <span className="tabular-nums">
            {dir > 0 ? "+" : ""}
            {(delta * 100).toFixed(1)}%
          </span>
          <span className="text-subtle">{note ?? "vs PMTD"}</span>
        </p>
      ) : note ? (
        <p className="mt-1.5 text-xs text-subtle">{note}</p>
      ) : null}
    </div>
  );
}

export function FilterPills<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-subtle">{label}</span>
      <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1 rounded-full border border-line bg-ink-950/60 p-1">
        {options.map((o) => (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={o === value}
            onClick={() => onChange(o)}
            className={cn(
              "rounded-full px-3 py-1 text-xs transition-colors",
              o === value ? "bg-white/10 text-fg" : "text-muted hover:text-fg",
            )}
          >
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}

export function DataTable({ caption, columns, rows }: { caption: string; columns: string[]; rows: (string | number)[][] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-line">
      <table className="w-full text-left text-xs">
        <caption className="px-3 pt-3 text-left text-xs font-medium text-fg">{caption}</caption>
        <thead>
          <tr className="text-muted">
            {columns.map((c) => (
              <th key={c} scope="col" className="px-3 py-2 font-normal">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {rows.map((r, i) => (
            <tr key={i} className="border-t border-line text-fg/85">
              {r.map((cell, j) => (
                <td key={j} className="px-3 py-1.5">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
