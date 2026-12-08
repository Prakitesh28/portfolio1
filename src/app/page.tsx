import { AmbientLayer } from "@/components/AmbientLayer";
import { ContactForm } from "@/components/ContactForm";
import { DemoStatus } from "@/components/DemoStatus";
import { JobMatch } from "@/components/JobMatch";
import { Poster, type PosterLabel, type ProjectWriteUp } from "@/components/Poster";
import { TopBar } from "@/components/TopBar";
import { getEditorial, getProfile } from "@/lib/data";

interface FeaturedConfig {
  slug: string;
  posterName: string;
  screenshotSrc?: string;
  screenshotAlt?: string;
  demoVideoSrc?: string;
  isTallScreenshot?: boolean;
  labels: [PosterLabel, PosterLabel];
  writeUp: ProjectWriteUp;
}

const FEATURED_PROJECTS: FeaturedConfig[] = [
  {
    slug: "deepfake-detection",
    posterName: "deepfake detector",
    screenshotSrc: "/projects/deepfake-detector.png",
    screenshotAlt: "Deepfake Detector live web application",
    demoVideoSrc: "/projects/deepfake-demo.webm",
    isTallScreenshot: true,
    labels: [
      { text: "EfficientNetB0 trained on 140K face images" },
      { text: "MTCNN face crop with FastAPI + React" },
    ],
    writeUp: {
      problem:
        "AI-manipulated face images are convincing to the naked eye, making automated media screening necessary.",
      myPart:
        "Team project of 5 under Prof. Dr. Subhadip Chanda; I worked on the React frontend (`BY PRAKITESH BAKSHI`) and FastAPI/Render deployment integration.",
      keyDecision:
        "Cropped faces to 224x224 with MTCNN and OpenCV RGB preprocessing before EfficientNetB0 inference.",
      challenge:
        "Resolving Python version conflicts, missing native dependencies on Render, and Git repository sync issues in production.",
      result:
        "Deployed live across Vercel + Render and presented as a research poster in March 2026.",
    },
  },
  {
    slug: "farmledger",
    posterName: "farmledger",
    labels: [
      { text: "Normalized SQLite schema with triggers" },
      { text: "Express REST API + interactive SQL sandbox" },
    ],
    writeUp: {
      problem:
        "Small and medium farm managers using paper or spreadsheets face input stockouts and untracked cost per acre.",
      myPart:
        "Designed the normalized SQLite schema, Express REST layer, and React 18 + Vite frontend.",
      keyDecision:
        "Pushed inventory and ledger integrity rules into SQLite relational constraints and database triggers.",
      challenge:
        "Preventing silent stock drift across purchases, field applications, harvests, and sales.",
      result:
        "Shipped a three-tier platform with Recharts analytics, Open-Meteo weather integration, and a safe SQL sandbox.",
    },
  },
  {
    slug: "insta-growth-kit",
    posterName: "insta growth kit",
    labels: [
      { text: "Cloudflare Workers cron + KV deduplication" },
      { text: "Gemini Flash-Lite English, Hindi & Hinglish" },
    ],
    writeUp: {
      problem:
        "Creators and small brands lose high-intent Reel leads when price or link comments sit unanswered.",
      myPart:
        "Built the Cloudflare Worker cron pipeline, `replyGuard` KV deduplication, `followUpHandler`, and Google Sheets logging.",
      keyDecision:
        "Grounded DM answers strictly in a fact-card JSON with deterministic English/Hindi/Hinglish fallbacks.",
      challenge:
        "Preventing duplicate replies, price-override prompt attempts, and hallucinated answers.",
      result:
        "Validated the automated comment-to-DM pipeline with GitHub Actions CI tests.",
    },
  },
];

const MORE_PROJECT_SLUGS = [
  "netflix-movie-clustering",
  "mamaearth-genai-pipeline",
  "apex",
];

function formatCertLine(cert: {
  title: string;
  issuer: string | null;
  year: string | null;
  status: string;
}) {
  const isVirtualSim =
    cert.title.toLowerCase().includes("job simulation") ||
    (cert.issuer?.toLowerCase().includes("deloitte") ?? false) ||
    (cert.issuer?.toLowerCase().includes("jpmorgan") ?? false);

  const safeIssuer =
    cert.issuer && cert.issuer !== "LinkedIn Profile" ? cert.issuer : null;

  return {
    title: isVirtualSim ? `${cert.title} (virtual job simulation)` : cert.title,
    issuer: safeIssuer,
    year: cert.year,
    awaited: cert.status === "awaited",
  };
}

