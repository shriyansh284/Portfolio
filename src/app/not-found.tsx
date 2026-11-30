import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main id="main" className="flex min-h-[100svh] items-center justify-center px-6">
      <div className="text-center">
        <p className="font-mono text-sm text-muted">404</p>
        <h1 className="mt-4 text-[clamp(2.25rem,6vw,3.75rem)] font-medium leading-tight tracking-[-0.02em] text-fg">
          Page not found
        </h1>
        <p className="mx-auto mt-4 max-w-md text-muted">
          The link may be broken, or the page may have moved.
        </p>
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
