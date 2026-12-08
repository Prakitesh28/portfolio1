import { redirect } from "next/navigation";
import { getProjectBySlug } from "@/lib/data";

interface ProjectRedirectPageProps {
  params: Promise<{ slug: string }>;
}

export default async function ProjectRedirectPage({
  params,
}: ProjectRedirectPageProps) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  redirect(`/#${project ? project.slug : slug}`);
}
