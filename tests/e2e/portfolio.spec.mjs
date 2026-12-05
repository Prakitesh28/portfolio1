import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";
import { chromium } from "playwright-core";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const CHROME_PATH =
  process.env.CHROME_PATH ||
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const DEFAULT_PORT = Number.parseInt(process.env.E2E_PORT || "3101", 10);
const ARTIFACT_DIR =
  process.env.ARTIFACT_DIR || path.join(ROOT, "artifacts", "after");

const VIEWPORTS = [
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1280, height: 800 },
  { width: 1920, height: 1080 },
];

const SECTION_CHECKS = [
  { key: "01-cover", selector: "#cover" },
  { key: "02-work", selector: "#work" },
  { key: "03-about", selector: "#about" },
  { key: "04-contact", selector: "#contact" },
  { key: "05-back-cover", selector: "footer" },
];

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

function attachErrorCollectors(page, baseOrigin) {
  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];

  page.on("console", (msg) => {
    if (msg.type() === "error") {
      consoleErrors.push(msg.text());
    }
  });
  page.on("pageerror", (err) => {
    pageErrors.push(err.message || String(err));
  });
  page.on("response", (res) => {
    try {
      const u = new URL(res.url());
      if (u.origin === baseOrigin && res.status() >= 400) {
        failedRequests.push(`${res.status()} ${res.url()}`);
      }
    } catch {
      // ignore non-http URLs
    }
  });

  return {
    assertClean(label) {
      assert.deepEqual(
        consoleErrors,
        [],
        `[${label}] Expected 0 console errors, got: ${consoleErrors.join(" | ")}`
      );
      assert.deepEqual(
        pageErrors,
        [],
        `[${label}] Expected 0 page errors, got: ${pageErrors.join(" | ")}`
      );
      assert.deepEqual(
        failedRequests,
        [],
        `[${label}] Expected 0 failed same-origin requests, got: ${failedRequests.join(" | ")}`
      );
    },
  };
}

