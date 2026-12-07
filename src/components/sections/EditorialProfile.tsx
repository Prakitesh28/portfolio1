import { ArrowUpRight, GitCommitHorizontal, GraduationCap } from "lucide-react";
import type { GitHubSnapshot, ProfileData } from "@/types/portfolio";

export function EditorialProfile({ profile, github }: { profile: ProfileData; github: GitHubSnapshot }) {
  const education = profile.education;
  const groups = [
    ["Languages", profile.skills.languages],
    ["AI / ML", profile.skills.aiMl],
    ["Frontend", profile.skills.web],
    ["Data & tools", profile.skills.tools],
  ] as const;

  return (
    <section id="about" aria-labelledby="profile-title" className="scroll-mt-14 border-b-2 border-[var(--ink)] bg-[var(--ink)] text-white">
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
        <header className="grid border-b border-white/25 pb-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#f2c300]">03 / Profile index</p>
            <h2 id="profile-title" className="mt-2 font-display text-[clamp(4rem,9vw,8.5rem)] uppercase leading-[0.78] tracking-[-0.03em]">Build. Learn.<br /><span className="text-[var(--kit-primary)]">Repeat.</span></h2>
          </div>
          <p className="mt-6 max-w-[48ch] self-end text-pretty text-[15px] leading-7 text-white/75 lg:col-span-4 lg:mt-0">{profile.about.summary}</p>
        </header>

        <div className="grid gap-0 border-b border-white/25 lg:grid-cols-12">
          <div className="border-b border-white/25 py-8 lg:col-span-7 lg:border-b-0 lg:border-r lg:pr-8">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#f2c300]">Background / Interview</p>
            <div className="mt-5 grid gap-8 sm:grid-cols-2">
              {profile.about.interview.map((item, index) => (
                <article key={item.id}>
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-white/45">0{index + 1} / Answer</p>
                  <h3 className="mt-3 font-sans text-[18px] font-semibold leading-6">{item.question}</h3>
                  <p className="mt-3 text-pretty text-[14px] leading-6 text-white/68">{item.answer}</p>
                </article>
              ))}
            </div>
          </div>

          <aside className="py-8 lg:col-span-5 lg:pl-8">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#f2c300]">Education / Journey</p>
            <div className="mt-5 space-y-5">
              {education.map((edu, index) => (
                <article key={edu.institution} className="grid grid-cols-[44px_1fr] gap-3">
                  <div className="font-mono text-[11px] font-bold text-[#f2c300]">0{index + 1}</div>
                  <div>
                    <h3 className="font-sans text-[15px] font-bold leading-5">{edu.institution}</h3>
                    <p className="mt-1 text-[13px] leading-5 text-white/65">{edu.degree}</p>
                    <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.08em] text-white/45">{edu.period}{edu.score ? ` / ${edu.score}` : ""}</p>
                  </div>
                </article>
              ))}
            </div>
          </aside>
        </div>

        <div className="grid border-b border-white/25 lg:grid-cols-12">
          <div className="border-b border-white/25 py-8 lg:col-span-8 lg:border-b-0 lg:border-r lg:pr-8">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#f2c300]">Technical index</p>
            <div className="mt-5 divide-y divide-white/15">
              {groups.map(([label, items]) => (
                <div key={label} className="grid gap-3 py-4 sm:grid-cols-[140px_1fr]">
                  <p className="font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-white/48">{label}</p>
                  <p className="font-mono text-[12px] leading-6 text-white/92">{items.join("  /  ")}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="py-8 lg:col-span-4 lg:pl-8">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#f2c300]">Open source</p>
            <div className="mt-5 grid grid-cols-2 gap-px bg-white/15 border border-white/15">
              <div className="bg-[var(--ink)] p-4"><p className="font-display text-4xl text-[#f2c300]">{github.user.publicRepos}</p><p className="mt-1 font-mono text-[10px] uppercase text-white/55">Public repos</p></div>
              <div className="bg-[var(--ink)] p-4"><p className="font-display text-4xl">{github.contributions.totalLastYear}</p><p className="mt-1 font-mono text-[10px] uppercase text-white/55">Contributions</p></div>
            </div>
            <div className="mt-5 border-l-4 border-[var(--kit-primary)] pl-4">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#f2c300]">GSSoC 2026</p>
              <p className="mt-2 text-[14px] leading-6 text-white/78">Open-source contributor in AI Agents and Open Source; work also includes contributions to AlgoMate.</p>
            </div>
            {github.latestCommit && <a href={github.latestCommit.url} target="_blank" rel="noopener noreferrer" className="mt-5 flex items-start gap-3 border-t border-white/20 pt-4"><GitCommitHorizontal className="mt-1 h-4 w-4 shrink-0 text-[#f2c300]" /><span><span className="block font-mono text-[10px] uppercase text-white/45">Latest commit / {github.latestCommit.sha}</span><span className="mt-1 block text-[13px] leading-5 text-white/85">{github.latestCommit.message}</span></span><ArrowUpRight className="ml-auto h-4 w-4 shrink-0 text-[#f2c300]" /></a>}
          </div>
        </div>

        <div className="grid gap-6 pt-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#f2c300]">Experience</p>
            {profile.experience.map((exp) => (
              <article key={exp.organization} className="mt-4 border-l-2 border-[var(--kit-primary)] pl-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-white/45">{exp.period}</p>
                <h3 className="mt-1 font-sans text-[16px] font-bold">{exp.organization}</h3>
                <p className="mt-1 text-[13px] text-white/68">{exp.role}</p>
              </article>
            ))}
          </div>
          <blockquote className="border-t-4 border-[#f2c300] pt-4 lg:col-span-4">
            <p className="font-display text-[clamp(2.2rem,4vw,4.5rem)] uppercase leading-[0.88]">“I build by doing.”</p>
          </blockquote>
        </div>
      </div>
    </section>
  );
}
