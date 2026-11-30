"use client";

import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useReducedMotionPref } from "@/lib/hooks";
import { ChartCard, DataTable, FilterPills, KpiTile, SERIES, STATUS, axisPropsFor, compact, makeTooltip, pct, useChartInk } from "./chart-kit";
import { EMPLOYMENT, MONTHS, PURPOSES, REGIONS, STATUSES, loans, type Loan } from "./sample-data";

const REGION_OPTS = ["All", ...REGIONS] as const;
const money = (v: number) => `$${compact(v)}`;
const moneyTip = makeTooltip((v) => `$${Math.round(v).toLocaleString("en-US")}`);
const countTip = makeTooltip((v) => v.toLocaleString("en-US"));
const statusColor: Record<(typeof STATUSES)[number], string> = {
  "Fully paid": STATUS.good,
  Current: STATUS.neutral,
  "Charged off": STATUS.critical,
};

function summarize(rows: Loan[]) {
  const n = rows.length || 1;
  return {
    apps: rows.length,
    funded: rows.reduce((a, l) => a + l.funded, 0),
    received: rows.reduce((a, l) => a + l.received, 0),
    rate: rows.reduce((a, l) => a + l.rate, 0) / n,
    dti: rows.reduce((a, l) => a + l.dti, 0) / n,
  };
}
const change = (cur: number, prev: number) => (prev ? (cur - prev) / prev : 0);

