/**
 * SAMPLE DATA, generated deterministically for demonstration.
 * It mirrors the *structure* of the KPIs in my churn and bank-loan Power BI projects.
 * It is NOT real customer, client or project data.
 */
import { gaussian, mulberry32 } from "@/lib/utils";

export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function pick<T>(rand: () => number, items: readonly T[], weights: readonly number[]): T {
  const r = rand() * weights.reduce((a, b) => a + b, 0);
  let acc = 0;
  for (let i = 0; i < items.length; i++) {
    acc += weights[i];
    if (r <= acc) return items[i];
  }
  return items[items.length - 1];
}

/* ───────────────────────── Customer churn ───────────────────────── */

export const GENDERS = ["Female", "Male"] as const;
export const AGE_GROUPS = ["18–25", "26–35", "36–45", "46–60", "60+"] as const;
export const SUBSCRIPTIONS = ["Monthly", "Quarterly", "Annual"] as const;

export interface Customer {
  gender: (typeof GENDERS)[number];
  age: (typeof AGE_GROUPS)[number];
  sub: (typeof SUBSCRIPTIONS)[number];
  tenure: number;
  churnMonth: number | null;
}

export const customers: Customer[] = (() => {
  const rand = mulberry32(42);
  const out: Customer[] = [];
  for (let i = 0; i < 4200; i++) {
    const gender = pick(rand, GENDERS, [0.51, 0.49]);
    const age = pick(rand, AGE_GROUPS, [0.17, 0.3, 0.25, 0.18, 0.1]);
    const sub = pick(rand, SUBSCRIPTIONS, [0.5, 0.24, 0.26]);
    const tenure = Math.max(1, Math.round(Math.abs(gaussian(rand, 20, 13))));
    let p = 0.2;
    p += sub === "Monthly" ? 0.13 : sub === "Annual" ? -0.11 : 0;
    p += age === "18–25" ? 0.07 : age === "60+" ? 0.05 : age === "36–45" ? -0.05 : 0;
    p += tenure < 6 ? 0.11 : tenure > 30 ? -0.07 : 0;
    p += gender === "Female" ? 0.012 : -0.012;
    const churned = rand() < Math.max(0.02, p);
    const churnMonth = churned ? pick(rand, MONTHS.map((_, m) => m), MONTHS.map((_, m) => 0.8 + m * 0.05 + (m === 6 || m === 7 ? 0.25 : 0))) : null;
    out.push({ gender, age, sub, tenure, churnMonth });
  }
  return out;
})();

/* ───────────────────────── Bank loans ───────────────────────── */

export const REGIONS = ["North", "South", "East", "West", "Central"] as const;
export const PURPOSES = [
  "Debt consolidation",
  "Credit card",
  "Home improvement",
  "Small business",
  "Car",
  "Education",
  "Medical",
  "Other",
] as const;
export const EMPLOYMENT = ["< 1 yr", "1–2 yrs", "3–5 yrs", "6–9 yrs", "10+ yrs"] as const;
export const STATUSES = ["Fully paid", "Current", "Charged off"] as const;

export interface Loan {
  month: number;
  region: (typeof REGIONS)[number];
  purpose: (typeof PURPOSES)[number];
  emp: (typeof EMPLOYMENT)[number];
  status: (typeof STATUSES)[number];
  funded: number;
  received: number;
  rate: number; // %
  dti: number; // %
}

export const loans: Loan[] = (() => {
  const rand = mulberry32(2025);
  const out: Loan[] = [];
  for (let i = 0; i < 6800; i++) {
    const month = pick(rand, MONTHS.map((_, m) => m), MONTHS.map((_, m) => 1 + m * 0.07));
    const region = pick(rand, REGIONS, [0.22, 0.24, 0.17, 0.23, 0.14]);
    const purpose = pick(rand, PURPOSES, [0.42, 0.18, 0.1, 0.07, 0.07, 0.05, 0.04, 0.07]);
    const emp = pick(rand, EMPLOYMENT, [0.14, 0.2, 0.25, 0.16, 0.25]);
    const amount = Math.round(Math.exp(gaussian(rand, 9.25, 0.5)) / 25) * 25;
    const funded = Math.round(amount * (0.94 + rand() * 0.06));
    const rate = Math.min(24.5, Math.max(5.5, gaussian(rand, 12 + (purpose === "Small business" ? 2.2 : 0), 3.4)));
    const dti = Math.min(29.9, Math.max(1, gaussian(rand, 13.5, 6)));
    const age = 11 - month; // months since issue at year end
    const pCharged = 0.06 + (rate - 12) * 0.008 + (emp === "< 1 yr" ? 0.03 : 0) + age * 0.005;
    const pPaid = Math.min(0.85, 0.15 + age * 0.065);
    const r = rand();
    const status: Loan["status"] = r < Math.max(0.02, pCharged) ? "Charged off" : r < pCharged + pPaid ? "Fully paid" : "Current";
    const received =
      status === "Fully paid"
        ? funded * (1 + (rate / 100) * (0.4 + rand() * 0.35))
        : status === "Current"
          ? funded * Math.min(1, (age + 1) / 36) * (1 + rate / 200)
          : funded * (0.15 + rand() * 0.4);
    out.push({ month, region, purpose, emp, status, funded, received: Math.round(received), rate, dti });
  }
  return out;
})();
