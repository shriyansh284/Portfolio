"use client";

import Lenis from "lenis";
import { MotionConfig } from "motion/react";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

const LenisContext = createContext<Lenis | null>(null);

/**
 * Lenis smooth scrolling, driven by GSAP's ticker so Lenis and every ScrollTrigger
 * advance in the same frame. Skipped for reduced-motion users and on touch devices,
 * where native momentum scrolling already feels right (ScrollTrigger then reads native scroll).
 */
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    if (reduced || coarse) return;

    const instance = new Lenis({
      lerp: 0.11,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      autoRaf: false,
    });
    instance.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // eslint-disable-next-line react-hooks/set-state-in-effect -- the instance only exists on the client
    setLenis(instance);
    return () => {
      gsap.ticker.remove(tick);
      instance.destroy();
      setLenis(null);
    };
  }, []);

  // Lazily-loaded sections (dashboards, lab demos) change the page height: keep trigger positions true.
  useEffect(() => {
    let t = 0;
    const ro = new ResizeObserver(() => {
      window.clearTimeout(t);
      t = window.setTimeout(() => ScrollTrigger.refresh(), 200);
    });
    ro.observe(document.body);
    return () => {
      window.clearTimeout(t);
      ro.disconnect();
    };
  }, []);

  return (
    <LenisContext.Provider value={lenis}>
      {/* Motion drops transform/layout animation for reduced-motion users, keeping opacity fades */}
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LenisContext.Provider>
  );
}

export const useLenis = () => useContext(LenisContext);

/** Scroll to a section id (or the top), through Lenis when it's active. */
export function useScrollTo() {
  const lenis = useLenis();
  return useCallback(
    (target: string | number) => {
      const el =
        typeof target === "string" ? document.getElementById(target.replace(/^#/, "")) : null;
      if (lenis) {
        // Lenis honours the section's CSS scroll-margin-top (the fixed-nav clearance), exactly like
        // native scrollIntoView, so no extra offset is added here.
        const margin = el ? parseFloat(getComputedStyle(el).scrollMarginTop) || 0 : 0;
        lenis.scrollTo(el ?? (typeof target === "number" ? target : 0), {
          duration: 1.4,
          // Lazily-loaded sections can change the page height mid-scroll; settle on the real position.
          onComplete: () => {
            if (el && Math.abs(el.getBoundingClientRect().top - margin) > 6) {
              lenis.scrollTo(el, { duration: 0.5 });
            }
          },
        });
        return;
      }
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const behavior: ScrollBehavior = reduced ? "auto" : "smooth";
      if (el) el.scrollIntoView({ behavior, block: "start" });
      else window.scrollTo({ top: typeof target === "number" ? target : 0, behavior });
    },
    [lenis],
  );
}