export default function LoanDashboard() {
  const ink = useChartInk();
  const axisProps = axisPropsFor(ink);
  const reduced = useReducedMotionPref();
  const [region, setRegion] = useState<(typeof REGION_OPTS)[number]>("All");
  const [month, setMonth] = useState(11);

  const d = useMemo(() => {
    const set = loans.filter((l) => region === "All" || l.region === region);
    const mtd = summarize(set.filter((l) => l.month === month));
    const pmtd = month > 0 ? summarize(set.filter((l) => l.month === month - 1)) : null;
    const trend = MONTHS.map((m, i) => {
      const s = summarize(set.filter((l) => l.month === i));
      return { month: m, funded: s.funded, received: s.received };
    });
    const ytd = set.filter((l) => l.month <= month);
    const byPurpose = PURPOSES.map((p) => ({ purpose: p, funded: ytd.filter((l) => l.purpose === p).reduce((a, l) => a + l.funded, 0) })).sort(
      (a, b) => b.funded - a.funded,
    );
    const byEmp = EMPLOYMENT.map((e) => ({ emp: e, apps: ytd.filter((l) => l.emp === e).length }));
    const status = STATUSES.map((s) => ({ status: s, n: ytd.filter((l) => l.status === s).length }));
    const statusTotal = status.reduce((a, s) => a + s.n, 0) || 1;
    return { mtd, pmtd, trend, byPurpose, byEmp, status, statusTotal };
  }, [region, month]);

  const delta = (k: keyof ReturnType<typeof summarize>) => (d.pmtd ? change(d.mtd[k], d.pmtd[k]) : undefined);
  const deltaNote = d.pmtd ? `vs ${MONTHS[month - 1]} (PMTD)` : undefined;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl border border-line bg-ink-950/40 px-4 py-3">
        <FilterPills label="Region" options={REGION_OPTS} value={region} onChange={setRegion} />
        <label className="flex items-center gap-2">
          <span className="font-mono text-xs text-subtle">MTD month</span>
          <select
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
            className="rounded-full border border-line bg-ink-950/60 px-3 py-1.5 text-xs text-fg outline-none focus-visible:border-blue"
          >
            {MONTHS.map((m, i) => (
              <option key={m} value={i} className="bg-ink-900">
                {m} 2025
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        <KpiTile label="Loan applications (MTD)" value={d.mtd.apps.toLocaleString("en-US")} delta={delta("apps")} upIsGood note={deltaNote} />
        <KpiTile label="Funded amount (MTD)" value={money(d.mtd.funded)} delta={delta("funded")} upIsGood note={deltaNote} />
        <KpiTile label="Amount received (MTD)" value={money(d.mtd.received)} delta={delta("received")} upIsGood note={deltaNote} />
        <KpiTile label="Average interest rate" value={`${d.mtd.rate.toFixed(2)}%`} delta={delta("rate")} note={deltaNote} />
        <KpiTile label="Average debt-to-income" value={`${d.mtd.dti.toFixed(2)}%`} delta={delta("dti")} upIsGood={false} note={deltaNote} />
      </div>

      <div className="grid gap-3 lg:grid-cols-5">
        <ChartCard
          title="Funded vs received, by month"
          subtitle="Same currency scale, one axis"
          className="lg:col-span-3"
          legend={[
            { label: "Funded", color: SERIES[0] },
            { label: "Received", color: SERIES[1] },
          ]}
        >
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={d.trend} margin={{ top: 8, right: 16, bottom: 0, left: -6 }}>
                <CartesianGrid vertical={false} stroke={ink.grid} />
                <XAxis dataKey="month" {...axisProps} />
                <YAxis {...axisProps} axisLine={false} tickFormatter={money} width={52} />
                <Tooltip content={moneyTip} cursor={{ stroke: ink.secondary, strokeWidth: 1 }} />
                {(["funded", "received"] as const).map((k, i) => (
                  <Line
                    key={k}
                    type="monotone"
                    dataKey={k}
                    name={k === "funded" ? "Funded" : "Received"}
                    stroke={SERIES[i]}
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 5, stroke: ink.surface, strokeWidth: 2, fill: SERIES[i] }}
                    isAnimationActive={!reduced}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="Loan status mix" subtitle={`Year to date through ${MONTHS[month]}`} className="lg:col-span-2">
          <div className="flex h-full flex-col justify-center gap-5">
            <div
              className="flex h-7 w-full gap-[2px]"
              role="img"
              aria-label={d.status.map((s) => `${s.status} ${pct(s.n / d.statusTotal, 0)}`).join(", ")}
            >
              {d.status.map((s) => {
                const share = s.n / d.statusTotal;
                return (
                  <div
                    key={s.status}
                    className="flex h-full items-center rounded-[4px] px-2 text-xs font-medium text-white"
                    style={{ width: `${share * 100}%`, background: statusColor[s.status] }}
                    title={`${s.status}: ${s.n.toLocaleString("en-US")} (${pct(share, 1)})`}
                  >
                    {share > 0.12 ? pct(share, 0) : null}
                  </div>
                );
              })}
            </div>
            <ul className="space-y-2 text-xs">
              {d.status.map((s) => (
                <li key={s.status} className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-muted">
                    <span className="h-2 w-2 rounded-sm" style={{ background: statusColor[s.status] }} />
                    {s.status}
                  </span>
                  <span className="font-mono text-fg tabular-nums">{s.n.toLocaleString("en-US")} loans</span>
                </li>
              ))}
            </ul>
            <p className="text-xs leading-relaxed text-subtle">
              “Good” loans are fully paid or current; charged-off loans are the risk pool.
            </p>
          </div>
        </ChartCard>

        <ChartCard title="Funded amount by purpose" subtitle={`Year to date through ${MONTHS[month]}`} className="lg:col-span-3">
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={d.byPurpose} layout="vertical" margin={{ top: 0, right: 48, bottom: 0, left: 8 }}>
                <CartesianGrid horizontal={false} stroke={ink.grid} />
                <XAxis type="number" {...axisProps} tickFormatter={money} />
                <YAxis type="category" dataKey="purpose" {...axisProps} axisLine={false} width={124} />
                <Tooltip content={moneyTip} cursor={{ fill: ink.cursor }} />
                <Bar dataKey="funded" name="Funded" fill={SERIES[0]} maxBarSize={18} radius={[0, 4, 4, 0]} isAnimationActive={!reduced}>
                  <LabelList dataKey="funded" position="right" formatter={(v: unknown) => money(Number(v))} fill={ink.secondary} fontSize={11} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="Applications by employment length" subtitle={`Year to date through ${MONTHS[month]}`} className="lg:col-span-2">
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={d.byEmp} margin={{ top: 22, right: 8, bottom: 0, left: -12 }}>
                <CartesianGrid vertical={false} stroke={ink.grid} />
                <XAxis dataKey="emp" {...axisProps} interval={0} fontSize={10} />
                <YAxis {...axisProps} axisLine={false} tickFormatter={compact} width={44} />
                <Tooltip content={countTip} cursor={{ fill: ink.cursor }} />
                <Bar dataKey="apps" name="Applications" fill={SERIES[0]} maxBarSize={24} radius={[4, 4, 0, 0]} isAnimationActive={!reduced}>
                  <LabelList dataKey="apps" position="top" formatter={(v: unknown) => compact(Number(v))} fill={ink.secondary} fontSize={11} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      <details className="group rounded-2xl border border-line bg-ink-950/40 px-4 py-3">
        <summary className="cursor-pointer list-none text-xs text-muted transition-colors hover:text-fg">
          <span className="group-open:hidden">View the numbers as tables</span>
          <span className="hidden group-open:inline">Hide tables</span>
        </summary>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <DataTable
            caption="Funded vs received by month"
            columns={["Month", "Funded", "Received"]}
            rows={d.trend.map((t) => [t.month, money(t.funded), money(t.received)])}
          />
          <DataTable caption="Funded amount by purpose (YTD)" columns={["Purpose", "Funded"]} rows={d.byPurpose.map((p) => [p.purpose, money(p.funded)])} />
        </div>
      </details>
    </div>
  );
}
