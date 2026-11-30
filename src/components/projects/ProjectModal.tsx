"use client";

import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLenis } from "@/components/providers/SmoothScroll";

/**
 * Shell for the intercepted /projects/[slug] route: the case study opens over the
 * homepage, and closing goes back in history to restore it exactly as it was.
 */
export function ProjectModal({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const lenis = useLenis();
  const [open, setOpen] = useState(true);
  const panelRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<Element | null>(null);

  const close = useCallback(() => setOpen(false), []);

  // Lock the page behind the modal
  useEffect(() => {
    returnFocus.current = document.activeElement;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    lenis?.stop();
    return () => {
      html.style.overflow = prev;
      lenis?.start();
      if (returnFocus.current instanceof HTMLElement) returnFocus.current.focus({ preventScroll: true });
    };
  }, [lenis]);

  // Start each case study at the top (e.g. after "next project")
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
    panelRef.current?.focus({ preventScroll: true });
  }, [pathname]);

  // Escape to close, and keep Tab focus inside the dialog
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== "Tab" || !panelRef.current) return;
      const focusables = panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close]);

  return (
    <AnimatePresence onExitComplete={() => router.back()}>
      {open ? (
        <motion.div
          key="project-modal"
          className="fixed inset-0 z-[80]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
        >
          <div className="absolute inset-0 bg-ink-950/75 backdrop-blur-md" onClick={close} aria-hidden />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="case-title"
            tabIndex={-1}
            initial={{ y: 70, opacity: 0, scale: 0.985 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 50, opacity: 0, scale: 0.985 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-x-0 bottom-0 top-3 mx-auto max-w-6xl overflow-hidden rounded-t-[28px] border border-line bg-ink-900 shadow-[0_40px_120px_-30px_var(--shadow-strong)] outline-none sm:inset-x-4 sm:bottom-5 sm:top-5 sm:rounded-[28px]"
          >
            <button
              type="button"
              onClick={close}
              aria-label="Close case study"
              className="absolute right-4 top-4 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full border border-line-strong bg-ink-950/80 text-fg backdrop-blur-md transition-colors hover:bg-tint/10"
            >
              <X size={18} aria-hidden />
            </button>
            <div ref={scrollRef} data-lenis-prevent data-modal-scroll className="h-full overflow-y-auto overscroll-contain">
              {children}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
