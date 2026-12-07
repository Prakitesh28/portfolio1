import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ExternalLink,
  FileDown,
  GitCommitHorizontal,
  Github,
} from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Monogram } from "@/components/ui/Monogram";
import { TransitionLink } from "@/components/ui/TransitionLink";
import { getGitHubSnapshot } from "@/lib/github";
import { getEditorial, getProfile, getProjectBySlug } from "@/lib/portfolio";

export const revalidate = 3600;

export function generateStaticParams() {
  const editorial = getEditorial();
  return editorial.projects.map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) {
    return {
      title: "Case Study Not Found",
    };
  }

  return {
    title: `${project.displayTitle} (${project.issueNumber})`,
    description: project.deck,
    openGraph: {
      title: `${project.displayTitle} — Prakitesh Bakshi Case Study`,
      description: project.deck,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.displayTitle} — Case Study`,
      description: project.deck,
    },
  };
}

export default async function ProjectCaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const editorial = getEditorial();
  const profile = getProfile();
  const github = await getGitHubSnapshot();

  const currentIdx = editorial.projects.findIndex(
    (p) => p.slug === project.slug
  );
  const prevProject =
    currentIdx > 0 ? editorial.projects[currentIdx - 1] : null;
  const nextProject =
    currentIdx >= 0 && currentIdx < editorial.projects.length - 1
      ? editorial.projects[currentIdx + 1]
      : null;

  const repo = github.featuredRepos.find(
    (r) => r.name.toLowerCase() === project.repoName.toLowerCase()
  );

  const langEntries = repo
    ? Object.entries(repo.languages).sort((a, b) => b[1] - a[1])
    : [];
  const totalLangBytes = langEntries.reduce((acc, [, v]) => acc + v, 0);

  return (
    <main id="main-content" className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      {/* Top Editorial Navigation Bar */}
      <header className="w-full bg-[var(--kit-primary)] text-white border-b-2 border-[#0B0B0F]">
        <div className="pb-container min-h-14 py-2 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <TransitionLink
              href="/#work"
              className="min-h-[44px] px-3.5 py-2 inline-flex items-center gap-2 bg-[#0B0B0F] text-[#F2C300] border-2 border-white/30 rounded-[2px] hover:bg-[#F2C300] hover:text-[#0B0B0F] font-mono font-bold text-[12px] uppercase tracking-[0.06em] transition-colors duration-[400ms]"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Back to Work</span>
            </TransitionLink>
            <span className="hidden sm:inline font-mono text-[12px] uppercase tracking-[0.08em] text-white/95">
              {project.issueNumber} · CASE STUDY
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href="/cv.pdf"
              download="Prakitesh_Bakshi_CV.pdf"
              className="min-h-[44px] px-3.5 py-2 inline-flex items-center gap-2 bg-white text-[#0B0B0F] border-2 border-[#0B0B0F] rounded-[2px] hover:bg-[#F2C300] font-mono font-bold text-[12px] uppercase tracking-[0.06em] transition-colors duration-[400ms]"
            >
              <FileDown className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>CV PDF</span>
            </a>
            <Monogram size={40} variant="badge" />
          </div>
        </div>
      </header>

      {/* Feature Cover Masthead (View Transition shared target) */}
      <section
        aria-labelledby="case-study-title"
        style={{ viewTransitionName: `project-cover-${project.slug}` }}
        className="surface-ink bg-[#0B0B0F] text-[#F4F1EA] border-b-2 border-[#0B0B0F]"
      >
        <div className="pb-container pb-section-pad">
          <div className="grid items-end gap-5 lg:grid-cols-12">
            <div className="lg:col-span-9">
              <h1
                id="case-study-title"
                className="font-display uppercase leading-[0.82] tracking-[-0.03em] text-white"
                style={{ fontSize: "clamp(3.4rem, 9vw, 8.5rem)" }}
              >
                {project.displayTitle}
              </h1>
            </div>
            <p className="font-display text-[clamp(5rem,10vw,9rem)] leading-[0.7] text-[var(--kit-primary)] text-right lg:col-span-3">
              {project.issueNumber.replace(/\D/g, "")}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/20 pb-4 mb-6">
            <div className="flex flex-wrap items-center gap-3">
              <span className="px-2.5 py-1 bg-[var(--kit-primary)] text-white rounded-[2px] font-mono text-[12px] font-bold uppercase tracking-[0.08em]">
                {project.issueNumber}
              </span>
              <span className="font-mono text-[12px] uppercase tracking-[0.06em] text-[#F2C300]">
                {project.repoName}
              </span>
            </div>
            <span className="font-mono text-[12px] text-[#F4F1EA]/80">
              Verified Source: {project.verifiedSource}
            </span>
          </div>

          <p className="mt-4 font-mono font-bold text-[20px] uppercase tracking-[0.02em] text-[#F2C300]">
            {project.coverLine}
          </p>

          <p className="mt-3 font-sans text-[16px] text-[#F4F1EA]/90 max-w-[65ch] leading-relaxed">
            {project.deck}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-5 py-2.5 inline-flex items-center gap-2 bg-[#F2C300] text-[#0B0B0F] border-2 border-[#0B0B0F] rounded-[2px] hover:bg-white font-mono font-bold text-[14px] uppercase tracking-[0.06em] transition-colors duration-[400ms]"
              >
                <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Open Live Deployment</span>
              </a>
            )}

            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-5 py-2.5 inline-flex items-center gap-2 bg-[var(--kit-primary)] text-white border-2 border-white/25 rounded-[2px] hover:bg-[var(--kit-primary-hover)] font-mono font-bold text-[14px] uppercase tracking-[0.06em] transition-colors duration-[400ms]"
            >
              <Github className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>View GitHub Repo</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </a>

            {project.extraLinks?.map((extra) => (
              <a
                key={extra.url}
                href={extra.url}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-4 py-2.5 inline-flex items-center gap-2 bg-[#14141B] text-[#F4F1EA] border-2 border-white/30 rounded-[2px] hover:border-[#F2C300] hover:text-[#F2C300] font-mono font-bold text-[12px] uppercase tracking-[0.06em] transition-colors duration-[400ms]"
              >
                <span>{extra.label}</span>
                <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Editorial Feature Body */}
      <article className="pb-container pb-section-pad">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-6">
            <section
              aria-labelledby="section-problem"
              className="bg-white border-2 border-[#0B0B0F] rounded-[2px] shadow-[6px_6px_0_#0B0B0F] p-6"
            >
              <p className="font-mono text-[12px] font-bold uppercase tracking-[0.08em] text-[var(--kit-primary)]">
                01 · THE PROBLEM
              </p>
              <h2
                id="section-problem"
                className="mt-1 font-display text-[28px] uppercase tracking-[-0.01em] text-[#0B0B0F]"
              >
                WHY THIS NEEDED TO BE BUILT
              </h2>
              <p className="mt-3 font-sans text-[16px] text-[#3A3A44] leading-relaxed text-pretty">
                {project.problem}
              </p>
            </section>

            <section
              aria-labelledby="section-built"
              className="bg-white border-2 border-[#0B0B0F] rounded-[2px] shadow-[6px_6px_0_#0B0B0F] p-6"
            >
              <p className="font-mono text-[12px] font-bold uppercase tracking-[0.08em] text-[var(--kit-primary)]">
                02 · WHAT I BUILT
              </p>
              <h2
                id="section-built"
                className="mt-1 font-display text-[28px] uppercase tracking-[-0.01em] text-[#0B0B0F]"
              >
                ARCHITECTURE &amp; IMPLEMENTATION
              </h2>
              <ul className="mt-4 space-y-3">
                {project.whatIBuilt.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <CheckCircle2
                      className="w-5 h-5 text-[var(--kit-primary)] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span className="font-sans text-[16px] text-[#0B0B0F] leading-relaxed text-pretty">
                      {point}
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            <section
              aria-labelledby="section-learned"
              className="bg-[#0B0B0F] text-[#F4F1EA] border-2 border-[#0B0B0F] rounded-[2px] shadow-[6px_6px_0_var(--kit-primary)] p-6"
            >
              <p className="font-mono text-[12px] font-bold uppercase tracking-[0.08em] text-[#F2C300]">
                04 · WHAT I LEARNED
              </p>
              <h2
                id="section-learned"
                className="mt-1 font-display text-[28px] uppercase tracking-[-0.01em] text-white"
              >
                ENGINEERING TAKEAWAY
              </h2>
              <p className="mt-3 font-sans text-[16px] text-[#F4F1EA]/90 leading-relaxed text-pretty">
                {project.whatILearned}
              </p>
            </section>
          </div>

          <aside className="lg:col-span-4 space-y-6">
            <section
              aria-labelledby="section-stack"
              className="bg-white border-2 border-[#0B0B0F] rounded-[2px] shadow-[6px_6px_0_#0B0B0F] p-5"
            >
              <p className="font-mono text-[12px] font-bold uppercase tracking-[0.08em] text-[var(--kit-primary)]">
                03 · STACK
              </p>
              <h2
                id="section-stack"
                className="mt-1 font-display text-[20px] uppercase tracking-[0.01em] text-[#0B0B0F] border-b-2 border-[#0B0B0F] pb-2"
              >
                TECHNOLOGIES USED
              </h2>

              <ul className="mt-4 flex flex-wrap gap-2">
                {project.stack.map((tech) => (
                  <li
                    key={tech}
                    className="px-2.5 py-1 bg-[var(--paper)] border-2 border-[#0B0B0F] rounded-[2px] font-mono text-[12px] font-bold text-[#0B0B0F]"
                  >
                    {tech}
                  </li>
                ))}
              </ul>

              {langEntries.length > 0 && totalLangBytes > 0 && (
                <div className="mt-5 pt-4 border-t border-[#0B0B0F]/20 space-y-2.5">
                  <p className="font-mono text-[12px] font-bold uppercase tracking-[0.06em] text-[#3A3A44]">
                    GitHub Repository Languages
                  </p>
                  <div className="space-y-2">
                    {langEntries.map(([lang, bytes]) => {
                      const pct = ((bytes / totalLangBytes) * 100).toFixed(1);
                      return (
                        <div key={lang} className="space-y-1">
                          <div className="flex items-center justify-between text-[12px] font-mono text-[#0B0B0F]">
                            <span>{lang}</span>
                            <span>{pct}%</span>
                          </div>
                          <div className="w-full h-2 bg-[var(--paper)] border border-[#0B0B0F]">
                            <div
                              className="h-full bg-[var(--kit-primary)]"
                              style={{ width: `${Math.max(4, Number(pct))}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>

            {repo && (
              <section
                aria-labelledby="section-telemetry"
                className="bg-white border-2 border-[#0B0B0F] rounded-[2px] shadow-[6px_6px_0_#0B0B0F] p-5 space-y-3"
              >
                <p className="font-mono text-[12px] font-bold uppercase tracking-[0.08em] text-[var(--kit-primary)]">
                  GITHUB TELEMETRY
                </p>
                <h2
                  id="section-telemetry"
                  className="font-display text-[20px] uppercase tracking-[0.01em] text-[#0B0B0F]"
                >
                  REPOSITORY SNAPSHOT
                </h2>

                <dl className="grid grid-cols-2 gap-3 pt-1 font-mono text-[12px]">
                  <div className="bg-[var(--paper)] border-2 border-[#0B0B0F] rounded-[2px] p-2.5">
                    <dt className="text-[#3A3A44] uppercase">Stars</dt>
                    <dd className="text-[20px] font-bold text-[#0B0B0F] mt-0.5">
                      {repo.stars}
                    </dd>
                  </div>
                  <div className="bg-[var(--paper)] border-2 border-[#0B0B0F] rounded-[2px] p-2.5">
                    <dt className="text-[#3A3A44] uppercase">Forks</dt>
                    <dd className="text-[20px] font-bold text-[#0B0B0F] mt-0.5">
                      {repo.forks}
                    </dd>
                  </div>
                </dl>

                {repo.latestCommit && (
                  <div className="pt-2 border-t border-[#0B0B0F]/20 space-y-1.5">
                    <div className="flex items-center justify-between gap-2 font-mono text-[12px] text-[#3A3A44]">
                      <span className="inline-flex items-center gap-1.5 font-bold text-[#0B0B0F]">
                        <GitCommitHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Latest Commit</span>
                      </span>
                      <span className="px-1.5 py-0.5 bg-[#0B0B0F] text-[#F2C300] rounded-[2px]">
                        {repo.latestCommit.sha}
                      </span>
                    </div>
                    <p className="font-sans text-[14px] text-[#0B0B0F]">
                      {repo.latestCommit.message}
                    </p>
                    <a
                      href={repo.latestCommit.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-[12px] font-bold text-[var(--kit-primary)] hover:underline"
                    >
                      <span>{repo.latestCommit.date.slice(0, 10)} · View diff</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                )}
              </section>
            )}

            <section
              aria-labelledby="section-links"
              className="bg-white border-2 border-[#0B0B0F] rounded-[2px] shadow-[6px_6px_0_#0B0B0F] p-5 space-y-3"
            >
              <p className="font-mono text-[12px] font-bold uppercase tracking-[0.08em] text-[var(--kit-primary)]">
                05 · LINKS
              </p>
              <h2
                id="section-links"
                className="font-display text-[20px] uppercase tracking-[0.01em] text-[#0B0B0F]"
              >
                VERIFIED RESOURCES
              </h2>
              <ul className="space-y-2">
                <li>
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] px-3 py-2 flex items-center justify-between bg-[var(--paper)] border-2 border-[#0B0B0F] rounded-[2px] hover:bg-[#0B0B0F] hover:text-[#F2C300] font-mono font-bold text-[12px] uppercase transition-colors duration-[400ms]"
                  >
                    <span>Source Repository (GitHub)</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </a>
                </li>
                {project.liveUrl && (
                  <li>
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] px-3 py-2 flex items-center justify-between bg-[var(--kit-primary)] text-white border-2 border-[#0B0B0F] rounded-[2px] hover:bg-[var(--kit-primary-hover)] font-mono font-bold text-[12px] uppercase transition-colors duration-[400ms]"
                    >
                      <span>Live Application</span>
                      <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                    </a>
                  </li>
                )}
                {project.extraLinks?.map((extra) => (
                  <li key={extra.url}>
                    <a
                      href={extra.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] px-3 py-2 flex items-center justify-between bg-[var(--paper)] border-2 border-[#0B0B0F] rounded-[2px] hover:bg-[#0B0B0F] hover:text-[#F2C300] font-mono font-bold text-[12px] uppercase transition-colors duration-[400ms]"
                    >
                      <span>{extra.label}</span>
                      <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          </aside>
        </div>

        {/* Prev / Next Case Study Footer Navigation */}
        <nav
          aria-label="Case study pagination"
          className="mt-12 pt-8 border-t-2 border-[#0B0B0F] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4"
        >
          {prevProject ? (
            <TransitionLink
              href={`/projects/${prevProject.slug}`}
              className="min-h-[52px] px-4 py-3 inline-flex items-center gap-3 bg-white border-2 border-[#0B0B0F] rounded-[2px] shadow-[4px_4px_0_#0B0B0F] hover:bg-[#0B0B0F] hover:text-[#F2C300] transition-colors duration-[400ms]"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <div>
                <span className="block font-mono text-[12px] opacity-75">
                  PREVIOUS · {prevProject.issueNumber}
                </span>
                <span className="font-display text-[20px] uppercase">
                  {prevProject.displayTitle}
                </span>
              </div>
            </TransitionLink>
          ) : (
            <TransitionLink
              href="/"
              className="min-h-[52px] px-4 py-3 inline-flex items-center gap-2 bg-white border-2 border-[#0B0B0F] rounded-[2px] shadow-[4px_4px_0_#0B0B0F] hover:bg-[#0B0B0F] hover:text-[#F2C300] font-mono font-bold text-[14px] uppercase transition-colors duration-[400ms]"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Back to Cover</span>
            </TransitionLink>
          )}

          <TransitionLink
            href="/#contact"
            className="min-h-[52px] px-5 py-3 inline-flex items-center justify-center bg-[var(--kit-primary)] text-white border-2 border-[#0B0B0F] rounded-[2px] shadow-[4px_4px_0_#0B0B0F] hover:bg-[var(--kit-primary-hover)] font-mono font-bold text-[14px] uppercase tracking-[0.05em] transition-colors duration-[400ms]"
          >
            Hire {profile.name.split(" ")[0]}
          </TransitionLink>

          {nextProject ? (
            <TransitionLink
              href={`/projects/${nextProject.slug}`}
              className="min-h-[52px] px-4 py-3 inline-flex items-center justify-between sm:justify-end gap-3 bg-white border-2 border-[#0B0B0F] rounded-[2px] shadow-[4px_4px_0_#0B0B0F] hover:bg-[#0B0B0F] hover:text-[#F2C300] transition-colors duration-[400ms] text-right"
            >
              <div>
                <span className="block font-mono text-[12px] opacity-75">
                  NEXT · {nextProject.issueNumber}
                </span>
                <span className="font-display text-[20px] uppercase">
                  {nextProject.displayTitle}
                </span>
              </div>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </TransitionLink>
          ) : (
            <TransitionLink
              href="/#work"
              className="min-h-[52px] px-4 py-3 inline-flex items-center justify-end gap-2 bg-white border-2 border-[#0B0B0F] rounded-[2px] shadow-[4px_4px_0_#0B0B0F] hover:bg-[#0B0B0F] hover:text-[#F2C300] font-mono font-bold text-[14px] uppercase transition-colors duration-[400ms]"
            >
              <span>All Cover Stories</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </TransitionLink>
          )}
        </nav>
      </article>
    </main>
  );
}
