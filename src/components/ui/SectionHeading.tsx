import { cn } from "@/lib/utils";
import { Reveal, SplitReveal } from "./Reveal";

interface SectionHeadingProps {
  index: string;
  eyebrow: string;
  title: string;
  description?: string;
  id?: string;
  align?: "left" | "center";
  className?: string;
}

export function SectionHeading({
  index,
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
        <p
          className={cn(
            "flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em] text-muted",
            centered && "justify-center",
          )}
        >
          <span className="text-cyan">{index}</span>
          <span aria-hidden className="h-px w-8 bg-line-strong" />
          {eyebrow}
        </p>
      </Reveal>
      <h2
        id={id}
        className="mt-5 text-[clamp(2.2rem,5vw,4rem)] font-medium leading-[1.04] tracking-[-0.035em] text-balance text-fg"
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
