"use client";

import { useRef } from "react";
import { MOTION_OK, gsap, useGSAP } from "@/lib/gsap";

/**
 * The manifesto lights up word by word, scrubbed to scroll position with GSAP ScrollTrigger.
 * Server HTML is fully readable; the effect only applies when motion is allowed.
 */
export function Manifesto({ text, accentFrom }: { text: string; accentFrom: number }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const words = text.split(" ");

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const els = gsap.utils.toArray<HTMLElement>("[data-word]");
        gsap.fromTo(
          els,
          { opacity: 0.14, filter: "blur(2px)", y: 6 },
          {
            opacity: 1,
            filter: "blur(0px)",
            y: 0,
            ease: "none",
            stagger: 0.12,
            scrollTrigger: { trigger: ref.current, start: "top 85%", end: "bottom 45%", scrub: 0.6 },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <p
      ref={ref}
      className="text-[clamp(2rem,5.4vw,4.5rem)] font-medium leading-[1.06] tracking-[-0.04em] text-fg text-balance"
    >
      {words.map((w, i) => (
        <span key={i}>
          <span
            data-word
            className={
              i >= accentFrom ? "inline-block font-serif font-normal italic text-gradient pr-[0.06em]" : "inline-block"
            }
          >
            {w}
          </span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </p>
  );
}
