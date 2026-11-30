"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useIsDesktop, usePageVisible, useReducedMotionPref } from "@/lib/hooks";
import { useTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

// three.js only loads on the client, after first paint, in its own chunk.
const NeuralScene = dynamic(() => import("./NeuralScene"), { ssr: false });

export function HeroCanvas({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const [ready, setReady] = useState(false);
  const [webgl, setWebgl] = useState(true);
  const desktop = useIsDesktop();
  const reduced = useReducedMotionPref();
  const pageVisible = usePageVisible();
  const theme = useTheme();

  useEffect(() => {
    try {
      const c = document.createElement("canvas");
      const ok = !!(c.getContext("webgl2") || c.getContext("webgl"));
      // eslint-disable-next-line react-hooks/set-state-in-effect -- capability probe, client only
      if (!ok) setWebgl(false);
    } catch {
      setWebgl(false);
    }
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} aria-hidden className={cn("pointer-events-none", className)}>
      {/* Ambient glow that's there before (or without) WebGL */}
      <div className="absolute left-1/2 top-1/2 h-[70%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(76,141,255,0.14),transparent_65%)] blur-2xl" />
      {webgl ? (
        <div className={cn("absolute inset-0 transition-opacity duration-[1600ms]", ready ? "opacity-100" : "opacity-0")}>
          <NeuralScene
            quality={desktop ? "high" : "low"}
            animate={!reduced}
            active={inView && pageVisible}
            theme={theme}
            onReady={() => setReady(true)}
          />
        </div>
      ) : null}
    </div>
  );
}
