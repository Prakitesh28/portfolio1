import snapshotFallbackJson from "../../data/github.snapshot.json";
import editorialJson from "../../data/editorial.json";
import type {
  ContributionDay,
  EditorialData,
  GitHubRepoItem,
  GitHubSnapshot,
} from "@/types/portfolio";

const USERNAME = "Prakitesh28";

const EXCLUDED_REPOS = new Set([
  "prakitesh28",
  "deepfake_detection1",
  "assignment-1",
  "projects",
  "flask-webscrap-types",
  "portfolio",
  "dfd",
  "deepfake_detection",
  "fitness-",
  "ai-resume-analyser",
]);

interface RestUser {
  login: string;
  name: string | null;
  bio: string | null;
  public_repos: number;
  followers: number;
  following: number;
  created_at: string;
}

interface RestRepo {
  name: string;
  full_name: string;
  html_url: string;
  homepage: string | null;
  description: string | null;
  language: string | null;
  languages_url: string;
  stargazers_count: number;
  forks_count: number;
  topics?: string[];
  pushed_at: string;
  fork: boolean;
  size: number;
}

function getFallbackSnapshot(): GitHubSnapshot {
  return {
    ...(snapshotFallbackJson as unknown as GitHubSnapshot),
    source: "snapshot-fallback",
  };
}

function buildHeaders(token?: string): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "prakitesh-portfolio-isr",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

function extractFirstMeaningfulParagraph(markdown: string): string | null {
  if (!markdown) return null;
  const cleaned = markdown
    .replace(/```[\s\S]*?```/g, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/\[!\[[^\]]*\]\([^)]*\)\]\([^)]*\)/g, "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "");

  const blocks = cleaned
    .split(/\r?\n\s*\r?\n/)
    .map((b) =>
      b
        .replace(/^#+\s+.*$/gm, "")
        .replace(/^[-*>|]\s*/gm, "")
        .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
        .replace(/[`*_~]/g, "")
        .replace(/\s+/g, " ")
        .trim()
    )
    .filter((b) => b.length >= 40 && !/^https?:\/\//i.test(b));

  if (blocks.length === 0) return null;
  const first = blocks[0];
  return first.length > 260 ? `${first.slice(0, 257).trimEnd()}...` : first;
}

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&middot;/g, "·");
}

function parseAttributes(tagStr: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const attrRe = /([a-zA-Z0-9_-]+)=["']([^"']*)["']/g;
  let m: RegExpExecArray | null;
  while ((m = attrRe.exec(tagStr)) !== null) {
    attrs[m[1]] = decodeHtmlEntities(m[2]);
  }
  return attrs;
}

async function fetchLiveContributions(): Promise<GitHubSnapshot["contributions"] | null> {
  try {
    const res = await fetch(`https://github.com/users/${USERNAME}/contributions`, {
      headers: { "User-Agent": "prakitesh-portfolio-isr" },
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const html = await res.text();

    const totalMatch = html.match(/([\d,]+)\s+contributions?\s+in\s+the\s+last\s+year/i);
    const totalParsed = totalMatch ? Number.parseInt(totalMatch[1].replace(/,/g, ""), 10) : 0;

    const tooltipMap = new Map<string, number>();
    const tooltipRe = /<tool-tip\b([^>]*)>([\s\S]*?)<\/tool-tip>/gi;
    let tm: RegExpExecArray | null;
    while ((tm = tooltipRe.exec(html)) !== null) {
      const attrs = parseAttributes(tm[1]);
      const targetId = attrs.for;
      if (!targetId) continue;
      const text = tm[2].replace(/<[^>]+>/g, "").trim();
      if (/no contributions/i.test(text)) {
        tooltipMap.set(targetId, 0);
      } else {
        const countMatch = text.match(/(\d+)\s+contribution/i);
        tooltipMap.set(targetId, countMatch ? Number.parseInt(countMatch[1], 10) : 0);
      }
    }

    const days: ContributionDay[] = [];
    const tdRe = /<td\b([^>]*data-date=[^>]*)>/gi;
    let dm: RegExpExecArray | null;
    while ((dm = tdRe.exec(html)) !== null) {
      const attrs = parseAttributes(dm[1]);
      const date = attrs["data-date"];
      const levelRaw = Number.parseInt(attrs["data-level"] ?? "0", 10);
      if (!date) continue;
      const id = attrs.id || "";
      const count = tooltipMap.get(id) ?? 0;
      const level = Math.max(
        0,
        Math.min(4, Number.isNaN(levelRaw) ? 0 : levelRaw)
      ) as ContributionDay["level"];
      days.push({ date, count, level });
    }

    if (days.length === 0) return null;
    days.sort((a, b) => a.date.localeCompare(b.date));
    const sumDays = days.reduce((acc, d) => acc + d.count, 0);

    return {
      totalLastYear: totalParsed || sumDays,
      days,
    };
  } catch {
    return null;
  }
}

async function fetchPinnedSet(token?: string): Promise<Set<string>> {
  if (!token) return new Set();
  try {
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        ...buildHeaders(token),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query: `query($login: String!) {
          user(login: $login) {
            pinnedItems(first: 6, types: REPOSITORY) {
              nodes { ... on Repository { name } }
            }
          }
        }`,
        variables: { login: USERNAME },
      }),
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return new Set();
    const json = (await res.json()) as {
      data?: { user?: { pinnedItems?: { nodes?: Array<{ name?: string }> } } };
    };
    const nodes = json.data?.user?.pinnedItems?.nodes;
    if (!Array.isArray(nodes)) return new Set();
    return new Set(nodes.map((n) => n.name).filter((n): n is string => Boolean(n)));
  } catch {
    return new Set();
  }
}

