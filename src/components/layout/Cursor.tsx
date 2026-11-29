"use client";

import { useEffect, useRef } from "react";
import { useFinePointer, useReducedMotionPref } from "@/lib/hooks";

const INTERACTIVE = 'a, button, [role="button"], [data-cursor], summary, label, select';
const TEXT = 'input, textarea, [contenteditable="true"]';

/**
 * Dot + trailing ring. The ring grows over interactive elements and shows a label
 * when an element sets data-cursor-label. Only on precise pointers without reduced motion.
 */
export function Cursor() {
  const fine = useFinePointer();
  const reduced = useReducedMotionPref();
  const enabled = fine && !reduced;
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!enabled) return;
    const dot = dotRef.current!;
    const ring = ringRef.current!;
    const label = labelRef.current!;
    const html = document.documentElement;
    html.classList.add("has-cursor");

    let mx = -100;
    let my = -100;
    let rx = -100;
    let ry = -100;
    let pressed = false;
    let raf = 0;

    const setState = (state: string) => {
      if (ring.dataset.state !== state) ring.dataset.state = state;
    };

    const onMove = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
      dot.style.opacity = "1";
      ring.style.opacity = "1";
    };

    const onOver = (e: PointerEvent) => {
      const target = e.target as Element | null;
      if (!target?.closest) return;
      if (target.closest(TEXT)) return setState("text");
      const labelled = target.closest<HTMLElement>("[data-cursor-label]");
      if (labelled) {
        label.textContent = labelled.dataset.cursorLabel ?? "";
        return setState("label");
      }
      if (target.closest(INTERACTIVE)) return setState("hover");
      setState("default");
    };

    const onLeave = () => {
      dot.style.opacity = "0";
      ring.style.opacity = "0";
    };
    const onDown = () => (pressed = true);
    const onUp = () => (pressed = false);

    const loop = () => {
      rx += (mx - rx) * 0.2;
      ry += (my - ry) * 0.2;
      dot.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%) scale(${pressed ? 0.85 : 1})`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    html.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);

    return () => {
      cancelAnimationFrame(raf);
      html.classList.remove("has-cursor");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      html.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <div
        ref={ringRef}
        aria-hidden
        data-state="default"
        className="pointer-events-none fixed left-0 top-0 z-[130] flex h-9 w-9 items-center justify-center rounded-full border border-white/35 opacity-0 transition-[width,height,background-color,border-color,opacity] duration-300 ease-out data-[state=hover]:h-14 data-[state=hover]:w-14 data-[state=hover]:border-cyan/60 data-[state=hover]:bg-cyan/[0.06] data-[state=label]:h-[84px] data-[state=label]:w-[84px] data-[state=label]:border-transparent data-[state=label]:bg-[linear-gradient(135deg,#4C8DFF,#9B7BFF)] data-[state=text]:h-7 data-[state=text]:w-0.5 data-[state=text]:rounded-sm data-[state=text]:border-cyan/70 group"
      >
        <span
          ref={labelRef}
          className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-white opacity-0 transition-opacity duration-200 group-data-[state=label]:opacity-100"
        />
      </div>
      <div
        ref={dotRef}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[131] h-1.5 w-1.5 rounded-full bg-cyan opacity-0 shadow-[0_0_12px_2px_rgba(61,217,235,0.7)]"
      />
    </>
  );
}
