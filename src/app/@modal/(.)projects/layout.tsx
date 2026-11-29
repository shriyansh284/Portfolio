import { ProjectModal } from "@/components/projects/ProjectModal";

/** Persists across case studies so "next project" swaps content without replaying the modal entrance. */
export default function ModalLayout({ children }: { children: React.ReactNode }) {
  return <ProjectModal>{children}</ProjectModal>;
}
