"use client";

import { AnimatePresence, motion } from "motion/react";
import { FlaskConical } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { cn } from "@/lib/utils";

const Skeleton = () => (
  <div className="space-y-3">
    <div className="h-12 animate-pulse rounded-2xl bg-white/[0.03]" />
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="h-24 animate-pulse rounded-2xl bg-white/[0.03]" />
      ))}
    </div>
    <div className="h-72 animate-pulse rounded-2xl bg-white/[0.03]" />
  </div>
);
const ChurnDashboard = dynamic(() => import("./ChurnDashboard"), { ssr: false, loading: Skeleton });
const LoanDashboard = dynamic(() => import("./LoanDashboard"), { ssr: false, loading: Skeleton });

const tabs = [
  {
    id: "churn",
    label: "Customer churn",
    mirrors: "customer-churn-analysis",
    mirrorsLabel: "Customer Churn Analysis & Prediction",
  },
  {
    id: "loan",
    label: "Bank loan portfolio",
    mirrors: "bank-loan-performance",
    mirrorsLabel: "Bank Loan Performance Analysis",
  },
] as const;

export function Analytics() {
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("churn");
  const current = tabs.find((t) => t.id === tab)!;

  return (
    <section id="analytics" aria-labelledby="analytics-title" className="relative py-28 sm:py-36">
      <div aria-hidden className="absolute inset-x-0 top-0 hairline" />
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-24 h-[480px] w-[800px] -translate-x-1/2 rounded-full bg-blue/[0.07] blur-[140px]" />
      <div className="container-x relative">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeading
            id="analytics-title"
            index="06"
            eyebrow="Analytics"
            title="From raw data to *decisions.*"
            description="Two working dashboards built the way I build BI: clear KPIs, month-to-date versus previous month, segment drill-downs and one filter row that drives everything. Filter them, hover them, read the tables."
          />
          <Reveal delay={0.15}>
            <div className="max-w-sm rounded-2xl border border-[#E2793A]/30 bg-[#E2793A]/[0.07] p-4">
              <p className="flex items-center gap-2 text-xs font-medium text-fg">
                <FlaskConical size={14} className="text-[#E2793A]" aria-hidden /> Sample data
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-muted">
                These numbers are synthetic, generated in your browser. They mirror the KPI structure of my projects; they aren&apos;t real customer, client or project results.
              </p>
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.1}>
          <div className="mt-12 rounded-[28px] border border-line bg-ink-900/60 p-3 backdrop-blur-xl sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 px-1 pb-4 pt-1">
              <div role="tablist" aria-label="Dashboards" className="flex gap-1 rounded-full border border-line bg-ink-950/60 p-1">
                {tabs.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={t.id === tab}
                    aria-controls={`dash-${t.id}`}
                    onClick={() => setTab(t.id)}
                    className={cn(
                      "relative isolate rounded-full px-4 py-2 text-sm transition-colors",
                      t.id === tab ? "text-ink-950" : "text-muted hover:text-fg",
                    )}
                  >
                    {t.id === tab ? (
                      <motion.span
                        layoutId="dash-tab"
                        className="absolute inset-0 -z-10 rounded-full bg-fg"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      />
                    ) : null}
                    {t.label}
                  </button>
                ))}
              </div>
              <p className="text-xs text-subtle">
                Mirrors{" "}
                <Link href={`/projects/${current.mirrors}`} scroll={false} className="text-muted underline decoration-line-strong underline-offset-4 hover:text-fg">
                  {current.mirrorsLabel}
                </Link>
              </p>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={tab}
                id={`dash-${tab}`}
                role="tabpanel"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.3 }}
              >
                {tab === "churn" ? <ChurnDashboard /> : <LoanDashboard />}
              </motion.div>
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
