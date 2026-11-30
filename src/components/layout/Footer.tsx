"use client";

import { ArrowUp } from "lucide-react";
import Link from "next/link";
import { navItems } from "@/content/nav";
import { profile } from "@/content/profile";
import { useScrollTo } from "@/components/providers/SmoothScroll";
import { Avatar } from "@/components/ui/Avatar";
import { GithubIcon, LinkedinIcon } from "@/components/ui/BrandIcons";
import { useClock } from "@/lib/hooks";
import { SocialLink } from "./Navbar";

/** `year` comes from the server so the prerendered HTML and the browser always agree. */
export function Footer({ year, minimal = false }: { year: number; minimal?: boolean }) {
  const scrollTo = useScrollTo();
  const time = useClock(profile.timezone);

  return (
    <footer className="relative border-t border-line">
      <div className="container-x py-12">
        {!minimal ? (
          <div className="grid gap-10 pb-10 md:grid-cols-[1.4fr_1fr_auto]">
            <div>
              <div className="flex items-center gap-3">
                <Avatar size={40} />
                <div>
                  <p className="text-sm font-medium text-fg">{profile.name}</p>
                  <p className="text-xs text-subtle">AI/ML Engineer · Data Analyst</p>
                </div>
              </div>
              <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted">{profile.manifesto}</p>
            </div>
            <nav aria-label="Footer">
              <ul className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
                {navItems.map((n) => (
                  <li key={n.id}>
                    <a
                      href={`#${n.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        scrollTo(n.id);
                      }}
                      className="text-muted transition-colors hover:text-fg"
                    >
                      {n.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="flex items-start gap-3 md:justify-end">
              <SocialLink href={profile.links.github} label="GitHub" className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line text-muted hover:border-line-strong">
                <GithubIcon size={16} />
              </SocialLink>
              <SocialLink href={profile.links.linkedin} label="LinkedIn" className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line text-muted hover:border-line-strong">
                <LinkedinIcon size={15} />
              </SocialLink>
              <button
                type="button"
                onClick={() => scrollTo(0)}
                aria-label="Back to top"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-line-strong hover:text-fg"
              >
                <ArrowUp size={16} />
              </button>
            </div>
          </div>
        ) : null}
        <div className="flex flex-col gap-3 border-t border-line pt-6 text-xs text-subtle sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {profile.name}. Built with Next.js, Three.js and GSAP.
          </p>
          <p className="font-mono">
            {profile.location}
            {time ? ` · ${time} IST` : ""}
            {minimal ? (
              <>
                {" · "}
                <Link href="/" className="text-muted hover:text-fg">
                  Home
                </Link>
              </>
            ) : null}
          </p>
        </div>
      </div>
    </footer>
  );
}
