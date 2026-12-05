import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const PROFILE_PATH = path.join(ROOT_DIR, "data", "profile.json");
const EDITORIAL_PATH = path.join(ROOT_DIR, "data", "editorial.json");
const OUTPUT_PDF = path.join(ROOT_DIR, "public", "cv.pdf");
const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildHtml(profile, editorial) {
  const projects = editorial.projects.slice(0, 4);
  const certs = profile.certifications.filter((c) => c.title !== "Insta Growth Kit");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(profile.name)} — Resume</title>
  <style>
    @page {
      size: A4;
      margin: 8.5mm 11.5mm;
    }
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    body {
      font-family: "Segoe UI", "Inter", Arial, sans-serif;
      color: #111116;
      font-size: 8.75pt;
      line-height: 1.3;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    header {
      border-bottom: 2px solid #111116;
      padding-bottom: 5px;
      margin-bottom: 6px;
    }
    h1 {
      font-size: 17.5pt;
      font-weight: 800;
      letter-spacing: 0.02em;
      text-transform: uppercase;
      line-height: 1.05;
    }
    .subtitle {
      font-size: 9.3pt;
      font-weight: 600;
      color: #8b1116;
      margin-top: 1.5px;
    }
    .meta-line {
      font-size: 8.3pt;
      color: #2f2f38;
      margin-top: 2px;
    }
    .meta-line a {
      color: #111116;
      text-decoration: none;
      border-bottom: 0.5px solid #888;
    }
    section {
      margin-bottom: 6px;
    }
    h2 {
      font-size: 8.9pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      border-bottom: 1px solid #c9c5bc;
      padding-bottom: 1.5px;
      margin-bottom: 3.5px;
      color: #111116;
    }
    p {
      margin-bottom: 1.5px;
    }
    .row {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 8px;
    }
    .item {
      margin-bottom: 3.5px;
    }
    .item-title {
      font-weight: 700;
      font-size: 8.85pt;
    }
    .item-sub {
      font-style: italic;
      font-weight: 400;
      color: #33333d;
      font-size: 8.35pt;
    }
    .item-date {
      font-size: 8.3pt;
      color: #33333d;
      white-space: nowrap;
      font-weight: 600;
    }
    ul {
      padding-left: 13px;
      margin-top: 1px;
    }
    li {
      margin-bottom: 1px;
    }
    .skills-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 1.5px;
    }
    .skill-row strong {
      font-weight: 700;
    }
    .cert-list {
      padding-left: 13px;
    }
    .cert-list li {
      margin-bottom: 1px;
    }
  </style>
