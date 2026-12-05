"use client";

import { ArrowUpRight, BookOpen, ExternalLink, Github } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { TransitionLink } from "@/components/ui/TransitionLink";
import type {
  EditorialProjectCaseStudy,
  GitHubRepoItem,
  GitHubSnapshot,
} from "@/types/portfolio";

export interface WorkSectionProps {
  projects: EditorialProjectCaseStudy[];
  github: GitHubSnapshot;
}

const COVER_ACCENTS = [
  "border-t-[var(--kit-primary)]",
  "border-t-[#F2C300]",
];

export function WorkSection({ projects, github }: WorkSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [pinActive, setPinActive] = useState(false);
  const [canTilt, setCanTilt] = useState(false);

  const repoByName = useMemo(() => {
    const map = new Map<string, GitHubRepoItem>();
    for (const repo of github.featuredRepos) {
      map.set(repo.name.toLowerCase(), repo);
    }
    return map;
  }, [github.featuredRepos]);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktop = window.matchMedia("(min-width: 1024px)");

    const syncCapabilities = () => {
      setCanTilt(fine.matches && !reduced.matches);
      setPinActive(desktop.matches && !reduced.matches);
    };
    syncCapabilities();

    fine.addEventListener("change", syncCapabilities);
    reduced.addEventListener("change", syncCapabilities);
    desktop.addEventListener("change", syncCapabilities);

    return () => {
      fine.removeEventListener("change", syncCapabilities);
      reduced.removeEventListener("change", syncCapabilities);
      desktop.removeEventListener("change", syncCapabilities);
    };
  }, []);

  useEffect(() => {
    if (!pinActive || !sectionRef.current || !viewportRef.current || !trackRef.current) {
      return;
    }

    let killed = false;
    let started = false;
    let ctxRevert: (() => void) | undefined;

    const loadAndMountGsap = async () => {
      if (started || killed) return;
      started = true;
      try {
        const [gsapMod, stMod] = await Promise.all([
          import("gsap"),
          import("gsap/ScrollTrigger"),
        ]);
        if (killed || !viewportRef.current || !trackRef.current) return;

        const gsap = gsapMod.default || gsapMod.gsap;
        const ScrollTrigger = stMod.ScrollTrigger || stMod.default;
        gsap.registerPlugin(ScrollTrigger);

        const getScrollDistance = () => {
          if (!trackRef.current || !viewportRef.current) return 0;
          return Math.max(
            0,
            trackRef.current.scrollWidth - viewportRef.current.clientWidth
          );
        };

        const ctx = gsap.context(() => {
          const distance = getScrollDistance();
          if (distance <= 40) return;

          gsap.to(trackRef.current, {
            x: () => -getScrollDistance(),
            ease: "none",
            scrollTrigger: {
              trigger: viewportRef.current,
              pin: true,
              scrub: 0.4,
              start: "top 72px",
              end: () => `+=${Math.min(distance, 420)}`,
              invalidateOnRefresh: true,
              anticipatePin: 1,
            },
          });
        }, sectionRef);

        ctxRevert = () => ctx.revert();
      } catch {
        setPinActive(false);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          void loadAndMountGsap();
        }
      },
      { rootMargin: "200px" }
    );

    observer.observe(sectionRef.current);

    return () => {
      killed = true;
      observer.disconnect();
      ctxRevert?.();
    };
  }, [pinActive]);

  const handleCardMove = (e: MouseEvent<HTMLElement>) => {
    if (!canTilt) return;
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    const rx = (-py * 4.5).toFixed(2);
    const ry = (px * 5.5).toFixed(2);
    card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
    card.style.transition = "transform 0.4s cubic-bezier(0.22, 1, 0.36, 1)";
  };

  const handleCardLeave = (e: MouseEvent<HTMLElement>) => {
    const card = e.currentTarget;
    card.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)";
    card.style.transition = "transform 0.4s cubic-bezier(0.22, 1, 0.36, 1)";
  };

  return (
    <section
      id="work"
      ref={sectionRef}
      aria-labelledby="work-heading"
      className="scroll-mt-14 bg-[var(--paper)] text-[var(--ink)] border-b-2 border-[#0B0B0F] overflow-x-clip pb-section-pad"
    >
      <div className="pb-container mb-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b-2 border-[#0B0B0F] pb-4">
          <div>
            <p className="font-mono text-[12px] font-bold uppercase tracking-[0.08em] text-[var(--kit-primary)]">
              02 · WORK · FEATURED PROJECTS
            </p>
            <h2
              id="work-heading"
              className="mt-1 font-display text-[48px] uppercase tracking-[-0.01em] leading-[0.92] text-[#0B0B0F]"
            >
              SIX SHIPPED ISSUES
            </h2>
          </div>

          <p className="font-sans text-[16px] text-[#3A3A44] max-w-[44ch] text-pretty">
            Compact mini-cover case studies backed by verified GitHub codebases.
            Click any issue for architecture, stack, and lessons learned.
          </p>
        </div>
      </div>

      {/* Horizontal Pinned Scroll (Desktop >=1024px) / Snap Carousel (Mobile) / 2-Col Grid (Tablet) */}
      <div ref={viewportRef} className="pb-container overflow-hidden">
        <div
          ref={trackRef}
          className={
            pinActive
              ? "flex flex-nowrap gap-6 w-max py-2"
              : "flex overflow-x-auto snap-x snap-mandatory gap-4 pb-3 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible lg:grid-cols-3 py-2"
          }
        >
          {projects.map((project, index) => {
            const repo = repoByName.get(project.repoName.toLowerCase());
            const accentClass = COVER_ACCENTS[index % COVER_ACCENTS.length];
            const pushedLabel = repo?.pushedAt
              ? repo.pushedAt.slice(0, 10)
              : "2026";

            return (
              <article
                key={project.slug}
                data-cursor="view"
                onMouseMove={handleCardMove}
                onMouseLeave={handleCardLeave}
                style={{ viewTransitionName: `project-cover-${project.slug}` }}
                className={`group flex flex-col justify-between bg-[#0B0B0F] text-[#F4F1EA] border-2 border-[#0B0B0F] border-t-8 ${accentClass} rounded-[2px] shadow-[6px_6px_0_var(--kit-primary)] p-5 h-[376px] ${
                  pinActive
                    ? "w-[360px] shrink-0"
                    : "w-[84vw] max-w-[340px] shrink-0 snap-start md:w-full md:max-w-none"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 border-b border-white/20 pb-2 mb-3">
                    <span className="px-2 py-0.5 bg-[var(--kit-primary)] text-white font-mono text-[12px] font-bold uppercase tracking-[0.06em] rounded-[2px]">
                      {project.issueNumber}
                    </span>
                    <span className="font-mono text-[12px] text-[#F2C300] uppercase tracking-[0.04em]">
                      {repo?.primaryLanguage ?? project.stack[0]} · {pushedLabel}
                    </span>
                  </div>

                  <h3 className="font-display text-[28px] uppercase tracking-[-0.01em] leading-[0.94] text-white group-hover:text-[#F2C300] transition-colors duration-[400ms]">
                    {project.displayTitle}
                  </h3>

                  <p className="mt-2 font-mono font-bold text-[12px] uppercase leading-snug text-[#F2C300] line-clamp-2">
                    {project.coverLine}
                  </p>

                  <p className="mt-2 font-sans text-[14px] text-[#F4F1EA]/90 leading-relaxed line-clamp-3">
                    {project.deck}
                  </p>

                  <ul
                    aria-label={`${project.displayTitle} stack`}
                    className="mt-3 flex flex-wrap gap-1.5"
                  >
                    {project.stack.slice(0, 4).map((tech) => (
                      <li
                        key={tech}
                        className="px-2 py-0.5 bg-[#14141B] border border-white/25 rounded-[2px] font-mono text-[12px] text-[#F4F1EA]"
                      >
                        {tech}
                      </li>
                    ))}
                    {project.stack.length > 4 && (
                      <li className="px-2 py-0.5 bg-[#14141B] border border-white/25 rounded-[2px] font-mono text-[12px] text-[#F2C300]">
                        +{project.stack.length - 4}
                      </li>
                    )}
                  </ul>
                </div>

                <div className="pt-3 border-t border-white/15 flex items-center gap-2">
                  <TransitionLink
                    href={`/projects/${project.slug}`}
                    className="min-h-[44px] flex-1 px-3 inline-flex items-center justify-center gap-1.5 bg-[#F2C300] text-[#0B0B0F] border-2 border-[#0B0B0F] rounded-[2px] hover:bg-white font-mono font-bold text-[12px] uppercase tracking-[0.05em] transition-colors duration-[400ms]"
                  >
                    <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Case Study</span>
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </TransitionLink>

                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] px-3 inline-flex items-center justify-center gap-1 bg-[var(--kit-primary)] text-white border-2 border-white/25 rounded-[2px] hover:bg-[var(--kit-primary-hover)] font-mono font-bold text-[12px] uppercase tracking-[0.05em] transition-colors duration-[400ms]"
                    >
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Live</span>
                    </a>
                  )}

                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${project.displayTitle} GitHub repository`}
                    className="min-h-[44px] min-w-[44px] px-3 inline-flex items-center justify-center bg-[#14141B] text-[#F4F1EA] border-2 border-white/25 rounded-[2px] hover:border-[#F2C300] hover:text-[#F2C300] transition-colors duration-[400ms]"
                  >
                    <Github className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
