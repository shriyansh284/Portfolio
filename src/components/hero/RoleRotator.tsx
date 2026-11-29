"use client";

import { AnimatePresence, motion } from "motion/react";
import { useReducedMotionPref as useReducedMotion } from "@/lib/hooks";
import { useEffect, useState } from "react";

export function RoleRotator({ roles, play }: { roles: readonly string[]; play: boolean }) {
  const [i, setI] = useState(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!play) return;
    const id = window.setInterval(() => setI((v) => (v + 1) % roles.length), 2600);
    return () => window.clearInterval(id);
  }, [play, roles.length]);

  return (
    <span className="relative inline-flex h-[1.5em] min-w-[12ch] items-center overflow-hidden align-middle">
      <span className="sr-only">{roles.join(", ")}</span>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={roles[i]}
          aria-hidden
          className="inline-flex whitespace-nowrap"
          initial="enter"
          animate="center"
          exit="exit"
        >
          {roles[i].split("").map((ch, k) => (
            <motion.span
              key={k}
              className="inline-block whitespace-pre"
              variants={{
                enter: { y: reduced ? 0 : "0.7em", opacity: 0, filter: reduced ? "none" : "blur(6px)" },
                center: {
                  y: 0,
                  opacity: 1,
                  filter: "blur(0px)",
                  transition: { duration: 0.5, delay: k * 0.018, ease: [0.16, 1, 0.3, 1] },
                },
                exit: {
                  y: reduced ? 0 : "-0.5em",
                  opacity: 0,
                  filter: reduced ? "none" : "blur(4px)",
                  transition: { duration: 0.28, delay: k * 0.008, ease: [0.7, 0, 0.84, 0] },
                },
              }}
            >
              {ch}
            </motion.span>
          ))}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