</head>
<body>
  <header>
    <h1>${escapeHtml(profile.name)}</h1>
    <div class="subtitle">${escapeHtml(profile.headline)}</div>
    <div class="meta-line">
      ${escapeHtml(profile.location.display)} &middot;
      <a href="mailto:${escapeHtml(profile.contact.email)}">${escapeHtml(profile.contact.email)}</a>
    </div>
    <div class="meta-line">
      GitHub: <a href="${escapeHtml(profile.contact.githubUrl)}">github.com/${escapeHtml(profile.contact.githubUsername)}</a> &middot;
      LinkedIn: <a href="${escapeHtml(profile.contact.linkedinUrl)}">linkedin.com/in/prakitesh-bakshi-90872931a</a> &middot;
      LeetCode: <a href="${escapeHtml(profile.contact.leetcodeUrl)}">${escapeHtml(profile.contact.leetcodeHandle)}</a>
    </div>
  </header>

  <section>
    <h2>Professional Summary</h2>
    <p>${escapeHtml(profile.about.summary)}</p>
  </section>

  <section>
    <h2>Education</h2>
    <div class="item">
      <div class="row">
        <span class="item-title">${escapeHtml(profile.education[0].institution)}</span>
        <span class="item-date">${escapeHtml(profile.education[0].period)}</span>
      </div>
      <div class="row">
        <span class="item-sub">${escapeHtml(profile.education[0].degree)}</span>
        <span class="item-date">${escapeHtml(profile.education[0].score)}</span>
      </div>
    </div>
    <div class="item">
      <div class="row">
        <span><strong>Class XII:</strong> Darjeeling Public School — 70% &nbsp;|&nbsp; <strong>Class X:</strong> St. Michael's School — 89%</span>
      </div>
    </div>
  </section>

  <section>
    <h2>Technical Skills</h2>
    <div class="skills-grid">
      <div class="skill-row"><strong>Languages:</strong> ${escapeHtml(profile.skills.languages.join(", "))}</div>
      <div class="skill-row"><strong>AI / ML:</strong> ${escapeHtml(profile.skills.aiMl.join(", "))}</div>
      <div class="skill-row"><strong>Web &amp; Backend:</strong> ${escapeHtml(profile.skills.web.join(", "))}</div>
      <div class="skill-row"><strong>Data, Cloud &amp; Tools:</strong> ${escapeHtml(profile.skills.tools.join(", "))}</div>
    </div>
  </section>

  <section>
    <h2>Selected Projects</h2>
    ${projects
      .map(
        (proj) => `
      <div class="item">
        <div class="row">
          <span class="item-title">${escapeHtml(proj.displayTitle)} <span class="item-sub">(${escapeHtml(proj.stack.slice(0, 5).join(", "))})</span></span>
          <span class="item-date">${escapeHtml(proj.liveUrl ? "Live + GitHub" : "GitHub")}</span>
        </div>
        <ul>
          <li>${escapeHtml(proj.whatIBuilt[0])}</li>
          ${proj.whatIBuilt[1] ? `<li>${escapeHtml(proj.whatIBuilt[1])}</li>` : ""}
        </ul>
      </div>`
      )
      .join("")}
  </section>

  <section>
    <h2>Experience</h2>
    ${profile.experience
      .map(
        (exp) => `
      <div class="item">
        <div class="row">
          <span class="item-title">${escapeHtml(exp.organization)} &mdash; <span class="item-sub">${escapeHtml(exp.role)}</span></span>
          <span class="item-date">${escapeHtml(exp.period || "Completed")}</span>
        </div>
        <ul>
          <li>${escapeHtml(exp.bullets[0])}</li>
          ${exp.bullets[1] ? `<li>${escapeHtml(exp.bullets[1])}</li>` : ""}
        </ul>
      </div>`
      )
      .join("")}
  </section>

  <section>
    <h2>Certifications &amp; Simulations</h2>
    <ul class="cert-list">
      ${certs
        .map(
          (c) =>
            `<li><strong>${escapeHtml(c.title)}</strong> &mdash; ${escapeHtml(c.issuer)}${c.year ? ` (${escapeHtml(c.year)})` : ""}${c.status === "awaited" ? " [Program completed; certificate awaited]" : ""}</li>`
        )
        .join("")}
    </ul>
  </section>
</body>
</html>`;
}

function main() {
  if (!fs.existsSync(CHROME_PATH)) {
    throw new Error(`Google Chrome not found at ${CHROME_PATH}`);
  }

  const profile = JSON.parse(fs.readFileSync(PROFILE_PATH, "utf8"));
  const editorial = JSON.parse(fs.readFileSync(EDITORIAL_PATH, "utf8"));

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "pb-cv-"));
  const htmlPath = path.join(tmpDir, "cv.html");

  try {
    fs.writeFileSync(htmlPath, buildHtml(profile, editorial), "utf8");
    fs.mkdirSync(path.dirname(OUTPUT_PDF), { recursive: true });

    const fileUrl = pathToFileURL(htmlPath).href;
    execFileSync(
      CHROME_PATH,
      [
        "--headless=new",
        "--disable-gpu",
        "--no-sandbox",
        "--no-pdf-header-footer",
        `--print-to-pdf=${OUTPUT_PDF}`,
        fileUrl,
      ],
      { stdio: "pipe" }
    );

    if (!fs.existsSync(OUTPUT_PDF) || fs.statSync(OUTPUT_PDF).size < 5000) {
      throw new Error("Generated public/cv.pdf is missing or unexpectedly small.");
    }
    const size = fs.statSync(OUTPUT_PDF).size;
    console.log(`[build-cv] Generated ${OUTPUT_PDF} (${size} bytes)`);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

main();
