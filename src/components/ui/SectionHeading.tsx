import { cn } from "@/lib/utils";
import { Reveal, SplitReveal } from "./Reveal";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  id?: string;
  align?: "left" | "center";
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  id,
  align = "left",
  className,
}: SectionHeadingProps) {
  const centered = align === "center";
  return (
    <div className={cn("max-w-3xl", centered && "mx-auto text-center", className)}>
      <Reveal>
        <p className="font-mono text-xs text-muted">{eyebrow}</p>
      </Reveal>
      <h2
        id={id}
        className="mt-5 text-[clamp(2.2rem,5vw,4rem)] font-medium leading-[1.04] tracking-[-0.025em] text-balance text-fg"
      >
        <SplitReveal text={title} />
      </h2>
      {description ? (
        <Reveal delay={0.15}>
          <p
            className={cn(
              "mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg text-pretty",
              centered && "mx-auto",
            )}
          >
            {description}
          </p>
        </Reveal>
      ) : null}
    </div>
  );
}
