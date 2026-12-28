import type { Metadata } from "next";
import { ProjectView } from "@/components/ProjectView";
import { getProjectDetail, projectDetails } from "@/data/projectDetails";

type ProjectPageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projectDetails.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectDetail(slug, "en");
  return {
    title: project?.title,
    description: project?.summary,
    alternates: { canonical: `/en/projects/${slug}`, languages: { fr: `/projects/${slug}`, en: `/en/projects/${slug}` } },
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  return <ProjectView slug={(await params).slug} lang="en" />;
}
