"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import { useRef } from "react";
import Link from "next/link";
import { useFinePointer, useReducedMotionPref } from "@/lib/hooks";
import { cn } from "@/lib/utils";

/** Pulls its child toward the pointer. Inert on touch devices and with reduced motion. */
export function Magnetic({
  children,
  strength = 0.3,
  className,
}: {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const fine = useFinePointer();
  const reduced = useReducedMotionPref();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 200, damping: 16, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 200, damping: 16, mass: 0.4 });

  const onMove = (e: React.PointerEvent) => {
    if (!fine || reduced || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * strength);
    y.set((e.clientY - (r.top + r.height / 2)) * strength);
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      style={{ x: sx, y: sy }}
      onPointerMove={onMove}
      onPointerLeave={reset}
      className={cn("inline-flex", className)}
    >
      {children}
    </motion.div>
  );
}

type Variant = "primary" | "ghost" | "subtle";

const base =
  "group/btn relative inline-flex h-12 items-center justify-center gap-2.5 overflow-hidden rounded-full px-6 text-sm font-medium tracking-[-0.01em] transition-[box-shadow,background-color,border-color,color] duration-300 focus-visible:outline-offset-4";

const variants: Record<Variant, string> = {
  primary:
    "bg-[linear-gradient(110deg,#3d7bff,#7c5cff_55%,#3dd9eb)] text-white shadow-[0_0_0_1px_rgba(255,255,255,0.12)_inset,0_10px_40px_-12px_rgba(76,141,255,0.7)] hover:shadow-[0_0_0_1px_rgba(255,255,255,0.2)_inset,0_14px_50px_-10px_rgba(124,92,255,0.85)]",
  ghost:
    "border border-line-strong bg-white/[0.03] text-fg backdrop-blur-md hover:border-white/25 hover:bg-white/[0.07]",
  subtle: "text-muted hover:text-fg",
};

/** Label that rolls up on hover. */
function RollLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="relative block overflow-hidden">
      <span className="block transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/btn:-translate-y-full">
        {children}
      </span>
      <span
        aria-hidden
        className="absolute inset-0 block translate-y-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/btn:translate-y-0"
      >
        {children}
      </span>
    </span>
  );
}

interface ButtonLinkProps {
  href: string;
  children: React.ReactNode;
  variant?: Variant;
  icon?: React.ReactNode;
  className?: string;
  magnetic?: boolean;
  download?: boolean | string;
  external?: boolean;
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
  "aria-label"?: string;
}

export function ButtonLink({
  href,
  children,
  variant = "primary",
  icon,
  className,
  magnetic = true,
  download,
  external,
  onClick,
  ...rest
}: ButtonLinkProps) {
  const classes = cn(base, variants[variant], className);
  const inner = (
    <>
      {variant === "primary" ? (
        <span
          aria-hidden
          className="absolute inset-0 -translate-x-full bg-[linear-gradient(100deg,transparent,rgba(255,255,255,0.28),transparent)] transition-transform duration-700 group-hover/btn:translate-x-full"
        />
      ) : null}
      <RollLabel>{children}</RollLabel>
      {icon ? <span className="relative transition-transform duration-300 group-hover/btn:translate-x-0.5">{icon}</span> : null}
    </>
  );

  const isInternal = href.startsWith("/") && !download && !external;
  const el = isInternal ? (
    <Link href={href} className={classes} onClick={onClick} aria-label={rest["aria-label"]}>
      {inner}
    </Link>
  ) : (
    <a
      href={href}
      className={classes}
      onClick={onClick}
      download={download}
      aria-label={rest["aria-label"]}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {inner}
    </a>
  );

  return magnetic ? <Magnetic>{el}</Magnetic> : el;
}
