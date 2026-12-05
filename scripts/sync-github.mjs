import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const SNAPSHOT_PATH = path.join(ROOT_DIR, "data", "github.snapshot.json");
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

function loadLocalEnvToken() {
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN.trim();
  const envLocalPath = path.join(ROOT_DIR, ".env.local");
  if (!fs.existsSync(envLocalPath)) return "";
  const content = fs.readFileSync(envLocalPath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    if (key === "GITHUB_TOKEN") {
      return trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
    }
  }
  return "";
}

function readExistingSnapshot() {
  try {
    if (!fs.existsSync(SNAPSHOT_PATH)) return null;
    const parsed = JSON.parse(fs.readFileSync(SNAPSHOT_PATH, "utf8"));
    if (
      parsed &&
      Array.isArray(parsed.featuredRepos) &&
      parsed.featuredRepos.length > 0
    ) {
      return parsed;
    }
  } catch {
    return null;
  }
  return null;
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 10000) {
  const res = await fetch(url, {
    ...options,
    signal: AbortSignal.timeout(timeoutMs),
  });
  return res;
}

function buildGitHubHeaders(token) {
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "prakitesh-portfolio-sync",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

function extractFirstMeaningfulParagraph(markdown) {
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

function decodeHtmlEntities(str) {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&middot;/g, "·");
}

function parseAttributes(tagStr) {
  const attrs = {};
  const attrRe = /([a-zA-Z0-9_-]+)=["']([^"']*)["']/g;
  let m;
  while ((m = attrRe.exec(tagStr)) !== null) {
    attrs[m[1]] = decodeHtmlEntities(m[2]);
  }
  return attrs;
}

async function fetchContributions() {
  const res = await fetchWithTimeout(
    `https://github.com/users/${USERNAME}/contributions`,
    { headers: { "User-Agent": "prakitesh-portfolio-sync" } },
    10000
  );
  if (!res.ok) {
    throw new Error(`Contributions fetch failed: HTTP ${res.status}`);
  }
  const html = await res.text();

  const totalMatch = html.match(/([\d,]+)\s+contributions?\s+in\s+the\s+last\s+year/i);
  const totalParsed = totalMatch ? Number.parseInt(totalMatch[1].replace(/,/g, ""), 10) : 0;

  const tooltipMap = new Map();
  const tooltipRe = /<tool-tip\b([^>]*)>([\s\S]*?)<\/tool-tip>/gi;
  let tm;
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

  const days = [];
  const tdRe = /<td\b([^>]*data-date=[^>]*)>/gi;
  let dm;
  while ((dm = tdRe.exec(html)) !== null) {
    const attrs = parseAttributes(dm[1]);
    const date = attrs["data-date"];
    const levelRaw = Number.parseInt(attrs["data-level"] ?? "0", 10);
    if (!date) continue;
    const id = attrs.id || "";
    const count = tooltipMap.has(id) ? tooltipMap.get(id) : 0;
    const level = Math.max(0, Math.min(4, Number.isNaN(levelRaw) ? 0 : levelRaw));
    days.push({ date, count, level });
  }

  days.sort((a, b) => a.date.localeCompare(b.date));
  const sumDays = days.reduce((acc, d) => acc + d.count, 0);

  return {
    totalLastYear: totalParsed || sumDays,
    days,
  };
}

async function fetchPinnedFromGraphQL(token) {
  if (!token) return null;
  try {
    const res = await fetchWithTimeout("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        ...buildGitHubHeaders(token),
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
    });
    if (!res.ok) return null;
    const json = await res.json();
    const nodes = json?.data?.user?.pinnedItems?.nodes;
    if (!Array.isArray(nodes)) return null;
    return new Set(nodes.map((n) => n.name).filter(Boolean));
  } catch {
    return null;
  }
}

async function fetchPinnedFromHtml() {
  try {
    const res = await fetchWithTimeout(`https://github.com/${USERNAME}`, {
      headers: { "User-Agent": "prakitesh-portfolio-sync" },
    });
    if (!res.ok) return new Set();
    const html = await res.text();
    const pinned = new Set();
    const sectionMatch = html.match(/Pinned[\s\S]*?<\/ol>/i);
    if (sectionMatch) {
      const linkRe = new RegExp(`href="/${USERNAME}/([^/"]+)"`, "g");
      let m;
      while ((m = linkRe.exec(sectionMatch[0])) !== null) {
        pinned.add(m[1]);
      }
    }
    return pinned;
  } catch {
    return new Set();
  }
}