async function verifyViewportsAndScreenshots(browser, baseUrl, baseOrigin) {
  for (const vp of VIEWPORTS) {
    console.log(`[e2e] Checking viewport ${vp.width}x${vp.height}...`);
    const context = await browser.newContext({
      viewport: vp,
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();
    const errors = attachErrorCollectors(page, baseOrigin);

    try {
      await page.goto(baseUrl, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(350);

      // Verify zero horizontal overflow
      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        scrollHeight: document.documentElement.scrollHeight,
      }));
      assert.ok(
        overflow.scrollWidth <= overflow.innerWidth + 1,
        `[${vp.width}px] Horizontal overflow detected: scrollWidth=${overflow.scrollWidth} > innerWidth=${overflow.innerWidth}`
      );

      // Verify rendered body has zero excluded org/phone/draft markers and <= 3 font families
      const pageAudit = await page.evaluate(() => {
        const text = document.body.innerText || "";
        const families = new Set();
        for (const el of document.querySelectorAll("body, h1, h2, h3, p, span, a, button")) {
          const ff = window.getComputedStyle(el).fontFamily.split(",")[0].replace(/["']/g, "").trim();
          if (ff) families.add(ff);
        }
        const blockedOrg = new RegExp(["ne", "ev"].join(""), "i");
        const blockedDigits = new RegExp(["96", "416"].join("") + "|" + ["73", "708"].join(""));
        const blockedDraft = new RegExp("\\b" + ["to", "do"].join("") + "\\b", "i");
        return {
          hasBlockedOrg: blockedOrg.test(text),
          hasPhone: blockedDigits.test(text),
          hasDraftTag: blockedDraft.test(text),
          fontCount: families.size,
          families: Array.from(families),
        };
      });

      assert.equal(pageAudit.hasBlockedOrg, false, `[${vp.width}px] Excluded org text must not appear`);
      assert.equal(pageAudit.hasPhone, false, `[${vp.width}px] Page must never contain phone number`);
      assert.equal(pageAudit.hasDraftTag, false, `[${vp.width}px] Page must never render visible draft markers`);
      assert.ok(
        pageAudit.fontCount <= 3,
        `[${vp.width}px] Expected <= 3 font families, got ${pageAudit.fontCount}: ${pageAudit.families.join(", ")}`
      );

      // Verify hero portrait loaded
      const heroImgCheck = await page.evaluate(() => {
        const imgs = Array.from(document.querySelectorAll("#cover img"));
        const meImg = imgs.find((img) => /prakitesh/i.test(img.alt || ""));
        if (!meImg) return { found: false };
        return {
          found: true,
          complete: meImg.complete,
          naturalWidth: meImg.naturalWidth,
          naturalHeight: meImg.naturalHeight,
        };
      });
      assert.ok(heroImgCheck.found, `[${vp.width}px] Hero portrait image not found`);
      assert.ok(
        heroImgCheck.complete && heroImgCheck.naturalWidth > 0,
        `[${vp.width}px] Hero portrait image failed to load: ${JSON.stringify(heroImgCheck)}`
      );

      // Verify all 4 screens + footer and capture per-screen screenshots
      for (const sec of SECTION_CHECKS) {
        const locator = page.locator(sec.selector).first();
        const count = await locator.count();
        assert.ok(
          count > 0,
          `[${vp.width}px] Missing section "${sec.key}" (${sec.selector})`
        );

        await locator.evaluate((el) => {
          el.scrollIntoView({ behavior: "instant", block: "start" });
        });
        await page.waitForTimeout(250);

        const metrics = await locator.evaluate((el) => {
          const rect = el.getBoundingClientRect();
          const style = window.getComputedStyle(el);
          return {
            textLen: (el.innerText || "").trim().length,
            height: rect.height,
            width: rect.width,
            display: style.display,
            visibility: style.visibility,
          };
        });

        assert.ok(
          metrics.textLen > 0,
          `[${vp.width}px] Section "${sec.key}" has empty text content`
        );
        assert.ok(
          metrics.height > 0 &&
            metrics.width > 0 &&
            metrics.display !== "none" &&
            metrics.visibility !== "hidden",
          `[${vp.width}px] Section "${sec.key}" is not visible: ${JSON.stringify(metrics)}`
        );

        const secShotPath = path.join(
          ARTIFACT_DIR,
          `viewport-${vp.width}-${sec.key}.png`
        );
        try {
          await locator.screenshot({ path: secShotPath });
        } catch {
          await page.screenshot({ path: secShotPath });
        }
      }

      // Return to top and capture full-page screenshot
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(250);
      await page.screenshot({
        path: path.join(ARTIFACT_DIR, `viewport-${vp.width}-full.png`),
        fullPage: true,
      });

      errors.assertClean(`viewport-${vp.width}`);
    } finally {
      await context.close();
    }
  }
}

async function verifyFirstLoadJsBudget(browser, baseUrl, baseOrigin) {
  console.log("[e2e] Checking First-Load JS gzipped budget (< 200 KB)...");
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
  });
  const page = await context.newPage();
  const loadedJsBuffers = new Map();

  page.on("response", async (res) => {
    try {
      const u = new URL(res.url());
      if (
        u.origin === baseOrigin &&
        u.pathname.startsWith("/_next/static/") &&
        u.pathname.endsWith(".js") &&
        !u.pathname.endsWith(".woff2")
      ) {
        if (!loadedJsBuffers.has(u.pathname)) {
          const body = await res.body();
          loadedJsBuffers.set(u.pathname, body);
        }
      }
    } catch {
      // ignore
    }
  });

  try {
    await page.goto(baseUrl, { waitUntil: "networkidle" });
    await page.waitForTimeout(400);

    let totalGzipBytes = 0;
    const breakdown = [];
    for (const [pathname, buf] of loadedJsBuffers.entries()) {
      const gz = zlib.gzipSync(buf).length;
      totalGzipBytes += gz;
      breakdown.push({ pathname, gzipBytes: gz });
    }

    breakdown.sort((a, b) => b.gzipBytes - a.gzipBytes);
    const totalKb = (totalGzipBytes / 1024).toFixed(2);
    console.log(
      `[e2e] Initial JS chunks (${breakdown.length}): ${totalKb} KB gzipped (limit 200 KB)`
    );

    assert.ok(
      breakdown.length > 0,
      "Expected at least 1 Next.js client JS chunk to be loaded on /"
    );
    assert.ok(
      totalGzipBytes < 200 * 1024,
      `First-Load JS budget exceeded: ${totalKb} KB (${totalGzipBytes} bytes) >= 200 KB`
    );
  } finally {
    await context.close();
  }
}