export default function HomePage() {
  const profile = getProfile();
  const editorial = getEditorial();
  const smtpConfigured = Boolean(
    process.env.GMAIL_USER?.trim() && process.env.GMAIL_APP_PASSWORD?.trim()
  );

  const projectMap = new Map(editorial.projects.map((p) => [p.slug, p]));
  const allSkills = [
    ...profile.skills.languages,
    ...profile.skills.aiMl,
    ...profile.skills.web,
    ...profile.skills.tools,
  ];
  const jobMatchProjects = editorial.projects.map((p) => ({
    slug: p.slug,
    name: p.displayTitle.toLowerCase(),
    keywords: [p.displayTitle, p.repoName, ...p.stack],
    href: FEATURED_PROJECTS.some((f) => f.slug === p.slug)
      ? `#${p.slug}`
      : "#more-projects",
  }));

  return (
    <div className="relative min-h-screen text-[#2D1B19]">
      <AmbientLayer />
      <TopBar />

      <main id="main-content">
        <Poster
          id="hero"
          as="h1"
          name="prakitesh bakshi"
          description="Aspiring software and AI/ML engineer"
          pillUrl={profile.contact.githubUrl}
          screenshotSrc="/portrait/me-1080.webp"
          screenshotAlt="Portrait of Prakitesh Bakshi"
          isPortrait
          recruiterEmail={profile.contact.email}
          labels={[
            { text: "Full-stack web apps in Next.js and FastAPI" },
            { text: "Applied AI/ML in Python and TensorFlow" },
          ]}
          stack={["Python", "TypeScript", "Next.js", "TensorFlow"]}
          githubUrl={profile.contact.githubUrl}
        />

        {FEATURED_PROJECTS.map((cfg) => {
          const project = projectMap.get(cfg.slug);
          if (!project) return null;

          return (
            <Poster
              key={cfg.slug}
              id={project.slug}
              as="h2"
              name={cfg.posterName}
              description={project.deck}
              pillUrl={project.liveUrl ?? project.repoUrl}
              liveUrl={project.liveUrl}
              screenshotSrc={cfg.screenshotSrc}
              screenshotAlt={cfg.screenshotAlt}
              demoVideoSrc={cfg.demoVideoSrc}
              demoStatusSlot={
                cfg.slug === "deepfake-detection" ? <DemoStatus /> : undefined
              }
              isTallScreenshot={cfg.isTallScreenshot}
              labels={cfg.labels}
              stack={project.stack}
              githubUrl={project.repoUrl}
              writeUp={cfg.writeUp}
            />
          );
        })}

        <div className="mx-auto max-w-[600px] px-5 sm:px-6 pb-16 space-y-10 text-center">
          {/* Compact More Projects list */}
          <section id="more-projects" className="pt-8 border-t border-[#2D1B19]">
            <h2 className="font-display lowercase text-4xl sm:text-5xl leading-[0.95] tracking-[-0.02em]">
              more projects
            </h2>
            <ul className="mt-5 space-y-4 text-left">
              {MORE_PROJECT_SLUGS.map((slug) => {
                const project = projectMap.get(slug);
                if (!project) return null;
                const isApex = slug === "apex";
                return (
                  <li
                    key={slug}
                    id={slug}
                    className="glass-surface rounded-[14px] border border-[#2D1B19] p-4 sm:p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-[18px]">
                        {project.displayTitle.toLowerCase()}
                        {isApex ? " (in progress)" : ""}
                      </span>
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[14px] underline underline-offset-4 hover:text-[#3300FF]"
                      >
                        GitHub
                      </a>
                    </div>
                    <p className="mt-1.5 text-[15px] leading-[1.45]">
                      {project.deck}
                    </p>
                    <p className="mt-2 text-[13px]">
                      {project.stack.slice(0, 4).join(" · ")}
                    </p>
                  </li>
                );
              })}
            </ul>
          </section>

          <JobMatch skills={allSkills} projects={jobMatchProjects} />

          <section id="about" className="pt-8 border-t border-[#2D1B19]">
            <h2 className="font-display lowercase text-4xl sm:text-5xl leading-[0.95] tracking-[-0.02em]">
              about
            </h2>
            <p className="mt-4 text-[18px] leading-[1.5]">
              I am a B.Tech Computer Science and Business Systems undergraduate at
              IEM Kolkata (2024–2028) based in Kolkata, West Bengal. I build
              full-stack web apps with React, Next.js, FastAPI, Node.js, and
              SQL/Supabase alongside computer-vision and LLM pipelines in Python
              and TensorFlow. I am currently looking for software engineering or
              AI/ML internships.
            </p>
          </section>

          <section id="experience" className="pt-8 border-t border-[#2D1B19]">
            <h2 className="font-display lowercase text-4xl sm:text-5xl leading-[0.95] tracking-[-0.02em]">
              experience
            </h2>
            <ul className="mt-4 space-y-4 text-[18px] leading-[1.45]">
              <li>
                <div className="font-semibold">
                  GirlScript Summer of Code (GSSoC) — Open-Source Contributor &amp; Mentee
                </div>
                <div className="text-[15px] mt-0.5">
                  2026 · Contributed to AlgoMate (Next.js, Supabase, Tailwind CSS)
                </div>
              </li>
              <li>
                <div className="font-semibold">
                  JPMorgan Chase (Forage) — Software Engineering Virtual Experience (virtual job simulation)
                </div>
                <div className="text-[15px] mt-0.5">
                  May 2026 · Environment setup, repository integration, and testing tasks
                </div>
              </li>
            </ul>
          </section>

          <section id="education" className="pt-8 border-t border-[#2D1B19]">
            <h2 className="font-display lowercase text-4xl sm:text-5xl leading-[0.95] tracking-[-0.02em]">
              education
            </h2>
            <ul className="mt-4 space-y-3 text-[18px] leading-[1.45]">
              {profile.education.map((edu) => (
                <li key={edu.institution}>
                  <div className="font-semibold">{edu.institution}</div>
                  <div className="text-[15px] mt-0.5">
                    {edu.degree} · {edu.period}
                    {edu.score ? ` · ${edu.score}` : ""}
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section id="skills" className="pt-8 border-t border-[#2D1B19]">
            <h2 className="font-display lowercase text-4xl sm:text-5xl leading-[0.95] tracking-[-0.02em]">
              skills
            </h2>
            <div className="mt-4 space-y-1.5 text-[17px] leading-[1.5]">
              <p>Python, JavaScript, TypeScript, C, Java, SQL</p>
              <p>TensorFlow, EfficientNetB0, OpenCV, Scikit-learn, Pandas, Gemini SDK</p>
              <p>React, Next.js, Vite, Tailwind CSS, FastAPI, Node.js, Express</p>
              <p>Git, GitHub Actions, PostgreSQL, SQLite, Supabase, Cloudflare Workers</p>
            </div>
          </section>

          <section id="certificates" className="pt-8 border-t border-[#2D1B19]">
            <h2 className="font-display lowercase text-4xl sm:text-5xl leading-[0.95] tracking-[-0.02em]">
              certificates
            </h2>
            <ul className="mt-4 space-y-2.5 text-[17px] leading-[1.45]">
              {profile.certifications
                .filter((c) => c.title.toLowerCase() !== "insta growth kit")
                .map((cert) => {
                  const item = formatCertLine(cert);
                  return (
                    <li key={cert.title}>
                      <span className="font-medium">{item.title}</span>
                      {item.issuer ? ` — ${item.issuer}` : ""}
                      {item.year ? ` (${item.year})` : ""}
                      {item.awaited ? " — certificate awaited" : ""}
                    </li>
                  );
                })}
            </ul>
          </section>

          <section id="contact" className="pt-8 border-t border-[#2D1B19]">
            <h2 className="font-display lowercase text-4xl sm:text-5xl leading-[0.95] tracking-[-0.02em]">
              contact
            </h2>
            <p className="mt-3 text-[15px]">Kolkata, West Bengal</p>

            <ContactForm
              emailAddress={profile.contact.email}
              smtpConfigured={smtpConfigured}
            />

            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-[18px]">
              <a
                href={`mailto:${profile.contact.email}`}
                className="underline underline-offset-4 hover:text-[#3300FF]"
              >
                {profile.contact.email}
              </a>
              <a
                href={profile.contact.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4 hover:text-[#3300FF]"
              >
                GitHub
              </a>
              <a
                href={profile.contact.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4 hover:text-[#3300FF]"
              >
                LinkedIn
              </a>
              <a
                href={profile.contact.leetcodeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4 hover:text-[#3300FF]"
              >
                LeetCode
              </a>
              <a
                href="/cv.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4 hover:text-[#3300FF]"
              >
                Resume
              </a>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
