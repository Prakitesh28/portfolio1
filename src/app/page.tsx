import { Poster, type PosterLabel } from "@/components/Poster";
import { TopBar } from "@/components/TopBar";
import { getEditorial, getProfile } from "@/lib/portfolio";

interface ProjectDisplayConfig {
  posterName: string;
  screenshotSrc?: string;
  screenshotAlt?: string;
  isTallScreenshot?: boolean;
  statusTag?: string;
  labels: [PosterLabel, PosterLabel];
}

const PROJECT_CONFIG: Record<string, ProjectDisplayConfig> = {
  "deepfake-detection": {
    posterName: "deepfake detector",
    screenshotSrc: "/projects/deepfake-detector.png",
    screenshotAlt: "Deepfake Detector live web application",
    isTallScreenshot: true,
    labels: [
      { text: "EfficientNetB0 trained on 140K face images" },
      { text: "MTCNN face crop with FastAPI + React" },
    ],
  },
  "insta-growth-kit": {
    posterName: "insta growth kit",
    labels: [
      { text: "Cloudflare Workers cron + KV deduplication" },
      { text: "Gemini Flash-Lite English, Hindi & Hinglish" },
    ],
  },
  farmledger: {
    posterName: "farmledger",
    labels: [
      { text: "Normalized SQLite schema with triggers" },
      { text: "Express REST API + interactive SQL sandbox" },
    ],
  },
  "netflix-movie-clustering": {
    posterName: "netflix clustering",
    labels: [
      { text: "5,225 Netflix movies cleaned from 7,787" },
      { text: "K-Means vs. Hierarchical Clustering" },
    ],
  },
  "mamaearth-genai-pipeline": {
    posterName: "mamaearth pipeline",
    labels: [
      { text: "SQLite → Python pandas → Google GenAI" },
      { text: "Verified findings.json, zero invented stats" },
    ],
  },
  apex: {
    posterName: "apex",
    statusTag: "in progress",
    labels: [
      { text: "Next.js 16 + TypeScript + Supabase" },
      { text: "Athletic training & progress tracking" },
    ],
  },
};

export default function HomePage() {
  const profile = getProfile();
  const editorial = getEditorial();

  return (
    <div className="min-h-screen bg-[#FEF8F7] text-[#2D1B19]">
      <TopBar />

      <main id="main-content">
        <Poster
          id="hero"
          as="h1"
          name="prakitesh bakshi"
          description="Computer science student at IEM Kolkata building web apps and AI/ML projects. Looking for software or AI/ML internships."
          pillUrl={profile.contact.githubUrl}
          screenshotSrc="/portrait/me-1080.webp"
          screenshotAlt="Portrait of Prakitesh Bakshi"
          isPortrait
          labels={[
            { text: "Full-stack web apps in Next.js and FastAPI" },
            { text: "Applied AI/ML in Python and TensorFlow" },
          ]}
          stack={["Python", "TypeScript", "Next.js", "TensorFlow"]}
          githubUrl={profile.contact.githubUrl}
        />

        {editorial.projects.map((project) => {
          const cfg = PROJECT_CONFIG[project.slug];
          if (!cfg) return null;

          return (
            <Poster
              key={project.slug}
              id={project.slug}
              as="h2"
              name={cfg.posterName}
              description={project.deck}
              pillUrl={project.liveUrl ?? project.repoUrl}
              screenshotSrc={cfg.screenshotSrc}
              screenshotAlt={cfg.screenshotAlt}
              isTallScreenshot={cfg.isTallScreenshot}
              statusTag={cfg.statusTag}
              labels={cfg.labels}
              stack={project.stack}
              githubUrl={project.repoUrl}
            />
          );
        })}

        {/* Compact post-project sections */}
        <div className="mx-auto max-w-[600px] px-5 sm:px-6 pb-24 space-y-14 text-center">
          {/* About: 3 sentences */}
          <section id="about" className="pt-10 border-t border-[#2D1B19]">
            <h2 className="font-display lowercase text-4xl sm:text-5xl leading-[0.95] tracking-[-0.02em]">
              about
            </h2>
            <p className="mt-4 text-[18px] leading-[1.5]">
              I am a B.Tech Computer Science and Business Systems undergraduate at
              IEM Kolkata (2024–2028) combining software engineering with applied
              AI/ML. I build full-stack web apps with React, Next.js, FastAPI,
              Node.js, and SQL/Supabase alongside computer-vision and LLM
              pipelines in Python and TensorFlow. I am currently looking for
              software engineering or AI/ML internships.
            </p>
          </section>

          {/* Experience */}
          <section id="experience" className="pt-10 border-t border-[#2D1B19]">
            <h2 className="font-display lowercase text-4xl sm:text-5xl leading-[0.95] tracking-[-0.02em]">
              experience
            </h2>
            <ul className="mt-5 space-y-5 text-[18px] leading-[1.45]">
              <li>
                <div className="font-semibold">
                  GirlScript Summer of Code (GSSoC) — Open-Source Contributor &amp; Mentee
                </div>
                <div className="text-[15px] mt-1">
                  2026 · Contributed to AlgoMate (Next.js, Supabase, Tailwind CSS)
                </div>
              </li>
              <li>
                <div className="font-semibold">
                  JPMorgan Chase (Forage) — Software Engineering Virtual Experience (virtual)
                </div>
                <div className="text-[15px] mt-1">
                  May 2026 · Environment setup, repository integration, and testing tasks
                </div>
              </li>
            </ul>
          </section>

          {/* Education */}
          <section id="education" className="pt-10 border-t border-[#2D1B19]">
            <h2 className="font-display lowercase text-4xl sm:text-5xl leading-[0.95] tracking-[-0.02em]">
              education
            </h2>
            <ul className="mt-5 space-y-4 text-[18px] leading-[1.45]">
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

          {/* Skills: four short comma-separated lines */}
          <section id="skills" className="pt-10 border-t border-[#2D1B19]">
            <h2 className="font-display lowercase text-4xl sm:text-5xl leading-[0.95] tracking-[-0.02em]">
              skills
            </h2>
            <div className="mt-5 space-y-2 text-[17px] leading-[1.5]">
              <p>Python, JavaScript, TypeScript, C, Java, SQL</p>
              <p>TensorFlow, EfficientNetB0, OpenCV, Scikit-learn, Pandas, Gemini SDK</p>
              <p>React, Next.js, Vite, Tailwind CSS, FastAPI, Node.js, Express</p>
              <p>Git, GitHub Actions, PostgreSQL, SQLite, Supabase, Cloudflare Workers</p>
            </div>
          </section>

          {/* Certificates */}
          <section id="certificates" className="pt-10 border-t border-[#2D1B19]">
            <h2 className="font-display lowercase text-4xl sm:text-5xl leading-[0.95] tracking-[-0.02em]">
              certificates
            </h2>
            <ul className="mt-5 space-y-3 text-[17px] leading-[1.45]">
              {profile.certifications.map((cert) => (
                <li key={cert.title}>
                  <span className="font-medium">{cert.title}</span>
                  {cert.issuer ? ` — ${cert.issuer}` : ""}
                  {cert.year ? ` (${cert.year})` : ""}
                  {cert.status === "awaited" ? " — certificate awaited" : ""}
                </li>
              ))}
            </ul>
          </section>

          {/* Contact */}
          <section id="contact" className="pt-10 border-t border-[#2D1B19]">
            <h2 className="font-display lowercase text-4xl sm:text-5xl leading-[0.95] tracking-[-0.02em]">
              contact
            </h2>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-[18px]">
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
