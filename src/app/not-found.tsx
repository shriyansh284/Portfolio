import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main id="main" className="relative flex min-h-[100svh] items-center justify-center overflow-hidden px-6">
      <div aria-hidden className="absolute inset-0 bg-grid opacity-30 mask-radial" />
      <div aria-hidden className="absolute left-1/2 top-1/2 h-[480px] w-[480px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet/15 blur-[120px]" />
      <div className="relative text-center">
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-cyan">Error 404 · out of distribution</p>
        <h1 className="mt-5 text-[clamp(3rem,10vw,7rem)] font-medium leading-none tracking-[-0.05em] text-fg">
          No signal <span className="font-serif font-normal italic text-gradient">here.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-md text-muted">This page isn&apos;t in the training data. Let&apos;s get you back to something real.</p>
        <Link
          href="/"
          className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-fg px-6 text-sm font-medium text-ink-950"
        >
          <ArrowLeft size={16} aria-hidden /> Back to the portfolio
        </Link>
      </div>
    </main>
  );
}
