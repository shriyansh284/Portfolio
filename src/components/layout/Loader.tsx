"use client";

import { AnimatePresence, animate, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { LOADER_SESSION_KEY, markIntroDone } from "@/lib/intro";

const bootLines = ["initializing tensors", "loading model weights", "warming up the pipeline", "ready"];

/**
 * Branded intro, about 1.5s, shown once per session. It's server-rendered so content never
 * flashes before it; the `no-loader` class (set before paint) skips it on repeat visits.
 */
export function Loader() {
  const [visible, setVisible] = useState(true);
  const [skipped, setSkipped] = useState(false);
  const counterRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    if (html.classList.contains("no-loader")) {
      markIntroDone();
      // eslint-disable-next-line react-hooks/set-state-in-effect -- unmount the skipped loader, no exit animation
      setSkipped(true);
      return;
    }

    const prevOverflow = html.style.overflow;
    html.style.overflow = "hidden";

    const controls = animate(0, 100, {
      duration: 1.35,
      ease: [0.65, 0, 0.35, 1],
      onUpdate: (v) => {
        const n = Math.round(v);
        if (counterRef.current) counterRef.current.textContent = String(n).padStart(3, "0");
        if (barRef.current) barRef.current.style.transform = `scaleX(${v / 100})`;
        if (lineRef.current) lineRef.current.textContent = bootLines[Math.min(3, Math.floor(v / 26))];
      },
    });

    const t = window.setTimeout(() => {
      markIntroDone();
      setVisible(false);
      html.style.overflow = prevOverflow;
      try {
        sessionStorage.setItem(LOADER_SESSION_KEY, "1");
      } catch {
        /* storage may be unavailable */
      }
    }, 1550);

    return () => {
      controls.stop();
      window.clearTimeout(t);
      html.style.overflow = prevOverflow;
    };
  }, []);

  if (skipped) return null;

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          id="site-loader"
          aria-hidden
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 0.95, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-ink-950"
          style={{ clipPath: "inset(0 0 0% 0)" }}
        >
          <div className="pointer-events-none absolute inset-0 bg-grid opacity-30 mask-radial" />
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(76,141,255,0.22),transparent_65%)] blur-2xl" />

          <motion.div
            initial={{ opacity: 0, scale: 0.92, filter: "blur(10px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="relative text-center"
          >
            <div className="font-serif text-[clamp(4.5rem,14vw,8rem)] italic leading-none text-gradient">SB</div>
            <div className="mt-4 font-mono text-[11px] uppercase tracking-[0.35em] text-muted">
              Shriyansh Bansal
            </div>
          </motion.div>

          <div className="absolute inset-x-0 bottom-0 px-6 pb-8 sm:px-10">
            <div className="flex items-end justify-between font-mono text-[11px] uppercase tracking-[0.2em] text-subtle">
              <span>
                <span className="text-cyan">›</span> <span ref={lineRef}>{bootLines[0]}</span>
              </span>
              <span className="text-2xl tracking-normal text-fg tabular-nums">
                <span ref={counterRef}>000</span>
              </span>
            </div>
            <div className="mt-4 h-px w-full bg-line">
              <div
                ref={barRef}
                className="h-px origin-left bg-[linear-gradient(90deg,#4C8DFF,#9B7BFF,#3DD9EB)]"
                style={{ transform: "scaleX(0)" }}
              />
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