function computeSelectionScore(input: {
  isPinned: boolean;
  homepage: string | null;
  readmeLength: number;
  pushedAt: string;
  size: number;
}): number {
  let score = 0;
  if (input.isPinned) score += 1000;
  if (input.homepage && /^https?:\/\//i.test(input.homepage)) score += 200;
  if (input.readmeLength >= 200) score += 120;
  if (input.readmeLength >= 1000) score += 60;
  if (input.size > 50) score += 50;
  if (input.size > 200) score += 30;
  const ageDays = Math.max(0, (Date.now() - Date.parse(input.pushedAt || "0")) / 86400000);
  score += Math.max(0, Math.round(120 - Math.min(120, ageDays * 0.4)));
  return score;
}

export async function getGitHubSnapshot(): Promise<GitHubSnapshot> {
  const fallback = getFallbackSnapshot();
  const token = process.env.GITHUB_TOKEN?.trim() || undefined;
  const headers = buildHeaders(token);

  try {
    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${USERNAME}`, {
        headers,
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(8000),
      }),
      fetch(`https://api.github.com/users/${USERNAME}/repos?per_page=100&sort=pushed`, {
        headers,
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(8000),
      }),
    ]);

    if (!userRes.ok || !reposRes.ok) {
      // Refresh contributions if reachable even when REST API is rate-limited
      const liveContributions = await fetchLiveContributions();
      return {
        ...fallback,
        contributions: liveContributions ?? fallback.contributions,
      };
    }

    const user = (await userRes.json()) as RestUser;
    const rawRepos = (await reposRes.json()) as RestRepo[];
    if (!Array.isArray(rawRepos) || rawRepos.length === 0) {
      return fallback;
    }

    const [pinnedSet, liveContributions] = await Promise.all([
      fetchPinnedSet(token),
      fetchLiveContributions(),
    ]);

    const nonForkRepos = rawRepos.filter((r) => !r.fork);
    const candidates = nonForkRepos.filter((r) => {
      if (r.size === 0) return false;
      if (r.name.toLowerCase() === USERNAME.toLowerCase()) return false;
      if (EXCLUDED_REPOS.has(r.name.toLowerCase())) return false;
      return true;
    });

    const cachedByName = new Map<string, GitHubRepoItem>(
      fallback.featuredRepos.map((item) => [item.name, item])
    );

    const enriched: GitHubRepoItem[] = await Promise.all(
      candidates.map(async (repo) => {
        const cached = cachedByName.get(repo.name);

        let languages: Record<string, number> = {};
        try {
          const langRes = await fetch(repo.languages_url, {
            headers,
            next: { revalidate: 3600 },
            signal: AbortSignal.timeout(8000),
          });
          if (langRes.ok) {
            languages = (await langRes.json()) as Record<string, number>;
          }
        } catch {
          // fallback below
        }
        if (Object.keys(languages).length === 0) {
          languages =
            cached?.languages ??
            (repo.language ? { [repo.language]: Math.max(1000, repo.size * 100) } : {});
        }

        let readmeText = "";
        try {
          const rmRes = await fetch(
            `https://api.github.com/repos/${USERNAME}/${repo.name}/readme`,
            {
              headers,
              next: { revalidate: 3600 },
              signal: AbortSignal.timeout(8000),
            }
          );
          if (rmRes.ok) {
            const rmJson = (await rmRes.json()) as { content?: string };
            if (rmJson.content) {
              readmeText = Buffer.from(rmJson.content, "base64").toString("utf8");
            }
          }
        } catch {
          // fallback below
        }
        const readmeExcerpt =
          extractFirstMeaningfulParagraph(readmeText) ?? cached?.readmeExcerpt ?? null;

        let latestCommit: GitHubRepoItem["latestCommit"] = null;
        try {
          const cRes = await fetch(
            `https://api.github.com/repos/${USERNAME}/${repo.name}/commits?per_page=1`,
            {
              headers,
              next: { revalidate: 3600 },
              signal: AbortSignal.timeout(8000),
            }
          );
          if (cRes.ok) {
            const commits = (await cRes.json()) as Array<{
              sha: string;
              html_url: string;
              commit?: { message?: string; author?: { date?: string } };
            }>;
            if (Array.isArray(commits) && commits[0]) {
              latestCommit = {
                sha: commits[0].sha.slice(0, 7),
                message: (commits[0].commit?.message ?? "").split(/\r?\n/)[0],
                date: commits[0].commit?.author?.date ?? repo.pushed_at,
                url: commits[0].html_url,
              };
            }
          }
        } catch {
          // fallback below
        }
        if (!latestCommit) {
          latestCommit = cached?.latestCommit ?? null;
        }

        const rawHomepage = repo.homepage?.trim() || cached?.homepage || null;
        const homepage = rawHomepage && rawHomepage.length > 0 ? rawHomepage : null;
        const isPinned = pinnedSet.has(repo.name) || Boolean(cached?.isPinned);
        const selectionScore = computeSelectionScore({
          isPinned,
          homepage,
          readmeLength: readmeText.length > 0 ? readmeText.length : readmeExcerpt ? 250 : 0,
          pushedAt: repo.pushed_at,
          size: repo.size,
        });

        return {
          name: repo.name,
          fullName: repo.full_name,
          htmlUrl: repo.html_url,
          homepage,
          description: repo.description ?? cached?.description ?? null,
          readmeExcerpt,
          primaryLanguage: repo.language ?? cached?.primaryLanguage ?? null,
          languages,
          stars: repo.stargazers_count,
          forks: repo.forks_count,
          topics: Array.isArray(repo.topics) ? repo.topics : [],
          pushedAt: repo.pushed_at,
          latestCommit,
          isPinned,
          selectionScore,
        };
      })
    );

    enriched.sort((a, b) => {
      if (b.selectionScore !== a.selectionScore) return b.selectionScore - a.selectionScore;
      return Date.parse(b.pushedAt) - Date.parse(a.pushedAt);
    });

    const featuredRepos =
      enriched.length >= 6 ? enriched.slice(0, 6) : fallback.featuredRepos;

    // Aggregate top languages across non-fork repos using fetched or cached breakdowns
    const langBytes = new Map<string, number>();
    const langRepoCounts = new Map<string, number>();
    const enrichedByName = new Map(enriched.map((r) => [r.name, r]));

    await Promise.all(
      nonForkRepos
        .filter((r) => r.size > 0 && r.name.toLowerCase() !== USERNAME.toLowerCase())
        .map(async (repo) => {
          const item = enrichedByName.get(repo.name);
          let langs: Record<string, number> = item?.languages ?? {};
          if (Object.keys(langs).length === 0) {
            try {
              const res = await fetch(repo.languages_url, {
                headers,
                next: { revalidate: 3600 },
                signal: AbortSignal.timeout(8000),
              });
              if (res.ok) {
                langs = (await res.json()) as Record<string, number>;
              }
            } catch {
              // fallback to primary language
            }
          }
          if (Object.keys(langs).length === 0 && repo.language) {
            langs = { [repo.language]: Math.max(1000, repo.size * 100) };
          }
          for (const [lang, bytes] of Object.entries(langs)) {
            langBytes.set(lang, (langBytes.get(lang) ?? 0) + Number(bytes || 0));
            langRepoCounts.set(lang, (langRepoCounts.get(lang) ?? 0) + 1);
          }
        })
    );

    const totalBytes = Array.from(langBytes.values()).reduce((a, b) => a + b, 0);
    const topLanguages =
      totalBytes > 0
        ? Array.from(langBytes.entries())
            .map(([name, bytes]) => ({
              name,
              bytes,
              percentage: Number(((bytes / totalBytes) * 100).toFixed(1)),
              repoCount: langRepoCounts.get(name) ?? 1,
            }))
            .sort((a, b) => b.bytes - a.bytes)
            .slice(0, 6)
        : fallback.topLanguages;

    const latestCommitCandidate = enriched
      .filter((r) => r.latestCommit !== null)
      .sort(
        (a, b) =>
          Date.parse(b.latestCommit!.date) - Date.parse(a.latestCommit!.date)
      )[0];

    const latestCommit = latestCommitCandidate?.latestCommit
      ? {
          repo: latestCommitCandidate.name,
          sha: latestCommitCandidate.latestCommit.sha,
          message: latestCommitCandidate.latestCommit.message,
          date: latestCommitCandidate.latestCommit.date,
          url: latestCommitCandidate.latestCommit.url,
        }
      : fallback.latestCommit;

    const editorialTitles = new Map<string, string>(
      ((editorialJson as EditorialData).projects || []).map((p) => [
        p.repoName,
        p.displayTitle,
      ])
    );

    const nowBuilding = [...featuredRepos]
      .sort((a, b) => Date.parse(b.pushedAt) - Date.parse(a.pushedAt))
      .slice(0, 3)
      .map((r) => ({
        title: editorialTitles.get(r.name) ?? r.name,
        repo: r.name,
        detail:
          r.latestCommit?.message ||
          r.description ||
          `Updated ${r.pushedAt.slice(0, 10)}`,
      }));

    return {
      fetchedAt: new Date().toISOString(),
      source: "live-api",
      user: {
        login: user.login || USERNAME,
        name: user.name || "Prakitesh Bakshi",
        bio: user.bio,
        publicRepos: user.public_repos ?? nonForkRepos.length,
        followers: user.followers ?? 0,
        following: user.following ?? 0,
        createdAt: user.created_at || fallback.user.createdAt,
      },
      featuredRepos,
      allNonForkReposCount: nonForkRepos.length,
      topLanguages,
      latestCommit,
      contributions: liveContributions ?? fallback.contributions,
      nowBuilding: nowBuilding.length > 0 ? nowBuilding : fallback.nowBuilding,
    };
  } catch {
    return fallback;
  }
}