async function verifyWalkthroughAndInteractions(browser, baseUrl, baseOrigin) {
  console.log("[e2e] Recording walkthrough video & testing interactive flows...");
  const videoTmpDir = fs.mkdtempSync(path.join(ARTIFACT_DIR, "video-tmp-"));
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    permissions: ["clipboard-read", "clipboard-write"],
    recordVideo: {
      dir: videoTmpDir,
      size: { width: 1280, height: 800 },
    },
  });
  const page = await context.newPage();
  const errors = attachErrorCollectors(page, baseOrigin);
  let recordedVideo = null;

  try {
    await page.goto(baseUrl, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    recordedVideo = page.video();

    // 1. Scroll through 4 screens & verify page indicator updates
    for (const [id, expectedPage] of [
      ["#cover", "01"],
      ["#work", "02"],
      ["#about", "03"],
      ["#contact", "04"],
    ]) {
      const loc = page.locator(id).first();
      await loc.evaluate((el) => el.scrollIntoView({ behavior: "instant", block: "start" }));
      await page.waitForTimeout(300);
      const badge = await page.locator("[data-page-indicator]").getAttribute("data-page-indicator");
      assert.equal(badge, expectedPage, `Expected nav page indicator ${expectedPage} at ${id}, got ${badge}`);
    }

    // 2. Click into a project case study and return
    const workSection = page.locator("#work");
    await workSection.evaluate((el) => el.scrollIntoView({ behavior: "instant", block: "start" }));
    await page.waitForTimeout(450);

    const projectLink = workSection.locator('a[href^="/projects/"]').first();
    assert.ok((await projectLink.count()) > 0, "Expected at least one /projects/ link");
    await projectLink.scrollIntoViewIfNeeded();
    const targetHref = await projectLink.getAttribute("href");
    await Promise.all([
      page.waitForURL((u) => u.pathname === targetHref, {
        waitUntil: "commit",
        timeout: 15000,
      }),
      projectLink.click(),
    ]);
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(300);

    const caseStudyText = await page.locator("main").innerText();
    assert.ok(
      caseStudyText.trim().length > 100,
      `Project page ${targetHref} should render full case study content`
    );

    const backLink = page.locator('a[href="/"], a[href="/#work"]').first();
    await Promise.all([
      page.waitForURL((u) => u.pathname === "/", {
        waitUntil: "commit",
        timeout: 15000,
      }),
      backLink.click(),
    ]);
    await page.waitForTimeout(300);

    // 3. Toggle Home / Away kit and verify persistence across reload
    const initialKit = await page.evaluate(
      () => document.documentElement.dataset.kit || "home"
    );
    const kitToggleBtn = page
      .locator('header button[aria-label*="Switch kit theme" i]')
      .first();
    assert.ok((await kitToggleBtn.count()) > 0, "Expected kit theme toggle button");
    await kitToggleBtn.click();
    await page.waitForTimeout(550);

    const toggledKit = await page.evaluate(
      () => document.documentElement.dataset.kit
    );
    assert.notEqual(
      toggledKit,
      initialKit,
      `Expected data-kit to change from "${initialKit}" after toggle`
    );

    await page.reload({ waitUntil: "networkidle" });
    await page.waitForTimeout(300);
    const persistedKit = await page.evaluate(
      () => document.documentElement.dataset.kit
    );
    assert.equal(
      persistedKit,
      toggledKit,
      `Expected data-kit "${toggledKit}" to persist across reload`
    );

    // 4. Open Ctrl/Cmd+K command palette and jump to Contact
    await page.keyboard.press("Control+k");
    const dialog = page.locator('[role="dialog"]');
    await dialog.waitFor({ state: "visible", timeout: 5000 });
    const cmdInput = dialog.locator("input").first();
    await cmdInput.fill("Contact");
    await page.waitForTimeout(200);
    await page.keyboard.press("Enter");
    await dialog.waitFor({ state: "hidden", timeout: 5000 });
    await page.waitForTimeout(400);

    // 5. Copy email & validate/submit contact form in #contact
    const contactSec = page.locator("#contact");
    await contactSec.evaluate((el) =>
      el.scrollIntoView({ behavior: "instant", block: "start" })
    );
    await page.waitForTimeout(250);

    const copyBtn = contactSec
      .locator("button")
      .filter({ hasText: /copy email/i })
      .first();
    assert.ok((await copyBtn.count()) > 0, "Expected Copy Email button in #contact");
    await copyBtn.click();
    await page.waitForTimeout(250);
    assert.match(await contactSec.innerText(), /copied/i);

    const contactForm = contactSec.locator("form").first();
    const nameInput = contactForm.locator('input[name="name"]').first();
    const emailInput = contactForm.locator('input[name="email"]').first();
    const msgInput = contactForm.locator("textarea").first();
    const submitBtn = contactForm.locator('button[type="submit"]').first();

    await nameInput.fill("A");
    await emailInput.fill("not-an-email");
    await msgInput.fill("short");
    await submitBtn.click();
    await page.waitForTimeout(200);

    const hasInvalid = await contactForm.evaluate((form) =>
      Boolean(form.querySelector(":invalid, [aria-invalid='true']") || !form.checkValidity())
    );
    assert.ok(hasInvalid, "Expected invalid form fields to fail validation");

    await nameInput.fill("Recruiter Tester");
    await emailInput.fill("recruiter@example.com");
    await msgInput.fill(
      "Impressed by your Deepfake Detection and serverless bot work. Let us connect."
    );
    const [apiRes] = await Promise.all([
      page.waitForResponse(
        (res) => res.url().includes("/api/contact") && res.request().method() === "POST",
        { timeout: 10000 }
      ),
      submitBtn.click(),
    ]);
    assert.ok(
      apiRes.status() === 200 || apiRes.status() === 202,
      `Expected POST /api/contact to return 200 or 202, got ${apiRes.status()}`
    );
    await page.waitForTimeout(300);

    errors.assertClean("walkthrough");
  } finally {
    await context.close();
    if (recordedVideo) {
      const videoSrc = await recordedVideo.path();
      const videoDest = path.join(ARTIFACT_DIR, "walkthrough.webm");
      if (fs.existsSync(videoSrc)) {
        fs.copyFileSync(videoSrc, videoDest);
      }
    }
    fs.rmSync(videoTmpDir, { recursive: true, force: true });
  }
}

