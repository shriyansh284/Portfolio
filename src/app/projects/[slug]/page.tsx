import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject, projects } from "@/content/projects";
import { profile } from "@/content/profile";
import { CaseStudy } from "@/components/projects/CaseStudy";
import { Footer } from "@/components/layout/Footer";
import { Avatar } from "@/components/ui/Avatar";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

type Params = Promise<{ slug: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  return {
    title: project.title,
    description: project.tagline,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: {
      type: "article",
      url: `/projects/${project.slug}`,
      title: `${project.title} · ${profile.name}`,
      description: project.tagline,
    },
  };
}

export default async function ProjectPage({ params }: { params: Params }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-ink-950/75 backdrop-blur-xl">
        <div className="container-x flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-3" aria-label={`${profile.name}, home`}>
            <Avatar size={34} preload />
            <span className="hidden text-sm font-medium text-fg sm:block">{profile.name}</span>
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link
              href="/#projects"
              className="inline-flex h-10 items-center gap-2 rounded-full border border-line-strong bg-tint/[0.03] px-4 text-sm text-fg transition-colors hover:bg-tint/[0.07]"
            >
              <ArrowLeft size={15} aria-hidden /> All projects
            </Link>
          </div>
        </div>
      </header>
      <main id="main" className="container-x py-6 sm:py-10">
        <div className="overflow-hidden rounded-[28px] border border-line bg-ink-900/60">
          <CaseStudy project={project} variant="page" />
        </div>
      </main>
      <Footer year={new Date().getFullYear()} minimal />
    </>
  );
}
