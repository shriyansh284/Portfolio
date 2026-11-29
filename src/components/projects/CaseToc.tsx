"use client";

import { useEffect, useState } from "react";
import { useScrollTo } from "@/components/providers/SmoothScroll";
import { cn } from "@/lib/utils";

/** Section index for a case study. Buttons, not hash links, so the modal's history stays clean. */
export function CaseToc({ items }: { items: { id: string; label: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);
  const scrollTo = useScrollTo();

  useEffect(() => {
    const first = document.getElementById(items[0]?.id ?? "");
    const root = first?.closest<HTMLElement>("[data-modal-scroll]") ?? null;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { root, rootMargin: "-20% 0px -70% 0px" },
    );
    items.forEach((it) => {
      const el = document.getElementById(it.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [items]);

  const go = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (el.closest("[data-modal-scroll]")) {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    } else {
      scrollTo(id);
    }
  };

  return (
    <nav aria-label="Case study sections" className="sticky top-6">
      <ol className="space-y-0.5 border-l border-line">
        {items.map((it, i) => (
          <li key={it.id}>
            <button
              type="button"
              onClick={() => go(it.id)}
              className={cn(
                "-ml-px flex w-full items-center gap-3 border-l py-1.5 pl-4 text-left text-[13px] transition-colors",
                active === it.id ? "border-cyan text-fg" : "border-transparent text-subtle hover:text-muted",
              )}
            >
              <span className="font-mono text-[10px]">{String(i + 1).padStart(2, "0")}</span>
              {it.label}
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
