"use client";

import { ArrowUpRight, Github } from "lucide-react";
import { TransitionLink } from "@/components/ui/TransitionLink";
import type { EditorialProjectCaseStudy, GitHubSnapshot } from "@/types/portfolio";

export function EditorialWork({ projects, github }: { projects: EditorialProjectCaseStudy[]; github: GitHubSnapshot }) {
  const repoMap = new Map(github.featuredRepos.map((repo) => [repo.name.toLowerCase(), repo]));

  return (
    <section id="work" aria-labelledby="work-title" className="scroll-mt-14 border-b-2 border-[var(--ink)] bg-[var(--paper)] text-[var(--ink)]">
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
        <header className="grid border-b-2 border-[var(--ink)] pb-5 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--kit-primary)]">02 / Selected work</p>
            <h2 id="work-title" className="mt-2 font-display text-[clamp(4rem,10vw,9rem)] uppercase leading-[0.78] tracking-[-0.03em]">Six builds.<br />One practice.</h2>
          </div>
          <p className="mt-6 max-w-[38ch] self-end text-pretty text-[15px] leading-7 lg:col-span-4 lg:mt-0">Projects spanning computer vision, serverless automation, databases, machine learning, GenAI, and active product development.</p>
        </header>

        <div className="divide-y-2 divide-[var(--ink)]">
          {projects.map((project, index) => {
            const repo = repoMap.get(project.repoName.toLowerCase());
            const even = index % 2 === 1;
            return (
              <article key={project.slug} className="group grid gap-6 py-8 lg:grid-cols-12 lg:gap-8 lg:py-12">
                <div className={`lg:col-span-3 ${even ? "lg:order-3" : ""}`}>
                  <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--kit-primary)]">{project.issueNumber}</p>
                  <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--ink)]/55">{repo?.primaryLanguage ?? project.stack[0]}</p>
                  <div className="mt-8 hidden aspect-[4/3] border-2 border-[var(--ink)] bg-[var(--kit-primary)] p-4 lg:block">
                    <div className="h-full border border-white/35 p-3">
                      <p className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-white/70">Repository index</p>
                      <p className="mt-10 break-words font-display text-[clamp(2rem,4vw,4.5rem)] uppercase leading-[0.82] text-white">{String(index + 1).padStart(2, "0")}</p>
                    </div>
                  </div>
                </div>

                <div className={`lg:col-span-6 ${even ? "lg:order-1" : ""}`}>
                  <h3 className="font-display text-[clamp(3rem,7vw,7rem)] uppercase leading-[0.82] tracking-[-0.025em]">{project.displayTitle}</h3>
                  <p className="mt-5 max-w-[24ch] font-mono text-[12px] font-bold uppercase leading-5 tracking-[0.05em] text-[var(--kit-primary)]">{project.coverLine}</p>
                  <p className="mt-5 max-w-[58ch] text-pretty text-[15px] leading-7 text-[var(--kit-text-muted)]">{project.deck}</p>
                  <ul className="mt-6 flex flex-wrap gap-x-3 gap-y-2 border-t border-[var(--ink)]/20 pt-4">
                    {project.stack.slice(0, 6).map((tech) => <li key={tech} className="font-mono text-[11px] font-bold uppercase tracking-[0.04em]">{tech}</li>)}
                  </ul>
                </div>

                <div className={`flex flex-col justify-end gap-3 lg:col-span-3 ${even ? "lg:order-2" : ""}`}>
                  <TransitionLink href={`/projects/${project.slug}`} className="inline-flex min-h-12 items-center justify-between border-2 border-[var(--ink)] bg-white px-4 font-mono text-[12px] font-bold uppercase tracking-[0.06em] shadow-[4px_4px_0_var(--ink)] transition-transform duration-400 hover:-translate-y-1">
                    Read case study <ArrowUpRight className="h-4 w-4" />
                  </TransitionLink>
                  <div className="grid grid-cols-2 gap-3">
                    {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center border-2 border-[var(--ink)] bg-[var(--kit-primary)] px-3 font-mono text-[11px] font-bold uppercase text-white">Live</a>}
                    <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" aria-label={`${project.displayTitle} GitHub repository`} className="inline-flex min-h-11 items-center justify-center gap-2 border-2 border-[var(--ink)] bg-[var(--ink)] px-3 font-mono text-[11px] font-bold uppercase text-white"><Github className="h-4 w-4" /> Code</a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
