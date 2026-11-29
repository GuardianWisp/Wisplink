import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProject, getAllProjects, splitSections } from "@/lib/projects";
import ProjectPageContent from "@/components/ProjectPageContent";
import MdxContent from "@/components/MdxContent";
import { projectJsonLd } from "@/lib/structured-data";

type Props = { params: { slug: string } };

export function generateStaticParams() {
  return getAllProjects().map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const project = getProject(params.slug);
  if (!project) return {};
  return {
    title: project.title,
    description: project.summary,
    openGraph: {
      title: `${project.title} — Wisplink`,
      description: project.summary,
    },
  };
}

export default function ProjectPage({ params }: Props) {
  const project = getProject(params.slug);
  if (!project) notFound();

  const projects = getAllProjects();
  const currentIndex = projects.findIndex((p) => p.slug === project.slug);
  const next = projects[(currentIndex + 1) % projects.length] ?? projects[0]!;

  const sections = splitSections(project.content).map((section) => ({
    title: section.title,
    body: <MdxContent source={section.body} large />,
  }));
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(projectJsonLd(project)) }}
      />
      <ProjectPageContent
        project={project}
        next={next}
        position={currentIndex + 1}
        total={projects.length}
        sections={sections}
      />
    </>
  );
}