async function fetchRawReadme(repoName, defaultBranch = "main") {
  const branches = Array.from(new Set([defaultBranch, "main", "master"].filter(Boolean)));
  for (const branch of branches) {
    for (const file of ["README.md", "readme.md", "Readme.md"]) {
      try {
        const res = await fetchWithTimeout(
          `https://raw.githubusercontent.com/${USERNAME}/${repoName}/${branch}/${file}`,
          { headers: { "User-Agent": "prakitesh-portfolio-sync" } },
          6000
        );
        if (res.ok) {
          return await res.text();
        }
      } catch {
        // continue
      }
    }
  }
  return "";
}

async function fetchRepoHtmlMeta(repoName) {
  try {
    const res = await fetchWithTimeout(`https://github.com/${USERNAME}/${repoName}`, {
      headers: { "User-Agent": "prakitesh-portfolio-sync" },
    });
    if (!res.ok) return null;
    const html = await res.text();

    let homepage = null;
    let topics = [];
    let stars = 0;
    let forks = 0;

    const aboutIdx = html.indexOf('"sidebarAboutData":');
    if (aboutIdx !== -1) {
      const slice = html.slice(aboutIdx + '"sidebarAboutData":'.length, aboutIdx + 4000);
      const webMatch = slice.match(/"website":"(https?:\/\/[^"]+)"/);
      if (webMatch) homepage = decodeHtmlEntities(webMatch[1]);
      const starMatch = slice.match(/"stargazerCount":(\d+)/);
      if (starMatch) stars = Number.parseInt(starMatch[1], 10);
      const forkMatch = slice.match(/"forksCount":(\d+)/);
      if (forkMatch) forks = Number.parseInt(forkMatch[1], 10);
      const topicsMatch = slice.match(/"topics":(\[[^\]]*\])/);
      if (topicsMatch) {
        try {
          topics = JSON.parse(topicsMatch[1]);
        } catch {
          // ignore
        }
      }
    }

    const langMap = {};
    const langRe =
      /<span class="color-fg-default text-bold mr-1">([^<]+)<\/span>\s*<span>([\d.]+)%<\/span>/gi;
    let lm;
    while ((lm = langRe.exec(html)) !== null) {
      langMap[decodeHtmlEntities(lm[1].trim())] = Math.round(Number.parseFloat(lm[2]) * 100);
    }

    return {
      homepage,
      topics,
      stars,
      forks,
      languages: langMap,
    };
  } catch {
    return null;
  }
}

async function fetchRepoLatestCommitAtom(repoName) {
  try {
    const res = await fetchWithTimeout(
      `https://github.com/${USERNAME}/${repoName}/commits.atom`,
      { headers: { "User-Agent": "prakitesh-portfolio-sync" } },
      8000
    );
    if (!res.ok) return null;
    const xml = await res.text();
    const entryMatch = xml.match(/<entry>([\s\S]*?)<\/entry>/i);
    if (!entryMatch) return null;
    const entry = entryMatch[1];
    const linkMatch = entry.match(/<link[^>]*href="([^"]+)"/i);
    const titleMatch = entry.match(/<title>([\s\S]*?)<\/title>/i);
    const updatedMatch = entry.match(/<updated>([^<]+)<\/updated>/i);
    const shaMatch = (linkMatch?.[1] || "").match(/\/commit\/([0-9a-f]{7,40})/i);
    if (!shaMatch) return null;
    return {
      sha: shaMatch[1].slice(0, 7),
      message: decodeHtmlEntities((titleMatch?.[1] || "").replace(/\s+/g, " ").trim()),
      date: (updatedMatch?.[1] || "").trim(),
      url: linkMatch?.[1] || `https://github.com/${USERNAME}/${repoName}/commit/${shaMatch[1]}`,
    };
  } catch {
    return null;
  }
}

async function fetchViaRestApi(token) {
  const headers = buildGitHubHeaders(token);
  const [userRes, reposRes] = await Promise.all([
    fetchWithTimeout(`https://api.github.com/users/${USERNAME}`, { headers }),
    fetchWithTimeout(
      `https://api.github.com/users/${USERNAME}/repos?per_page=100&sort=pushed`,
      { headers }
    ),
  ]);

  if (!userRes.ok || !reposRes.ok) {
    throw new Error(`REST API unavailable: user=${userRes.status}, repos=${reposRes.status}`);
  }

  const user = await userRes.json();
  const repos = await reposRes.json();
  return { user, repos };
}

