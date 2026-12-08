import editorialJson from "../../data/editorial.json";
import profileJson from "../../data/profile.json";

export interface ProfileData {
  name: string;
  headline: string;
  contact: {
    email: string;
    githubUrl: string;
    linkedinUrl: string;
    leetcodeUrl: string;
  };
  about: {
    summary: string;
  };
  education: Array<{
    institution: string;
    degree: string;
    period: string;
    score?: string;
  }>;
  certifications: Array<{
    title: string;
    issuer: string | null;
    year: string | null;
    status: string;
  }>;
  skills: {
    languages: string[];
    aiMl: string[];
    web: string[];
    tools: string[];
  };
}

export interface ProjectItem {
  slug: string;
  repoName: string;
  displayTitle: string;
  deck: string;
  liveUrl: string | null;
  repoUrl: string;
  stack: string[];
}

export interface EditorialData {
  projects: ProjectItem[];
}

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

export function getProjectBySlug(slug: string): ProjectItem | undefined {
  const needle = slug.toLowerCase();
  return getEditorial().projects.find(
    (p) => p.slug.toLowerCase() === needle || p.repoName.toLowerCase() === needle
  );
}
