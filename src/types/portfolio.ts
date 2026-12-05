export interface ProfileData {
  name: string;
  mastheadName: string;
  headline: string;
  roleTagline: string;
  location: {
    display: string;
    region: string;
  };
  contact: {
    email: string;
    githubUrl: string;
    githubUsername: string;
    linkedinUrl: string;
    leetcodeHandle: string;
    leetcodeUrl: string;
  };
  about: {
    summary: string;
    voiceQuote: string;
    interview: Array<{
      id: string;
      question: string;
      answer: string;
    }>;
  };
  education: Array<{
    institution: string;
    degree: string;
    period: string;
    score?: string;
    notes?: string;
  }>;
  experience: Array<{
    organization: string;
    role: string;
    period: string | null;
    tracks?: string[];
    bullets: string[];
  }>;
  certifications: Array<{
    title: string;
    issuer: string;
    year: string | null;
    status: "completed" | "awaited";
    source: string;
  }>;
  skills: {
    languages: string[];
    aiMl: string[];
    web: string[];
    tools: string[];
  };
}

export interface EditorialProjectCaseStudy {
  slug: string;
  repoName: string;
  issueNumber: string;
  displayTitle: string;
  coverLine: string;
  deck: string;
  liveUrl: string | null;
  repoUrl: string;
  extraLinks?: Array<{ label: string; url: string }>;
  stack: string[];
  problem: string;
  whatIBuilt: string[];
  whatILearned: string;
  verifiedSource: string;
}

export interface EditorialData {
  issueNumber: string;
  issueDateLabel: string;
  mastheadKicker: string;
  coverHeadline: string;
  coverDeck: string;
  sidePanelLine: string;
  rotatingBadgeText: string;
  projects: EditorialProjectCaseStudy[];
}

export interface GitHubRepoItem {
  name: string;
  fullName: string;
  htmlUrl: string;
  homepage: string | null;
  description: string | null;
  readmeExcerpt: string | null;
  primaryLanguage: string | null;
  languages: Record<string, number>;
  stars: number;
  forks: number;
  topics: string[];
  pushedAt: string;
  latestCommit: {
    sha: string;
    message: string;
    date: string;
    url: string;
  } | null;
  isPinned: boolean;
  selectionScore: number;
}

export interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface GitHubSnapshot {
  fetchedAt: string;
  source: "live-api" | "snapshot-fallback";
  user: {
    login: string;
    name: string;
    bio: string | null;
    publicRepos: number;
    followers: number;
    following: number;
    createdAt: string;
  };
  featuredRepos: GitHubRepoItem[];
  allNonForkReposCount: number;
  topLanguages: Array<{
    name: string;
    bytes: number;
    percentage: number;
    repoCount: number;
  }>;
  latestCommit: {
    repo: string;
    sha: string;
    message: string;
    date: string;
    url: string;
  } | null;
  contributions: {
    totalLastYear: number;
    days: ContributionDay[];
  };
  nowBuilding: Array<{
    title: string;
    repo: string;
    detail: string;
  }>;
}
