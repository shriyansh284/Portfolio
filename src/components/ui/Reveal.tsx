"use client";

import { motion } from "motion/react";
import { useReducedMotionPref as useReducedMotion } from "@/lib/hooks";
import { Fragment } from "react";
import { cn } from "@/lib/utils";

export const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

const tags = {
  div: motion.div,
  li: motion.li,
  p: motion.p,
  span: motion.span,
  section: motion.section,
} as const;

interface RevealProps {
  children: React.ReactNode;
  as?: keyof typeof tags;
  className?: string;
  delay?: number;
  y?: number;
  amount?: number;
  duration?: number;
}

/** Fade + rise when scrolled into view (once). Respects reduced motion. */
export function Reveal({
  children,
  as = "div",
  className,
  delay = 0,
  y = 28,
  amount = 0.2,
  duration = 0.9,
}: RevealProps) {
  const reduced = useReducedMotion();
  const Tag = tags[as];
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y: reduced ? 0 : y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount }}
      transition={{ duration: reduced ? 0.3 : duration, delay, ease: EASE_OUT_EXPO }}
    >
      {children}
    </Tag>
  );
}

/** Parse "Inside My *AI Lab.*" → words; everything between asterisks (one or more words) is accented. */
function parseWords(text: string) {
  let open = false;
  return text
    .split(" ")
    .filter(Boolean)
    .map((raw) => {
      let word = raw;
      if (word.startsWith("*")) {
        open = true;
        word = word.slice(1);
      }
      const accent = open;
      if (/\*[.,!?]?$/.test(word)) {
        word = word.replace(/\*([.,!?]?)$/, "$1");
        open = false;
      }
      return { word, accent };
    });
}

interface SplitRevealProps {
  text: string;
  className?: string;
  accentClassName?: string;
  delay?: number;
  stagger?: number;
  /** Controlled trigger. When undefined the words reveal as they scroll into view. */
  play?: boolean;
}

/** Word-by-word masked rise. Use *asterisks* to mark serif accent words. */
export function SplitReveal({
  text,
  className,
  accentClassName = "font-serif italic font-normal text-gradient",
  delay = 0,
  stagger = 0.06,
  play,
}: SplitRevealProps) {
  const reduced = useReducedMotion();
  const words = parseWords(text);
  const controlled = play !== undefined;

  return (
    <motion.span
      className={cn("inline", className)}
      initial="hidden"
      {...(controlled
        ? { animate: play ? "show" : "hidden" }
        : { whileInView: "show", viewport: { once: true, amount: 0.5 } })}
    >
      {words.map((t, i) => (
        <Fragment key={i}>
          <span className="-mb-[0.14em] inline-block overflow-hidden pb-[0.14em] align-bottom">
            <motion.span
              className={cn("inline-block will-change-transform", t.accent && cn(accentClassName, "pr-[0.08em]"))}
              variants={{
                hidden: { y: reduced ? "0%" : "110%", opacity: reduced ? 0 : 1 },
                show: {
                  y: "0%",
                  opacity: 1,
                  transition: {
                    duration: reduced ? 0.4 : 1.05,
                    ease: EASE_OUT_EXPO,
                    delay: delay + i * stagger,
                  },
                },
              }}
            >
              {t.word}
            </motion.span>
          </span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </motion.span>
  );
}