async function verifyKeyboardNavigation(browser, baseUrl, baseOrigin) {
  console.log("[e2e] Checking keyboard-only navigation...");
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
  });
  const page = await context.newPage();
  const errors = attachErrorCollectors(page, baseOrigin);

  try {
    await page.goto(baseUrl, { waitUntil: "networkidle" });

    await page.keyboard.press("Tab");
    await page.waitForTimeout(450);
    const skipCheck = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el) return { isSkip: false };
      const rect = el.getBoundingClientRect();
      return {
        isSkip:
          el.classList.contains("skip-link") ||
          el.getAttribute("href") === "#main-content",
        visible: rect.width > 0 && rect.height > 0 && rect.top >= 0,
      };
    });
    assert.ok(
      skipCheck.isSkip && skipCheck.visible,
      `Expected first Tab to focus visible skip link, got: ${JSON.stringify(skipCheck)}`
    );

    for (let i = 0; i < 4; i++) {
      await page.keyboard.press("Tab");
      const focusRing = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el || el === document.body) return { hasElement: false };
        const style = window.getComputedStyle(el);
        const outlineWidth = Number.parseFloat(style.outlineWidth || "0");
        const hasOutline = style.outlineStyle !== "none" && outlineWidth > 0;
        const hasShadow = style.boxShadow && style.boxShadow !== "none";
        return {
          hasElement: true,
          visibleFocus: hasOutline || hasShadow,
        };
      });
      assert.ok(focusRing.hasElement && focusRing.visibleFocus);
    }

    await page.keyboard.press("Control+k");
    const dialog = page.locator('[role="dialog"]');
    await dialog.waitFor({ state: "visible", timeout: 5000 });
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden", timeout: 5000 });

    errors.assertClean("keyboard");
  } finally {
    await context.close();
  }
}

