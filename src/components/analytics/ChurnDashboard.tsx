"use client";

import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useReducedMotionPref } from "@/lib/hooks";
import { ChartCard, DataTable, FilterPills, KpiTile, SERIES, axisPropsFor, makeTooltip, pct, useChartInk } from "./chart-kit";
import { AGE_GROUPS, MONTHS, SUBSCRIPTIONS, customers } from "./sample-data";

const GENDER_OPTS = ["All", "Female", "Male"] as const;
const SUB_OPTS = ["All", ...SUBSCRIPTIONS] as const;
const rateTip = makeTooltip((v) => pct(v));

export default function ChurnDashboard() {
  const ink = useChartInk();
  const axisProps = axisPropsFor(ink);
  const reduced = useReducedMotionPref();
  const [gender, setGender] = useState<(typeof GENDER_OPTS)[number]>("All");
  const [sub, setSub] = useState<(typeof SUB_OPTS)[number]>("All");

  const data = useMemo(() => {
    const byGender = customers.filter((c) => gender === "All" || c.gender === gender);
    const set = byGender.filter((c) => sub === "All" || c.sub === sub);
    const churned = set.filter((c) => c.churnMonth !== null);
    const avgTenure = set.reduce((a, c) => a + c.tenure, 0) / Math.max(1, set.length);

    // monthly churn rate = churned in month / active at start of month
    const monthly: { month: string; rate: number }[] = [];
    for (let i = 0, active = set.length; i < MONTHS.length; i++) {
      const lost = set.filter((c) => c.churnMonth === i).length;
      monthly.push({ month: MONTHS[i], rate: active ? lost / active : 0 });
      active -= lost;
    }

    const rateOf = (rows: typeof set) => (rows.length ? rows.filter((c) => c.churnMonth !== null).length / rows.length : 0);
    const byAge = AGE_GROUPS.map((a) => ({ group: a, rate: rateOf(set.filter((c) => c.age === a)) }));
    // the subscription chart ignores the subscription filter and highlights the selection instead
    const bySub = SUBSCRIPTIONS.map((s) => ({ group: s, rate: rateOf(byGender.filter((c) => c.sub === s)) }));

    // highest-risk segments (age × subscription), mirroring a "churner profile" page
    const segments = AGE_GROUPS.flatMap((a) =>
      SUBSCRIPTIONS.map((s) => {
        const rows = set.filter((c) => c.age === a && c.sub === s);
        return { segment: `${a} · ${s}`, n: rows.length, rate: rateOf(rows) };
      }),
    )
      .filter((s) => s.n >= 40)
      .sort((x, y) => y.rate - x.rate)
      .slice(0, 5);

    return { total: set.length, churned: churned.length, rate: rateOf(set), avgTenure, monthly, byAge, bySub, segments };
  }, [gender, sub]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl border border-line bg-ink-950/40 px-4 py-3">
        <FilterPills label="Gender" options={GENDER_OPTS} value={gender} onChange={setGender} />
        <FilterPills label="Subscription" options={SUB_OPTS} value={sub} onChange={setSub} />
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiTile label="Customers" value={data.total.toLocaleString("en-IN")} note="in current filter" />
        <KpiTile label="Churned this year" value={data.churned.toLocaleString("en-IN")} note="Jan–Dec" />
        <KpiTile label="Churn rate" value={pct(data.rate)} note="churned ÷ customers" />
        <KpiTile label="Average tenure" value={`${data.avgTenure.toFixed(1)} mo`} note="months as a customer" />
      </div>

      <div className="grid gap-3 lg:grid-cols-5">
        <ChartCard title="Monthly churn rate" subtitle="Churned in month ÷ active at start of month" className="lg:col-span-3">
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.monthly} margin={{ top: 8, right: 12, bottom: 0, left: -12 }}>
                <defs>
                  <linearGradient id="churn-area" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={SERIES[0]} stopOpacity={0.18} />
                    <stop offset="100%" stopColor={SERIES[0]} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke={ink.grid} />
                <XAxis dataKey="month" {...axisProps} />
                <YAxis {...axisProps} axisLine={false} tickFormatter={(v) => pct(v, 0)} width={48} />
                <Tooltip content={rateTip} cursor={{ stroke: ink.secondary, strokeWidth: 1 }} />
                <Area
                  type="monotone"
                  dataKey="rate"
                  name="Churn rate"
                  stroke={SERIES[0]}
                  strokeWidth={2}
                  fill="url(#churn-area)"
                  activeDot={{ r: 5, stroke: ink.surface, strokeWidth: 2, fill: SERIES[0] }}
                  dot={false}
                  isAnimationActive={!reduced}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="Churn rate by subscription" subtitle={sub === "All" ? "Monthly plans churn most" : `Highlighting ${sub}`} className="lg:col-span-2">
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.bySub} margin={{ top: 22, right: 8, bottom: 0, left: -12 }}>
                <CartesianGrid vertical={false} stroke={ink.grid} />
                <XAxis dataKey="group" {...axisProps} />
                <YAxis {...axisProps} axisLine={false} tickFormatter={(v) => pct(v, 0)} width={48} />
                <Tooltip content={rateTip} cursor={{ fill: ink.cursor }} />
                <Bar dataKey="rate" name="Churn rate" maxBarSize={24} radius={[4, 4, 0, 0]} isAnimationActive={!reduced}>
                  {data.bySub.map((d) => (
                    <Cell key={d.group} fill={SERIES[0]} fillOpacity={sub === "All" || sub === d.group ? 1 : 0.28} />
                  ))}
                  <LabelList dataKey="rate" position="top" formatter={(v: unknown) => pct(Number(v), 0)} fill={ink.secondary} fontSize={11} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="Churn rate by age group" subtitle="Younger and older customers churn more" className="lg:col-span-3">
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.byAge} margin={{ top: 22, right: 8, bottom: 0, left: -12 }}>
                <CartesianGrid vertical={false} stroke={ink.grid} />
                <XAxis dataKey="group" {...axisProps} />
                <YAxis {...axisProps} axisLine={false} tickFormatter={(v) => pct(v, 0)} width={48} />
                <Tooltip content={rateTip} cursor={{ fill: ink.cursor }} />
                <Bar dataKey="rate" name="Churn rate" fill={SERIES[0]} maxBarSize={24} radius={[4, 4, 0, 0]} isAnimationActive={!reduced}>
                  <LabelList dataKey="rate" position="top" formatter={(v: unknown) => pct(Number(v), 0)} fill={ink.secondary} fontSize={11} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="Highest-risk segments" subtitle="Age × subscription, at least 40 customers" className="lg:col-span-2">
          <ol className="space-y-2.5">
            {data.segments.map((s, i) => (
              <li key={s.segment} className="flex items-center gap-3">
                <span className="w-4 font-mono text-xs text-subtle">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="truncate text-fg/90">{s.segment}</span>
                    <span className="font-mono text-fg tabular-nums">{pct(s.rate, 0)}</span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-tint/[0.05]">
                    <div className="h-full rounded-full" style={{ width: `${Math.min(100, s.rate * 100 * 1.6)}%`, background: SERIES[0] }} />
                  </div>
                  <p className="mt-1 text-xs text-subtle">{s.n} customers</p>
                </div>
              </li>
            ))}
          </ol>
        </ChartCard>
      </div>

      <details className="group rounded-2xl border border-line bg-ink-950/40 px-4 py-3">
        <summary className="cursor-pointer list-none text-xs text-muted transition-colors hover:text-fg">
          <span className="group-open:hidden">View the numbers as tables</span>
          <span className="hidden group-open:inline">Hide tables</span>
        </summary>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <DataTable caption="Monthly churn rate" columns={["Month", "Churn rate"]} rows={data.monthly.map((m) => [m.month, pct(m.rate)])} />
          <DataTable
            caption="Churn rate by segment"
            columns={["Group", "Churn rate"]}
            rows={[...data.byAge.map((a) => [a.group, pct(a.rate)]), ...data.bySub.map((s) => [s.group, pct(s.rate)])]}
          />
        </div>
      </details>
    </div>
  );
}
