import test, { after } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const require = createRequire(path.join(ROOT, "package.json"));
const ts = require("typescript");
const { NextRequest } = require("next/server");

const TMP_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "pb-unit-routes-"));

after(() => {
  fs.rmSync(TMP_DIR, { recursive: true, force: true });
});

function transpileTsToCjs(relPath) {
  const absPath = path.join(ROOT, relPath);
  const source = fs.readFileSync(absPath, "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
      resolveJsonModule: true,
    },
  });

  // Resolve @/*, next/server, and relative ../../data/*.json imports for standalone Node execution
  const portfolioPath = path.join(TMP_DIR, "portfolio.cjs");
  const nextServerPath = require.resolve("next/server");
  const rewritten = outputText
    .replace(
      /require\(["']next\/server["']\)/g,
      `require(${JSON.stringify(nextServerPath)})`
    )
    .replace(
      /require\(["']@\/lib\/portfolio["']\)/g,
      `require(${JSON.stringify(portfolioPath)})`
    )
    .replace(
      /require\(["']\.\.\/\.\.\/data\/([^"']+)["']\)/g,
      (_, file) => `require(${JSON.stringify(path.join(ROOT, "data", file))})`
    );

  const outName = relPath.replace(/[^a-zA-Z0-9._-]/g, "_") + ".cjs";
  const outPath = path.join(TMP_DIR, outName);
  fs.writeFileSync(outPath, rewritten, "utf8");
  return outPath;
}

// Pre-compile shared portfolio helper first so @/lib/portfolio resolves cleanly
const compiledPortfolio = (() => {
  const absPath = path.join(ROOT, "src/lib/portfolio.ts");
  const source = fs.readFileSync(absPath, "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
      resolveJsonModule: true,
    },
  });
  const rewritten = outputText.replace(
    /require\(["']\.\.\/\.\.\/data\/([^"']+)["']\)/g,
    (_, file) => `require(${JSON.stringify(path.join(ROOT, "data", file))})`
  );
  const outPath = path.join(TMP_DIR, "portfolio.cjs");
  fs.writeFileSync(outPath, rewritten, "utf8");
  return require(outPath);
})();

function loadTsModule(relPath) {
  const outPath = transpileTsToCjs(relPath);
  delete require.cache[outPath];
  return require(outPath);
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on("error", reject);
    srv.listen(0, "127.0.0.1", () => {
      const addr = srv.address();
      const port = typeof addr === "object" && addr ? addr.port : 0;
      srv.close(() => resolve(port));
    });
  });
}

function killProcessTree(proc) {
  if (!proc || proc.killed || !proc.pid) return;
  try {
    if (process.platform === "win32") {
      execFileSync("taskkill", ["/pid", String(proc.pid), "/T", "/F"], {
        stdio: "ignore",
      });
    } else {
      proc.kill("SIGTERM");
    }
  } catch {
    // already exited
  }
}

async function waitForServer(url, timeoutMs = 45000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(2000) });
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 350));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