async function fetchViaHtmlFallback() {
  const profileRes = await fetchWithTimeout(`https://github.com/${USERNAME}`, {
    headers: { "User-Agent": "prakitesh-portfolio-sync" },
  });
  const listRes = await fetchWithTimeout(
    `https://github.com/${USERNAME}?tab=repositories`,
    { headers: { "User-Agent": "prakitesh-portfolio-sync" } }
  );

  if (!profileRes.ok || !listRes.ok) {
    throw new Error(`HTML fallback failed: profile=${profileRes.status}, list=${listRes.status}`);
  }

  const profileHtml = await profileRes.text();
  const listHtml = await listRes.text();

  const nameMatch = profileHtml.match(/itemprop="name"[^>]*>\s*([^<]+?)\s*<\/span>/i);
  const bioMatch = profileHtml.match(/data-bio-text="([^"]*)"/i);
  const repoCountMatch = listHtml.match(
    /Repositories\s*<span[^>]*class="Counter"[^>]*>(\d+)<\/span>/i
  );

  const items = [];
  const liRe = /<li[^>]*itemprop="owns"[\s\S]*?<\/li>/gi;
  let m;
  while ((m = liRe.exec(listHtml)) !== null) {
    const block = m[0];
    const repoMatch = block.match(new RegExp(`href="/${USERNAME}/([^/"]+)"`));
    if (!repoMatch) continue;
    const name = repoMatch[1];
    const isFork = /Forked from/i.test(block);
    const descMatch = block.match(/itemprop="description"[^>]*>\s*([\s\S]*?)\s*<\/p>/i);
    const langMatch = block.match(/itemprop="programmingLanguage"[^>]*>([^<]+)<\/span>/i);
    const timeMatch = block.match(/<relative-time[^>]*datetime="([^"]+)"/i);
    items.push({
      name,
      full_name: `${USERNAME}/${name}`,
      html_url: `https://github.com/${USERNAME}/${name}`,
      homepage: null,
      description: descMatch ? decodeHtmlEntities(descMatch[1].replace(/\s+/g, " ").trim()) : null,
      language: langMatch ? decodeHtmlEntities(langMatch[1].trim()) : null,
      stargazers_count: 0,
      forks_count: 0,
      topics: [],
      pushed_at: timeMatch ? timeMatch[1] : new Date().toISOString(),
      default_branch: "main",
      fork: isFork,
      size: 100,
    });
  }

  return {
    user: {
      login: USERNAME,
      name: nameMatch ? decodeHtmlEntities(nameMatch[1].trim()) : "Prakitesh Bakshi",
      bio: bioMatch ? decodeHtmlEntities(bioMatch[1].trim()) : null,
      public_repos: repoCountMatch ? Number.parseInt(repoCountMatch[1], 10) : items.length,
      followers: 0,
      following: 0,
      created_at: "2024-01-01T00:00:00Z",
    },
    repos: items,
  };
}

