import { redirect } from "next/navigation";
import { getProjectBySlug } from "@/lib/portfolio";

interface ProjectRedirectPageProps {
  params: Promise<{ slug: string }>;
}

export default async function ProjectRedirectPage({
  params,
}: ProjectRedirectPageProps) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  const targetId = project ? project.slug : slug;
  redirect(`/#${targetId}`);
}