test("/api/contact rejects invalid JSON, bad fields, oversized text, honeypot, and enforces per-IP rate limit", async () => {
  const prevResend = process.env.RESEND_API_KEY;
  const prevWebhook = process.env.CONTACT_WEBHOOK_URL;
  delete process.env.RESEND_API_KEY;
  delete process.env.CONTACT_WEBHOOK_URL;

  try {
    const { POST } = loadTsModule("src/app/api/contact/route.ts");

    const makeReq = (body, ip, raw = false) =>
      new NextRequest("http://localhost:3000/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-forwarded-for": ip,
        },
        body: raw ? body : JSON.stringify(body),
      });

    // 1. Malformed JSON -> 400
    {
      const res = await POST(makeReq("{not-json", "192.0.2.1", true));
      assert.equal(res.status, 400);
      const json = await res.json();
      assert.equal(json.ok, false);
    }

    // 2. Missing fields -> 400 with per-field errors
    {
      const res = await POST(makeReq({}, "192.0.2.3"));
      assert.equal(res.status, 400);
      const json = await res.json();
      assert.ok(json.errors?.name && json.errors?.email && json.errors?.message);
    }

    // 4. Invalid email -> 400
    {
      const res = await POST(
        makeReq(
          {
            name: "Recruiter",
            email: "bad@domain.c",
            message: "Valid length message for email check.",
            website: "",
          },
          "192.0.2.4"
        )
      );
      assert.equal(res.status, 400);
      const json = await res.json();
      assert.ok(json.errors?.email);
    }

    // 5. Oversized message (> 2000 chars) -> 400
    {
      const res = await POST(
        makeReq(
          {
            name: "Recruiter",
            email: "recruiter@example.com",
            message: "x".repeat(2001),
            website: "",
          },
          "192.0.2.5"
        )
      );
      assert.equal(res.status, 400);
      const json = await res.json();
      assert.ok(json.errors?.message);
    }

    // 6. Non-empty website honeypot -> 400 without mailtoUrl
    {
      const res = await POST(
        makeReq(
          {
            name: "Bot",
            email: "bot@example.com",
            message: "Valid length spam message here.",
            website: "https://spam.example",
          },
          "192.0.2.6"
        )
      );
      assert.equal(res.status, 400);
      const json = await res.json();
      assert.equal(json.ok, false);
      assert.equal(json.mailtoUrl, undefined);
    }

    // 7. Valid payload -> 202 mailto-fallback with URI-encoded prakiteshbakshi28@gmail.com
    {
      const name = "Alice & Bob?";
      const message = "Interested in AI/ML & Full-Stack intern role!";
      const res = await POST(
        makeReq(
          {
            name,
            email: "alice@example.com",
            message,
            website: "",
          },
          "192.0.2.7"
        )
      );
      assert.equal(res.status, 202);
      const json = await res.json();
      assert.equal(json.ok, true);
      assert.equal(json.mode, "mailto-fallback");
      assert.ok(json.mailtoUrl.startsWith("mailto:prakiteshbakshi28@gmail.com?"));
      const params = new URLSearchParams(json.mailtoUrl.split("?")[1]);
      assert.equal(params.get("subject"), `Portfolio Inquiry from ${name}`);
      assert.ok(params.get("body")?.includes(message));
    }

    // 8. Per-IP rate limit: 5 allowed, 6th -> 429
    {
      const ip = "198.51.100.99";
      for (let i = 0; i < 5; i++) {
        const res = await POST(
          makeReq(
            {
              name: "Tester",
              email: "tester@example.com",
              message: "Checking per-IP rate limit window.",
              website: "",
            },
            ip
          )
        );
        assert.equal(res.status, 202);
      }
      const blocked = await POST(
        makeReq(
          {
            name: "Tester",
            email: "tester@example.com",
            message: "Sixth request should be throttled.",
            website: "",
          },
          ip
        )
      );
      assert.equal(blocked.status, 429);
    }
  } finally {
    if (prevResend !== undefined) process.env.RESEND_API_KEY = prevResend;
    if (prevWebhook !== undefined) process.env.CONTACT_WEBHOOK_URL = prevWebhook;
  }
});

test("/api/contact rejects valid JSON null payload with 400 instead of unhandled 500 TypeError", async () => {
  const { POST } = loadTsModule("src/app/api/contact/route.ts");
  const req = new NextRequest("http://localhost:3000/api/contact", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-forwarded-for": "192.0.2.250",
    },
    body: "null",
  });
  const res = await POST(req);
  assert.equal(res.status, 400);
  const json = await res.json();
  assert.equal(json.ok, false);
});

test("getGitHubSnapshot preserves languages, latestCommit, and 371-day contributions under total 403, offline timeout, and partial 403", async () => {
  const { getGitHubSnapshot } = loadTsModule("src/lib/github.ts");
  const snapshotDisk = JSON.parse(
    fs.readFileSync(path.join(ROOT, "data/github.snapshot.json"), "utf8")
  );
  const realFetch = globalThis.fetch;
  const jsonRes = (data, status = 200) =>
    new Response(JSON.stringify(data), {
      status,
      headers: { "Content-Type": "application/json" },
    });

  try {
    // Total 403
    globalThis.fetch = async () => jsonRes({ message: "API rate limit exceeded" }, 403);
    const total403 = await getGitHubSnapshot();
    assert.equal(total403.source, "snapshot-fallback");
    assert.equal(total403.featuredRepos.length, 6);
    assert.deepEqual(total403.topLanguages, snapshotDisk.topLanguages);
    assert.deepEqual(total403.latestCommit, snapshotDisk.latestCommit);
    assert.equal(total403.contributions.days.length, 371);

    // Offline / Timeout
    globalThis.fetch = async () => {
      throw new DOMException("The operation was aborted due to timeout", "TimeoutError");
    };
    const offline = await getGitHubSnapshot();
    assert.equal(offline.source, "snapshot-fallback");
    assert.deepEqual(offline.topLanguages, snapshotDisk.topLanguages);
    assert.deepEqual(offline.latestCommit, snapshotDisk.latestCommit);
    assert.equal(offline.contributions.days.length, 371);

    // Partial 403 (/users + /repos 200, sub-fetches + contributions 403)
    const restUser = {
      login: "Prakitesh28",
      name: "Prakitesh Bakshi",
      bio: snapshotDisk.user.bio,
      public_repos: snapshotDisk.user.publicRepos,
      followers: snapshotDisk.user.followers,
      following: snapshotDisk.user.following,
      created_at: snapshotDisk.user.createdAt,
    };
    const restRepos = snapshotDisk.featuredRepos.map((r) => ({
      name: r.name,
      full_name: r.fullName,
      html_url: r.htmlUrl,
      homepage: r.homepage,
      description: r.description,
      language: r.primaryLanguage,
      languages_url: `https://api.github.com/repos/Prakitesh28/${r.name}/languages`,
      stargazers_count: r.stars,
      forks_count: r.forks,
      topics: r.topics,
      pushed_at: r.pushedAt,
      fork: false,
      size: 500,
    }));

    globalThis.fetch = async (url) => {
      const s = String(url);
      if (s === "https://api.github.com/users/Prakitesh28") return jsonRes(restUser, 200);
      if (s.startsWith("https://api.github.com/users/Prakitesh28/repos")) {
        return jsonRes(restRepos, 200);
      }
      return jsonRes({ message: "API rate limit exceeded" }, 403);
    };

    const partial = await getGitHubSnapshot();
    assert.equal(partial.featuredRepos.length, 6);
    assert.ok(partial.topLanguages.length >= 3);
    assert.ok(partial.latestCommit !== null);
    assert.equal(partial.latestCommit.sha, snapshotDisk.latestCommit.sha);
    assert.equal(partial.contributions.days.length, 371);
    for (const repo of partial.featuredRepos) {
      assert.ok(Object.keys(repo.languages).length > 0);
      assert.ok(repo.latestCommit !== null);
    }
  } finally {
    globalThis.fetch = realFetch;
  }
});