function computeSelectionScore({ isPinned, homepage, readmeLength, pushedAt, size }) {
  let score = 0;
  if (isPinned) score += 1000;
  if (homepage && /^https?:\/\//i.test(homepage)) score += 200;
  if (readmeLength >= 200) score += 120;
  if (readmeLength >= 1000) score += 60;
  if (size > 50) score += 50;
  if (size > 200) score += 30;
  const ageDays = Math.max(0, (Date.now() - Date.parse(pushedAt || 0)) / 86400000);
  score += Math.max(0, Math.round(120 - Math.min(120, ageDays * 0.4)));
  return score;
}

async function run() {
  const token = loadLocalEnvToken();
  const existing = readExistingSnapshot();

  let user;
  let rawRepos;
  let usedFallbackMode = false;

  try {
    const rest = await fetchViaRestApi(token);
    user = rest.user;
    rawRepos = rest.repos;
  } catch (err) {
    console.warn(`[sync-github] REST failed (${err.message}); trying HTML fallback...`);
    usedFallbackMode = true;
    try {
      const htmlData = await fetchViaHtmlFallback();
      user = htmlData.user;
      rawRepos = htmlData.repos;
    } catch (htmlErr) {
      console.error(`[sync-github] HTML fallback failed: ${htmlErr.message}`);
      if (existing) {
        console.warn("[sync-github] Preserving existing valid data/github.snapshot.json.");
        return;
      }
      throw htmlErr;
    }
  }

  const pinnedSet =
    (await fetchPinnedFromGraphQL(token)) ?? (await fetchPinnedFromHtml());

  const contributions = await fetchContributions().catch((err) => {
    console.warn(`[sync-github] Contributions fetch failed: ${err.message}`);
    return existing?.contributions ?? { totalLastYear: 0, days: [] };
  });

  const nonForkRepos = rawRepos.filter((r) => !r.fork);
  const candidateRepos = nonForkRepos.filter((r) => {
    if (r.size === 0) return false;
    if (r.name.toLowerCase() === USERNAME.toLowerCase()) return false;
    if (EXCLUDED_REPOS.has(r.name.toLowerCase())) return false;
    return true;
  });

  const headers = buildGitHubHeaders(token);

  const enrichedCandidates = await Promise.all(
    candidateRepos.map(async (repo) => {
      const cachedRepo = existing?.featuredRepos?.find((f) => f.name === repo.name);
      const htmlMeta = usedFallbackMode ? await fetchRepoHtmlMeta(repo.name) : null;

      // Languages
      let languages = {};
      if (!usedFallbackMode) {
        try {
          const langRes = await fetchWithTimeout(repo.languages_url, { headers }, 8000);
          if (langRes.ok) {
            languages = await langRes.json();
          }
        } catch {
          // fallback below
        }
      }
      if (Object.keys(languages).length === 0) {
        if (htmlMeta?.languages && Object.keys(htmlMeta.languages).length > 0) {
          languages = htmlMeta.languages;
        } else if (cachedRepo?.languages) {
          languages = cachedRepo.languages;
        } else if (repo.language) {
          languages = { [repo.language]: Math.max(1000, (repo.size || 10) * 100) };
        }
      }

      // README
      let readmeText = "";
      if (!usedFallbackMode) {
        try {
          const rmRes = await fetchWithTimeout(
            `https://api.github.com/repos/${USERNAME}/${repo.name}/readme`,
            { headers },
            8000
          );
          if (rmRes.ok) {
            const rmJson = await rmRes.json();
            if (rmJson?.content) {
              readmeText = Buffer.from(rmJson.content, "base64").toString("utf8");
            }
          }
        } catch {
          // fallback to raw
        }
      }
      if (!readmeText) {
        readmeText = await fetchRawReadme(repo.name, repo.default_branch);
      }

      const readmeExcerpt =
        extractFirstMeaningfulParagraph(readmeText) ?? cachedRepo?.readmeExcerpt ?? null;

      // Latest commit
      let latestCommit = null;
      if (!usedFallbackMode) {
        try {
          const cRes = await fetchWithTimeout(
            `https://api.github.com/repos/${USERNAME}/${repo.name}/commits?per_page=1`,
            { headers },
            8000
          );
          if (cRes.ok) {
            const commits = await cRes.json();
            if (Array.isArray(commits) && commits[0]) {
              latestCommit = {
                sha: commits[0].sha.slice(0, 7),
                message: (commits[0].commit?.message || "").split(/\r?\n/)[0],
                date: commits[0].commit?.author?.date || repo.pushed_at,
                url: commits[0].html_url,
              };
            }
          }
        } catch {
          // fallback
        }
      }
      if (!latestCommit) {
        latestCommit = await fetchRepoLatestCommitAtom(repo.name);
      }
      if (!latestCommit && cachedRepo?.latestCommit) {
        latestCommit = cachedRepo.latestCommit;
      }

      const rawHomepage = repo.homepage || htmlMeta?.homepage || cachedRepo?.homepage || null;
      const homepage =
        rawHomepage && String(rawHomepage).trim() ? String(rawHomepage).trim() : null;
      const isPinned = pinnedSet.has(repo.name);
      const selectionScore = computeSelectionScore({
        isPinned,
        homepage,
        readmeLength: readmeText.length,
        pushedAt: repo.pushed_at,
        size: repo.size || 0,
      });

      return {
        name: repo.name,
        fullName: repo.full_name,
        htmlUrl: repo.html_url,
        homepage,
        description: repo.description || null,
        readmeExcerpt,
        primaryLanguage: repo.language || null,
        languages,
        stars: repo.stargazers_count || htmlMeta?.stars || 0,
        forks: repo.forks_count || htmlMeta?.forks || 0,
        topics:
          Array.isArray(repo.topics) && repo.topics.length > 0
            ? repo.topics
            : htmlMeta?.topics || [],
        pushedAt: repo.pushed_at,
        latestCommit,
        isPinned,
        selectionScore,
      };
    })
  );

  enrichedCandidates.sort((a, b) => {
    if (b.selectionScore !== a.selectionScore) return b.selectionScore - a.selectionScore;
    return Date.parse(b.pushedAt) - Date.parse(a.pushedAt);
  });

  const featuredRepos = enrichedCandidates.slice(0, 6);

  // Aggregate top languages across all non-fork repos (using enriched + quick language fetch)
  const langBytes = new Map();
  const langRepos = new Map();
  const repoLangPairs = await Promise.all(
    nonForkRepos
      .filter((r) => r.size > 0 && r.name.toLowerCase() !== USERNAME.toLowerCase())
      .map(async (repo) => {
        const already = enrichedCandidates.find((e) => e.name === repo.name);
        if (already && Object.keys(already.languages).length > 0) {
          return already.languages;
        }
        if (!usedFallbackMode) {
          try {
            const res = await fetchWithTimeout(repo.languages_url, { headers }, 6000);
            if (res.ok) return await res.json();
          } catch {
            // fallback
          }
        }
        return repo.language ? { [repo.language]: Math.max(1000, (repo.size || 10) * 100) } : {};
      })
  );

  for (const langs of repoLangPairs) {
    for (const [lang, bytes] of Object.entries(langs)) {
      langBytes.set(lang, (langBytes.get(lang) || 0) + Number(bytes || 0));
      langRepos.set(lang, (langRepos.get(lang) || 0) + 1);
    }
  }

  const totalBytes = Array.from(langBytes.values()).reduce((a, b) => a + b, 0) || 1;
  const topLanguages = Array.from(langBytes.entries())
    .map(([name, bytes]) => ({
      name,
      bytes,
      percentage: Number(((bytes / totalBytes) * 100).toFixed(1)),
      repoCount: langRepos.get(name) || 1,
    }))
    .sort((a, b) => b.bytes - a.bytes)
    .slice(0, 6);

  // Global latest commit across featured/active repos
  const withCommits = enrichedCandidates
    .filter((r) => r.latestCommit)
    .sort((a, b) => Date.parse(b.latestCommit.date) - Date.parse(a.latestCommit.date));

  const latestCommit = withCommits[0]
    ? {
        repo: withCommits[0].name,
        sha: withCommits[0].latestCommit.sha,
        message: withCommits[0].latestCommit.message,
        date: withCommits[0].latestCommit.date,
        url: withCommits[0].latestCommit.url,
      }
    : existing?.latestCommit ?? null;

  // Now Building: top 3 most recently pushed featured repos
  const editorialTitles = new Map();
  try {
    const edPath = path.join(ROOT_DIR, "data", "editorial.json");
    if (fs.existsSync(edPath)) {
      const ed = JSON.parse(fs.readFileSync(edPath, "utf8"));
      for (const p of ed.projects || []) {
        editorialTitles.set(p.repoName, p.displayTitle);
      }
    }
  } catch {
    // ignore
  }

  const recentFeatured = [...featuredRepos]
    .sort((a, b) => Date.parse(b.pushedAt) - Date.parse(a.pushedAt))
    .slice(0, 3);

  const nowBuilding = recentFeatured.map((r) => ({
    title: editorialTitles.get(r.name) || r.name,
    repo: r.name,
    detail:
      r.latestCommit?.message ||
      r.description ||
      `Updated ${r.pushedAt.slice(0, 10)}`,
  }));

  if (featuredRepos.length < 6 || contributions.days.length === 0) {
    if (existing) {
      console.warn(
        "[sync-github] Incomplete live payload; preserving existing valid data/github.snapshot.json."
      );
      return;
    }
  }

  const snapshot = {
    fetchedAt: new Date().toISOString(),
    source: "live-api",
    user: {
      login: user.login || USERNAME,
      name: user.name || "Prakitesh Bakshi",
      bio: user.bio || null,
      publicRepos: user.public_repos ?? nonForkRepos.length,
      followers: user.followers ?? 0,
      following: user.following ?? 0,
      createdAt: user.created_at || "2024-01-01T00:00:00Z",
    },
    featuredRepos,
    allNonForkReposCount: nonForkRepos.length,
    topLanguages,
    latestCommit,
    contributions,
    nowBuilding,
  };

  const tmpPath = `${SNAPSHOT_PATH}.tmp`;
  fs.mkdirSync(path.dirname(SNAPSHOT_PATH), { recursive: true });
  fs.writeFileSync(tmpPath, `${JSON.stringify(snapshot, null, 2)}\n`, "utf8");
  fs.renameSync(tmpPath, SNAPSHOT_PATH);

  console.log(
    `[sync-github] Wrote ${SNAPSHOT_PATH}: ${featuredRepos.length} featured repos, ${topLanguages.length} languages, ${contributions.totalLastYear} contributions (${contributions.days.length} days).`
  );
  console.log(
    "[sync-github] Selected repos:",
    featuredRepos.map((r) => `${r.name} (score=${r.selectionScore}, live=${r.homepage || "none"})`)
  );
}

run().catch((err) => {
  console.error("[sync-github] Fatal:", err);
  process.exit(1);
});
