import { notFound } from "next/navigation";
import { getProject, projects } from "@/content/projects";
import { CaseStudy } from "@/components/projects/CaseStudy";

type Params = Promise<{ slug: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

/** Soft navigation from the homepage lands here: the case study opens as a modal. */
export default async function InterceptedProject({ params }: { params: Params }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  return <CaseStudy project={project} variant="modal" />;
}