test("sitemap, robots, and getProjectBySlug handle all 6 slugs and unknown slugs", () => {
  const editorial = compiledPortfolio.getEditorial();
  const sitemapFn = loadTsModule("src/app/sitemap.ts").default;
  const robotsFn = loadTsModule("src/app/robots.ts").default;

  const entries = sitemapFn();
  assert.equal(entries.length, 1 + editorial.projects.length);
  for (const project of editorial.projects) {
    assert.ok(
      entries.some((e) => e.url.endsWith(`/projects/${project.slug}`)),
      `sitemap missing /projects/${project.slug}`
    );
    assert.ok(compiledPortfolio.getProjectBySlug(project.slug));
  }
  assert.equal(compiledPortfolio.getProjectBySlug("does-not-exist"), undefined);

  const robots = robotsFn();
  assert.match(robots.sitemap, /\/sitemap\.xml$/);
  assert.ok(Array.isArray(robots.rules) && robots.rules.length > 0);
});

test("built Next.js routes serve /opengraph-image, /icon.svg, /sitemap.xml, /robots.txt, 6 projects, and 404 for unknown slug", async (t) => {
  const buildIdPath = path.join(ROOT, ".next", "BUILD_ID");
  if (!fs.existsSync(buildIdPath)) {
    t.skip("No .next/BUILD_ID present; skipping live production server route probe");
    return;
  }

  const editorial = compiledPortfolio.getEditorial();
  const port = await getFreePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const cmd = process.platform === "win32" ? "npm.cmd" : "npm";
  const proc = spawn(cmd, ["run", "start", "--", "-p", String(port)], {
    cwd: ROOT,
    shell: process.platform === "win32",
    stdio: "ignore",
    env: { ...process.env, PORT: String(port) },
  });

  try {
    await waitForServer(baseUrl, 45000);

    const og = await fetch(`${baseUrl}/opengraph-image`);
    assert.equal(og.status, 200);
    assert.match(og.headers.get("content-type") || "", /^image\/png/i);
    const ogBuf = Buffer.from(await og.arrayBuffer());
    assert.deepEqual(Array.from(ogBuf.subarray(0, 4)), [0x89, 0x50, 0x4e, 0x47]);

    const icon = await fetch(`${baseUrl}/icon.svg`);
    assert.equal(icon.status, 200);
    assert.match(icon.headers.get("content-type") || "", /image\/svg\+xml/i);

    const sm = await fetch(`${baseUrl}/sitemap.xml`);
    assert.equal(sm.status, 200);
    const smText = await sm.text();
    assert.ok(smText.includes("<urlset"));

    const rb = await fetch(`${baseUrl}/robots.txt`);
    assert.equal(rb.status, 200);
    const rbText = await rb.text();
    assert.match(rbText, /Disallow:\s*\/api\//i);

    for (const p of editorial.projects) {
      const res = await fetch(`${baseUrl}/projects/${p.slug}`);
      assert.equal(res.status, 200, `/projects/${p.slug} expected 200`);
    }

    const notFoundRes = await fetch(`${baseUrl}/projects/does-not-exist`);
    assert.equal(notFoundRes.status, 404);
  } finally {
    killProcessTree(proc);
  }
});
