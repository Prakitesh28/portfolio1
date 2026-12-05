import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const CHROME_PATH =
  process.env.CHROME_PATH ||
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const PORT = Number.parseInt(process.env.LH_PORT || "3102", 10);
const ARTIFACT_DIR =
  process.env.ARTIFACT_DIR || path.join(ROOT, "artifacts", "lighthouse");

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
    // Process already exited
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
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`Timed out waiting for server at ${url} after ${timeoutMs}ms`);
}

function startProdServer(port) {
  const cmd = process.platform === "win32" ? "npm.cmd" : "npm";
  const proc = spawn(cmd, ["run", "start", "--", "-p", String(port)], {
    cwd: ROOT,
    shell: process.platform === "win32",
    stdio: ["ignore", "pipe", "pipe"],
    env: {
      ...process.env,
      PORT: String(port),
    },
  });

  let logs = "";
  proc.stdout?.on("data", (chunk) => {
    logs += chunk.toString();
  });
  proc.stderr?.on("data", (chunk) => {
    logs += chunk.toString();
  });

  return { proc, getLogs: () => logs };
}

function runLighthouse(targetUrl, reportBasePath) {
  const npxCmd = process.platform === "win32" ? "npx.cmd" : "npx";
  const args = [
    "--yes",
    "lighthouse",
    targetUrl,
    "--form-factor=mobile",
    "--only-categories=performance,accessibility,best-practices,seo",
    "--chrome-flags=--headless=new --no-sandbox --disable-gpu",
    "--output=json",
    "--output=html",
    `--output-path=${reportBasePath}`,
    "--quiet",
  ];

  const spawnArgs =
    process.platform === "win32"
      ? args.map((arg) => (/\s/.test(arg) ? `"${arg}"` : arg))
      : args;

  execFileSync(npxCmd, spawnArgs, {
    cwd: ROOT,
    shell: process.platform === "win32",
    stdio: "inherit",
    env: {
      ...process.env,
      CHROME_PATH,
    },
  });
}

async function main() {
  if (!fs.existsSync(CHROME_PATH)) {
    throw new Error(`Google Chrome not found at ${CHROME_PATH}`);
  }

  fs.mkdirSync(ARTIFACT_DIR, { recursive: true });
  const providedUrl = process.env.BASE_URL?.trim();
  const targetUrl = providedUrl ? providedUrl.replace(/\/+$/, "") : `http://127.0.0.1:${PORT}`;
  const reportBasePath = path.join(ARTIFACT_DIR, "lighthouse-mobile");
  const jsonReportPath = `${reportBasePath}.report.json`;

  let serverHandle = null;
  if (!providedUrl) {
    console.log(`[lighthouse] Starting production server on port ${PORT}...`);
    serverHandle = startProdServer(PORT);
  }

  try {
    if (serverHandle) {
      try {
        await waitForServer(targetUrl, 45000);
      } catch (err) {
        console.error("[lighthouse] Server logs:\n", serverHandle.getLogs());
        throw err;
      }
    }

    console.log(`[lighthouse] Running mobile Lighthouse audit on ${targetUrl}...`);
    runLighthouse(targetUrl, reportBasePath);

    const resolvedJsonPath = fs.existsSync(jsonReportPath)
      ? jsonReportPath
      : `${reportBasePath}.json`;
    if (!fs.existsSync(resolvedJsonPath)) {
      throw new Error(`Lighthouse JSON report not found at ${resolvedJsonPath}`);
    }

    const lhr = JSON.parse(fs.readFileSync(resolvedJsonPath, "utf8"));
    const categories = lhr.categories || {};
    const audits = lhr.audits || {};

    const performance = Math.round((categories.performance?.score ?? 0) * 100);
    const accessibility = Math.round((categories.accessibility?.score ?? 0) * 100);
    const bestPractices = Math.round((categories["best-practices"]?.score ?? 0) * 100);
    const seo = Math.round((categories.seo?.score ?? 0) * 100);

    const lcpMs = audits["largest-contentful-paint"]?.numericValue ?? Infinity;
    const cls = audits["cumulative-layout-shift"]?.numericValue ?? Infinity;
    const tbtMs = audits["total-blocking-time"]?.numericValue ?? null;
    const inpMs = audits["interaction-to-next-paint"]?.numericValue ?? null;

    const summary = {
      url: targetUrl,
      scores: {
        performance,
        accessibility,
        "best-practices": bestPractices,
        seo,
      },
      metrics: {
        lcpMs: Math.round(lcpMs),
        cls: Number(cls.toFixed(4)),
        tbtMs: tbtMs !== null ? Math.round(tbtMs) : null,
        inpMs: inpMs !== null ? Math.round(inpMs) : null,
      },
      reports: {
        json: resolvedJsonPath,
        html: `${reportBasePath}.report.html`,
      },
    };

    fs.writeFileSync(
      path.join(ARTIFACT_DIR, "lighthouse-summary.json"),
      JSON.stringify(summary, null, 2),
      "utf8"
    );

    console.log("[lighthouse] Mobile Audit Results:");
    console.log(`  performance:    ${performance}`);
    console.log(`  accessibility:  ${accessibility}`);
    console.log(`  best-practices: ${bestPractices}`);
    console.log(`  seo:            ${seo}`);
    console.log(`  LCP:            ${Math.round(lcpMs)} ms (< 2500 ms)`);
    console.log(`  CLS:            ${cls.toFixed(4)} (< 0.1)`);
    console.log(`  TBT:            ${tbtMs !== null ? `${Math.round(tbtMs)} ms` : "n/a"}`);
    console.log(`  INP:            ${inpMs !== null ? `${Math.round(inpMs)} ms` : "n/a (lab run uses TBT)"}`);

    const failures = [];
    if (performance < 90) failures.push(`performance ${performance} < 90`);
    if (accessibility < 100) failures.push(`accessibility ${accessibility} < 100`);
    if (bestPractices < 100) failures.push(`best-practices ${bestPractices} < 100`);
    if (seo < 100) failures.push(`seo ${seo} < 100`);
    if (lcpMs >= 2500) failures.push(`LCP ${Math.round(lcpMs)} ms >= 2500 ms`);
    if (cls >= 0.1) failures.push(`CLS ${cls.toFixed(4)} >= 0.1`);

    if (failures.length > 0) {
      throw new Error(`Lighthouse gates failed: ${failures.join("; ")}`);
    }

    console.log(`[lighthouse] ALL GATES PASSED. Reports saved to ${ARTIFACT_DIR}`);
  } finally {
    if (serverHandle?.proc) {
      killProcessTree(serverHandle.proc);
    }
  }
}

main().catch((err) => {
  console.error("[lighthouse] FAILED:", err);
  process.exit(1);
});
