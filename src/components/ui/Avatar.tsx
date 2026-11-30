"use client";

import Image from "next/image";
import { motion, useMotionValue, useSpring } from "motion/react";
import { useEffect, useRef } from "react";
import { useFinePointer, useReducedMotionPref } from "@/lib/hooks";
import { clamp, cn } from "@/lib/utils";

/** The whole portrait (squared with extra background above the head), shown without zooming in. */
const SRC = "/avatar/shriyansh-bansal-portrait.webp";
const MAX_TILT = 12; // degrees

interface AvatarProps {
  /** Diameter in px. */
  size?: number;
  className?: string;
  /** Load eagerly and preload: for avatars visible on first paint. */
  preload?: boolean;
}

/**
 * The full portrait in a round frame with a blue light running around it. The photo leans toward the
 * cursor (fine pointers only) and stays still when the visitor prefers reduced motion.
 * Decorative: the name is always printed next to it, so the image has empty alt text.
 */
export function Avatar({ size = 36, className, preload = false }: AvatarProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotionPref();
  const fine = useFinePointer();

  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const rotateX = useSpring(rx, { stiffness: 120, damping: 18, mass: 0.6 });
  const rotateY = useSpring(ry, { stiffness: 120, damping: 18, mass: 0.6 });

  useEffect(() => {
    if (reduced || !fine) return;
    const el = ref.current;
    if (!el) return;

    let frame = 0;
    let px = 0;
    let py = 0;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const dx = clamp((px - (r.left + r.width / 2)) / (window.innerWidth / 2), -1, 1);
      const dy = clamp((py - (r.top + r.height / 2)) / (window.innerHeight / 2), -1, 1);
      ry.set(dx * MAX_TILT);
      rx.set(-dy * MAX_TILT);
    };
    const onMove = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
      if (!frame) frame = requestAnimationFrame(update);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (frame) cancelAnimationFrame(frame);
      rx.set(0);
      ry.set(0);
    };
  }, [reduced, fine, rx, ry]);

  // The photo fills the circle; the ring is drawn on top of its edge, so there is no gap.
  // Stroke widths are in viewBox units (100 = full size) so they stay about 1.5 px at any size.
  const px = 100 / size;
  const ring = 50 - 0.75 * px;

  return (
    <span
      ref={ref}
      aria-hidden
      className={cn("relative inline-block shrink-0 rounded-full", className)}
      style={{ width: size, height: size, perspective: size * 6 }}
    >
      <motion.span className="absolute inset-0 overflow-hidden rounded-full bg-ink-800" style={{ rotateX, rotateY }}>
        <Image
          src={SRC}
          alt=""
          fill
          unoptimized
          preload={preload}
          sizes={`${size}px`}
          className="object-cover"
          draggable={false}
        />
      </motion.span>
      <svg viewBox="0 0 100 100" overflow="visible" className="pointer-events-none absolute inset-0 h-full w-full">
        <circle cx="50" cy="50" r={ring} fill="none" strokeWidth={1.5 * px} style={{ stroke: "rgba(var(--tint-rgb), 0.18)" }} />
        <circle
          cx="50"
          cy="50"
          r={ring}
          fill="none"
          stroke="#4C8DFF"
          strokeWidth={1.75 * px}
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray="24 76"
          className="animate-frame-run"
        />
      </svg>
    </span>
  );
}
