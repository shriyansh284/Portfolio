import { About } from "@/components/about/About";
import { Analytics } from "@/components/analytics/Analytics";
import { Contact } from "@/components/contact/Contact";
import { Education } from "@/components/education/Education";
import { Experience } from "@/components/experience/Experience";
import { Hero } from "@/components/hero/Hero";
import { Lab } from "@/components/lab/Lab";
import { Footer } from "@/components/layout/Footer";
import { Loader } from "@/components/layout/Loader";
import { Navbar } from "@/components/layout/Navbar";
import { Projects } from "@/components/projects/Projects";
import { Skills } from "@/components/skills/Skills";

export default function Home() {
  return (
    <>
      <Loader />
      <Navbar />
      {/* overflow-x: clip on a non-root element: decorative glows can't widen the mobile layout viewport */}
      <main id="main" className="overflow-x-clip">
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Lab />
        <Analytics />
        <Experience />
        <Education />
        <Contact />
      </main>
      <Footer year={new Date().getFullYear()} />
    </>
  );
}
