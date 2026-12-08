"use client";

import { useMemo, useState } from "react";

interface JobMatchProject {
  slug: string;
  name: string;
  keywords: string[];
  href: string;
}

interface JobMatchProps {
  skills: string[];
  projects: JobMatchProject[];
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function matchesKeyword(text: string, kw: string): boolean {
  const clean = kw.toLowerCase().trim();
  if (!clean) return false;
  if (clean.length <= 2) {
    return new RegExp(`(^|[^a-z0-9])${escapeRegex(clean)}([^a-z0-9]|$)`, "i").test(
      text
    );
  }
  return text.includes(clean);
}

export function JobMatch({ skills, projects }: JobMatchProps) {
  const [jd, setJd] = useState("");

  const result = useMemo(() => {
    const text = jd.toLowerCase().trim();
    if (!text) return null;

    const matchedSkills = skills.filter((s) => matchesKeyword(text, s));
    const matchedProjects = projects.filter((p) =>
      p.keywords.some((kw) => matchesKeyword(text, kw))
    );

    return { matchedSkills, matchedProjects };
  }, [jd, skills, projects]);

  return (
    <section
      id="job-match"
      className="pt-8 border-t border-[#2D1B19] text-center"
    >
      <h2 className="font-display lowercase text-4xl sm:text-5xl leading-[0.95] tracking-[-0.02em]">
        job match
      </h2>
      <p className="mt-3 text-[16px] leading-[1.45]">
        Paste a job description to see which of my skills and projects match.
        Runs locally in your browser; nothing is stored.
      </p>

      <div className="glass-surface mt-4 rounded-[16px] border border-[#2D1B19] p-4 sm:p-5 text-left">
        <label
          htmlFor="jd-input"
          className="block text-[14px] font-semibold text-[#2D1B19] mb-1.5"
        >
          Job description
        </label>
        <textarea
          id="jd-input"
          rows={4}
          value={jd}
          onChange={(e) => setJd(e.target.value)}
          placeholder="Paste role requirements (e.g. Python, Next.js, FastAPI, SQLite, TensorFlow, TypeScript)..."
          className="w-full rounded-[12px] border border-[#2D1B19] bg-[#FEF8F7] px-4 py-2.5 text-[15px] text-[#2D1B19] placeholder:text-[#2D1B19]/50"
        />

        {result && (
          <div className="mt-4 space-y-3 text-[15px]">
            <div>
              <span className="font-semibold">Matched skills: </span>
              {result.matchedSkills.length > 0 ? (
                <span>{result.matchedSkills.join(", ")}</span>
              ) : (
                <span>No direct skill keywords matched yet.</span>
              )}
            </div>
            <div>
              <span className="font-semibold">Matched projects: </span>
              {result.matchedProjects.length > 0 ? (
                <span className="inline-flex flex-wrap gap-x-3 gap-y-1">
                  {result.matchedProjects.map((p) => (
                    <a
                      key={p.slug}
                      href={p.href}
                      className="underline underline-offset-4 hover:text-[#3300FF]"
                    >
                      {p.name}
                    </a>
                  ))}
                </span>
              ) : (
                <span>No direct project keywords matched yet.</span>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