async function verifyReducedMotion(browser, baseUrl, baseOrigin) {
  console.log("[e2e] Checking prefers-reduced-motion: reduce...");
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  const errors = attachErrorCollectors(page, baseOrigin);

  try {
    await page.goto(baseUrl, { waitUntil: "networkidle" });
    await page.waitForTimeout(300);
    await page.evaluate(() => window.scrollBy(0, 300));
    await page.waitForTimeout(150);

    const state = await page.evaluate(() => {
      const main = document.querySelector("main");
      const h1 = document.querySelector("#cover h1") || document.querySelector("h1");
      const marquee = document.querySelector(".pb-marquee-track");
      const badgeAnimated = document.querySelector("[data-rotating-badge]");
      return {
        mainOpacity: main ? window.getComputedStyle(main).opacity : null,
        h1Opacity: h1 ? window.getComputedStyle(h1).opacity : null,
        marqueeAnimation: marquee
          ? window.getComputedStyle(marquee).animationName
          : "absent",
        badgePresent: Boolean(badgeAnimated),
        badgeMode: badgeAnimated
          ? badgeAnimated.getAttribute("data-rotating-badge")
          : null,
        badgeInlineTransform: badgeAnimated ? badgeAnimated.style.transform : null,
        badgeComputedTransform: badgeAnimated
          ? window.getComputedStyle(badgeAnimated).transform
          : null,
        badgeAnimation: badgeAnimated
          ? window.getComputedStyle(badgeAnimated).animationName
          : "absent",
      };
    });

    assert.equal(state.mainOpacity, "1");
    assert.equal(state.h1Opacity, "1");
    if (state.marqueeAnimation !== "absent") {
      assert.equal(state.marqueeAnimation, "none");
    }
    assert.ok(state.badgePresent);
    assert.equal(state.badgeMode, "static");
    assert.ok(state.badgeInlineTransform === "" || state.badgeInlineTransform === "none");
    assert.ok(state.badgeComputedTransform === "none" || state.badgeComputedTransform === "");
    assert.equal(state.badgeAnimation, "none");

    errors.assertClean("reduced-motion");
  } finally {
    await context.close();
  }
}

async function verifyNoJsReadability(browser, baseUrl) {
  console.log("[e2e] Checking No-JS graceful readability...");
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    javaScriptEnabled: false,
  });
  const page = await context.newPage();

  try {
    await page.goto(baseUrl, { waitUntil: "domcontentloaded" });

    const h1 = page.locator("h1").first();
    assert.ok(await h1.isVisible());
    assert.match(await h1.innerText(), /PRAKITESH/i);

    const projectLinks = page.locator('#work a[href^="/projects/"]');
    assert.ok((await projectLinks.count()) >= 6);
    assert.ok(await page.locator("#work").isVisible());
    assert.ok(await page.locator("#about").isVisible());

    const contact = page.locator("#contact");
    assert.ok(await contact.isVisible());
    assert.match(await contact.innerText(), /prakiteshbakshi28@gmail\.com/i);
  } finally {
    await context.close();
  }
}

async function main() {
  if (!fs.existsSync(CHROME_PATH)) {
    throw new Error(`Google Chrome not found at ${CHROME_PATH}`);
  }

  fs.mkdirSync(ARTIFACT_DIR, { recursive: true });

  const providedBaseUrl = process.env.BASE_URL?.trim();
  const baseUrl = providedBaseUrl
    ? providedBaseUrl.replace(/\/+$/, "")
    : `http://127.0.0.1:${DEFAULT_PORT}`;
  const baseOrigin = new URL(baseUrl).origin;

  let serverHandle = null;
  let browser = null;

  try {
    if (!providedBaseUrl) {
      console.log(`[e2e] Starting production server on port ${DEFAULT_PORT}...`);
      serverHandle = startProdServer(DEFAULT_PORT);
      try {
        await waitForServer(baseUrl, 45000);
      } catch (err) {
        console.error("[e2e] Server logs:\n", serverHandle.getLogs());
        throw err;
      }
    } else {
      await waitForServer(baseUrl, 15000);
    }

    browser = await chromium.launch({
      executablePath: CHROME_PATH,
      headless: true,
      args: ["--no-sandbox", "--disable-gpu"],
    });

    await verifyViewportsAndScreenshots(browser, baseUrl, baseOrigin);
    await verifyFirstLoadJsBudget(browser, baseUrl, baseOrigin);
    await verifyWalkthroughAndInteractions(browser, baseUrl, baseOrigin);
    await verifyKeyboardNavigation(browser, baseUrl, baseOrigin);
    await verifyReducedMotion(browser, baseUrl, baseOrigin);
    await verifyNoJsReadability(browser, baseUrl);

    console.log(`[e2e] ALL CHECKS PASSED. Artifacts saved to ${ARTIFACT_DIR}`);
  } finally {
    if (browser) {
      await browser.close().catch(() => {});
    }
    if (serverHandle?.proc) {
      killProcessTree(serverHandle.proc);
    }
  }
}

main().catch((err) => {
  console.error("[e2e] FAILED:", err);
  process.exit(1);
});
