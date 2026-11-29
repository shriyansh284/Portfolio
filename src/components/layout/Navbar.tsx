"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { Download, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { navItems } from "@/content/nav";
import { isPlaceholder, profile } from "@/content/profile";
import { useLenis, useScrollTo } from "@/components/providers/SmoothScroll";
import { GithubIcon, LinkedinIcon, Monogram } from "@/components/ui/BrandIcons";
import { EASE_OUT_EXPO } from "@/components/ui/Reveal";
import { useIntroDone } from "@/lib/intro";
import { cn } from "@/lib/utils";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [active, setActive] = useState<string>("home");
  const [open, setOpen] = useState(false);
  const scrollTo = useScrollTo();
  const lenis = useLenis();
  const intro = useIntroDone();
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 24);
    // Tuck the bar away while reading downwards; bring it back on any upward scroll.
    setHidden(y > 640 && y > prev + 4 && !open);
    if (y < prev - 4) setHidden(false);
  });

  // Active section tracking
  useEffect(() => {
    const els = navItems
      .map((n) => document.getElementById(n.id))
      .filter((el): el is HTMLElement => Boolean(el));
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Lock scroll while the mobile menu is open
  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    lenis?.stop();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      html.style.overflow = prev;
      lenis?.start();
      window.removeEventListener("keydown", onKey);
    };
  }, [open, lenis]);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    // Let the menu close before scrolling on mobile
    // No hash is written to the URL: history stays clean, so closing a case-study modal
    // (router.back) restores the exact scroll position instead of jumping to a stale #anchor.
    window.setTimeout(() => scrollTo(id), open ? 280 : 0);
  };

  return (
    <>
      <motion.header
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: hidden ? -96 : 0, opacity: intro ? 1 : 0 }}
        transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
        className="fixed inset-x-0 top-0 z-50 pt-3 sm:pt-4"
      >
        <nav aria-label="Primary" className="container-x">
          <div
            className={cn(
              "flex h-14 items-center justify-between gap-4 rounded-2xl pl-2.5 pr-2 transition-[background-color,border-color,box-shadow,backdrop-filter] duration-500",
              scrolled
                ? "border border-line bg-ink-900/65 shadow-[0_8px_40px_-12px_rgba(0,0,0,0.6)] backdrop-blur-xl backdrop-saturate-150"
                : "border border-transparent",
            )}
          >
            <a
              href="#home"
              onClick={go("home")}
              className="flex items-center gap-3 rounded-xl pr-2"
              aria-label={`${profile.name}, back to top`}
            >
              <Monogram size={34} />
              <span className="hidden flex-col leading-none xl:flex">
                <span className="text-sm font-medium tracking-tight text-fg">{profile.name}</span>
                <span className="mt-1 font-mono text-[10px] uppercase tracking-[0.18em] text-subtle">
                  AI/ML · Data
                </span>
              </span>
            </a>

            <ul className="hidden items-center gap-0.5 lg:flex">
              {navItems.map((item) => {
                const isActive = active === item.id;
                return (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      onClick={go(item.id)}
                      aria-current={isActive ? "true" : undefined}
                      className={cn(
                        "relative isolate block rounded-full px-3.5 py-2 text-[13px] tracking-[-0.005em] transition-colors duration-300",
                        isActive ? "text-fg" : "text-muted hover:text-fg",
                      )}
                    >
                      {isActive ? (
                        <motion.span
                          layoutId="nav-active"
                          className="absolute inset-0 -z-10 rounded-full border border-white/10 bg-white/[0.06]"
                          transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        />
                      ) : null}
                      {item.label}
                    </a>
                  </li>
                );
              })}
            </ul>

            <div className="flex items-center gap-2">
              <a
                href={profile.resumes.primary.href}
                download
                className="hidden h-10 items-center gap-2 rounded-full border border-line-strong bg-white/[0.03] px-4 text-[13px] text-fg transition-colors hover:border-white/25 hover:bg-white/[0.07] sm:inline-flex"
              >
                <Download size={14} aria-hidden /> Résumé
              </a>
              <button
                type="button"
                onClick={() => setOpen((o) => !o)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line-strong bg-white/[0.03] text-fg lg:hidden"
                aria-expanded={open}
                aria-controls="mobile-menu"
                aria-label={open ? "Close menu" : "Open menu"}
              >
                {open ? <X size={18} /> : <Menu size={18} />}
              </button>
            </div>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {open ? (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-40 flex flex-col bg-ink-950/97 px-6 pb-10 pt-28 backdrop-blur-2xl lg:hidden"
          >
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-grid opacity-40 mask-radial" />
            <ul className="relative flex flex-1 flex-col justify-center gap-1">
              {navItems.map((item, i) => (
                <motion.li
                  key={item.id}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.045, duration: 0.6, ease: EASE_OUT_EXPO }}
                >
                  <a
                    href={`#${item.id}`}
                    onClick={go(item.id)}
                    className={cn(
                      "flex items-baseline gap-4 py-2 text-[clamp(2rem,9vw,3rem)] font-medium tracking-[-0.03em]",
                      active === item.id ? "text-fg" : "text-muted",
                    )}
                  >
                    <span className="font-mono text-xs text-cyan">0{i + 1}</span>
                    {item.label}
                  </a>
                </motion.li>
              ))}
            </ul>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="relative flex items-center justify-between border-t border-line pt-6"
            >
              <a href={profile.resumes.primary.href} download className="inline-flex items-center gap-2 text-sm text-fg">
                <Download size={15} aria-hidden /> Download résumé
              </a>
              <div className="flex items-center gap-4 text-muted">
                <SocialLink href={profile.links.github} label="GitHub">
                  <GithubIcon size={20} />
                </SocialLink>
                <SocialLink href={profile.links.linkedin} label="LinkedIn">
                  <LinkedinIcon size={20} />
                </SocialLink>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

export function SocialLink({
  href,
  label,
  children,
  className,
}: {
  href: string;
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={isPlaceholder(href) ? `${label}: link coming soon` : label}
      className={cn("transition-colors hover:text-fg", className)}
    >
      {children}
    </a>
  );
}
