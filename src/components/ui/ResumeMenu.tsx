"use client";

import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, Download, FileText } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { profile } from "@/content/profile";
import { cn } from "@/lib/utils";
import { Magnetic, RollLabel, buttonClass } from "./Magnetic";

const options = [
  { ...profile.resumes.primary, title: "AI/ML Engineer", note: "LLMs, RAG, voice AI and ML" },
  { ...profile.resumes.secondary, title: "Data Analyst", note: "SQL, Power BI and Python" },
];

interface ResumeMenuProps {
  /** "nav": compact pill in the navbar. "hero": the large ghost button in the hero. */
  variant: "nav" | "hero";
  className?: string;
}

/**
 * "Download resume" button that opens a small menu to pick the AI/ML Engineer or the Data
 * Analyst resume. A disclosure (button + list of links): Tab moves into the list, Escape or a
 * click outside closes it, and focus leaving the menu closes it too.
 */
export function ResumeMenu({ variant, className }: ResumeMenuProps) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const chevron = (
    <ChevronDown
      size={variant === "nav" ? 13 : 15}
      aria-hidden
      className={cn("transition-transform duration-300", open && "rotate-180")}
    />
  );

  const button =
    variant === "nav" ? (
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex h-10 items-center gap-2 rounded-full border border-line-strong bg-tint/[0.03] px-4 text-[13px] text-fg transition-colors hover:border-tint/25 hover:bg-tint/[0.07]"
      >
        <Download size={14} aria-hidden /> Resume {chevron}
      </button>
    ) : (
      <Magnetic>
        <button
          ref={trigger}
          type="button"
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => setOpen((o) => !o)}
          className={buttonClass("ghost")}
        >
          <RollLabel>Download resume</RollLabel>
          {chevron}
        </button>
      </Magnetic>
    );

  return (
    <div
      ref={wrap}
      className={cn("relative", className)}
      onBlur={(e) => {
        if (open && !wrap.current?.contains(e.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      {button}
      <AnimatePresence>
        {open ? (
          <motion.div
            id={listId}
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className={cn(
              "absolute top-full z-50 mt-2 w-[min(19rem,calc(100vw-2.5rem))] rounded-2xl border border-line-strong bg-ink-900/95 p-1.5 shadow-[0_24px_60px_-20px_var(--shadow-strong)] backdrop-blur-xl",
              variant === "nav" ? "right-0 origin-top-right" : "left-0 origin-top-left",
            )}
          >
            <p className="px-3 pb-1 pt-2 font-mono text-xs text-subtle">Choose a resume (PDF)</p>
            <ul>
              {options.map((o) => (
                <li key={o.href}>
                  <a
                    href={o.href}
                    download
                    onClick={() => setOpen(false)}
                    aria-label={`Download ${o.label} (PDF)`}
                    className="group flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-tint/[0.05] focus-visible:bg-tint/[0.05]"
                  >
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-tint/[0.03] text-blue">
                      <FileText size={16} aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-fg">{o.title}</span>
                      <span className="block text-xs text-muted">{o.note}</span>
                    </span>
                    <Download size={15} aria-hidden className="shrink-0 text-subtle transition-colors group-hover:text-fg" />
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
