import profileJson from "../../data/profile.json";
import editorialJson from "../../data/editorial.json";
import type {
  EditorialData,
  EditorialProjectCaseStudy,
  ProfileData,
} from "@/types/portfolio";

export function getSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.trim()}`
      : "") ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL.trim()}` : "") ||
    "http://localhost:3000";

  const normalized = raw.replace(/\/+$/, "");
  try {
    new URL(normalized);
    return normalized;
  } catch {
    return "http://localhost:3000";
  }
}

export function getProfile(): ProfileData {
  return profileJson as ProfileData;
}

export function getEditorial(): EditorialData {
  return editorialJson as EditorialData;
}

export function getProjectBySlug(slug: string): EditorialProjectCaseStudy | undefined {
  const editorial = getEditorial();
  const needle = slug.toLowerCase();
  return editorial.projects.find(
    (project) =>
      project.slug.toLowerCase() === needle ||
      project.repoName.toLowerCase() === needle
  );
}
