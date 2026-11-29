"use client";

import { AnimatePresence, motion } from "motion/react";
import { Boxes, Brain, Network } from "lucide-react";
import dynamic from "next/dynamic";
import { useState } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { cn } from "@/lib/utils";

const Skeleton = () => <div className="h-[520px] animate-pulse rounded-2xl border border-line bg-white/[0.02]" />;
const NeuralPlayground = dynamic(() => import("./NeuralPlayground").then((m) => m.NeuralPlayground), { ssr: false, loading: Skeleton });
const RagTrace = dynamic(() => import("./RagTrace").then((m) => m.RagTrace), { ssr: false, loading: Skeleton });
const MultimodalFusion = dynamic(() => import("./MultimodalFusion").then((m) => m.MultimodalFusion), { ssr: false, loading: Skeleton });

const tabs = [
  {
    id: "nn",
    label: "Neural network playground",
    Icon: Brain,
    badge: "live",
    blurb:
      "A real multilayer perceptron, written from scratch in about 200 lines of TypeScript, training on your device right now with backpropagation and mini-batch SGD. Change the architecture or data and watch the decision boundary and weights respond.",
  },
  {
    id: "rag",
    label: "Agentic RAG trace",
    Icon: Network,
    badge: "simulation",
    blurb:
      "Step through the pattern behind my Cold Chain AI Copilot: plan → tools (SQL under a read-only role, SOP retrieval, environmental data) → reason → immutable audit log. Shipments, SOPs and scores are sample data with scripted responses; no LLM is called.",
  },
  {
    id: "mm",
    label: "Multimodal fusion",
    Icon: Boxes,
    badge: "illustrative",
    blurb:
      "How my house-rent model combines images (CNN), descriptions (NLP) and tabular features before XGBoost. Toggle modalities to see what each one contributes to the picture.",
  },
] as const;

const badgeStyle: Record<string, string> = {
  live: "border-mint/40 bg-mint/10 text-mint",
  simulation: "border-violet/40 bg-violet/10 text-violet",
  illustrative: "border-blue/40 bg-blue/10 text-blue",
};

export function Lab() {
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("nn");
  const current = tabs.find((t) => t.id === tab)!;

  return (
    <section id="lab" aria-labelledby="lab-title" className="relative py-28 sm:py-36">
      <div aria-hidden className="absolute inset-x-0 top-0 hairline" />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-grid opacity-[0.18] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_30%,#000,transparent_75%)]" />
      <div className="container-x relative">
        <SectionHeading
          id="lab-title"
          index="05"
          eyebrow="AI Lab"
          title="Inside My *AI Lab.*"
          description="Interactive experiments that show how I think about intelligent systems. Each one is labeled honestly: live computation, scripted simulation or illustrative diagram."
        />

        <Reveal delay={0.1}>
          <div className="mt-12 overflow-hidden rounded-[28px] border border-line bg-ink-900/60 backdrop-blur-xl">
            <div role="tablist" aria-label="Lab experiments" className="no-scrollbar flex overflow-x-auto border-b border-line">
              {tabs.map((t) => {
                const on = t.id === tab;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    id={`lab-tab-${t.id}`}
                    aria-selected={on}
                    aria-controls={`lab-panel-${t.id}`}
                    onClick={() => setTab(t.id)}
                    className={cn(
                      "relative flex shrink-0 items-center gap-2.5 px-5 py-4 text-sm transition-colors sm:px-6",
                      on ? "text-fg" : "text-muted hover:text-fg",
                    )}
                  >
                    <t.Icon size={16} aria-hidden className={on ? "text-cyan" : undefined} />
                    {t.label}
                    <span className={cn("rounded-full border px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.12em]", badgeStyle[t.badge])}>
                      {t.badge}
                    </span>
                    {on ? (
                      <motion.span layoutId="lab-tab" className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-blue via-violet to-cyan" />
                    ) : null}
                  </button>
                );
              })}
            </div>

            <div className="p-5 sm:p-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={tab}
                  id={`lab-panel-${tab}`}
                  role="tabpanel"
                  aria-labelledby={`lab-tab-${tab}`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                >
                  <p className="mb-7 max-w-3xl text-sm leading-relaxed text-muted sm:text-[15px]">{current.blurb}</p>
                  {tab === "nn" ? <NeuralPlayground /> : tab === "rag" ? <RagTrace /> : <MultimodalFusion />}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
