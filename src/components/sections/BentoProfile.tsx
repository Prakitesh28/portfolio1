import { ArrowUpRight, Award, GitCommitHorizontal, GraduationCap } from "lucide-react";
import type { ContributionDay, GitHubSnapshot, ProfileData } from "@/types/portfolio";

export interface BentoProfileProps {
  profile: ProfileData;
  github: GitHubSnapshot;
}

const LANG_COLORS = [
  "#F2C300",
  "#C8161D",
  "#3B82F6",
  "#10B981",
  "#F97316",
  "#E5E7EB",
];

function levelClass(level: ContributionDay["level"]): string {
  switch (level) {
    case 4:
      return "bg-[#F2C300] border-[#F2C300]";
    case 3:
      return "bg-[#D99B00] border-[#F2C300]/70";
    case 2:
      return "bg-[var(--kit-primary)] border-[var(--kit-primary)]";
    case 1:
      return "bg-[#7A1D24] border-white/25";
    default:
      return "bg-[#1A1A23] border-white/15";
  }
}

export function BentoProfile({ profile, github }: BentoProfileProps) {
  const interviewItems = profile.about.interview.slice(0, 2);
  const primaryEdu = profile.education[0];
  const linkedInCerts = profile.certifications.filter((c) =>
    c.source.includes("Profile.pdf")
  );

  const skillGroups = [
    { label: "Languages", items: profile.skills.languages },
    { label: "AI / ML", items: profile.skills.aiMl },
    { label: "Web", items: profile.skills.web },
    { label: "Tools", items: profile.skills.tools },
  ];

  // Group 371 contribution days into weekly columns
  const days = github.contributions.days;
  const weeks: ContributionDay[][] = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="scroll-mt-14 surface-ink bg-[#0B0B0F] text-[#F4F1EA] border-b-2 border-[#0B0B0F] pb-section-pad"
    >
      <div className="pb-container space-y-6">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b-2 border-white/20 pb-4">
          <div>
            <p className="font-mono text-[12px] font-bold uppercase tracking-[0.08em] text-[#F2C300]">
              03 · PROFILE · INTERVIEW, STACK &amp; STATS
            </p>
            <h2
              id="about-heading"
              className="mt-1 font-display text-[48px] uppercase tracking-[-0.01em] leading-[0.92] text-white"
            >
              BUILDER BENTO
            </h2>
          </div>

          <p className="font-sans text-[14px] text-[#F4F1EA]/85 max-w-[46ch] text-pretty">
            {profile.about.summary}
          </p>
        </div>

        {/* 12-Column Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Tile 1: 2 Short Q&As + Compact Education & LinkedIn Certifications */}
          <div className="lg:col-span-7 min-w-0 flex flex-col justify-between gap-4 bg-[#14141B] border-2 border-white/20 rounded-[2px] p-5">
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-white/15 pb-2">
                <h3 className="font-display text-[20px] uppercase tracking-[0.01em] text-white">
                  THE INTERVIEW
                </h3>
                <span className="font-mono text-[12px] font-bold uppercase text-[#F2C300]">
                  2 QUESTIONS
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {interviewItems.map((item, idx) => (
                  <article
                    key={item.id}
                    className="bg-[#0B0B0F] border-2 border-white/15 rounded-[2px] p-4 space-y-2"
                  >
                    <p className="font-mono text-[12px] font-bold uppercase tracking-[0.06em] text-[#F2C300]">
                      Q{idx + 1} · VOICE
                    </p>
                    <h4 className="font-sans font-bold text-[16px] leading-snug text-white">
                      {item.question}
                    </h4>
                    <p className="font-sans text-[14px] text-[#F4F1EA]/85 leading-relaxed text-pretty">
                      {item.answer}
                    </p>
                  </article>
                ))}
              </div>
            </div>

            {/* Compact Credentials Lines (Education + LinkedIn Certs only) */}
            <div className="pt-3 border-t border-white/15 space-y-2 text-[14px]">
              <div className="flex items-start gap-2.5">
                <GraduationCap
                  className="w-4 h-4 text-[#F2C300] shrink-0 mt-1"
                  aria-hidden="true"
                />
                <p className="font-sans text-[#F4F1EA]">
                  <strong className="font-mono text-[12px] uppercase text-[#F2C300] mr-2">
                    Education:
                  </strong>
                  {primaryEdu.institution} · {primaryEdu.degree} ({primaryEdu.period})
                </p>
              </div>

              <div className="flex items-start gap-2.5">
                <Award
                  className="w-4 h-4 text-[#F2C300] shrink-0 mt-1"
                  aria-hidden="true"
                />
                <p className="font-sans text-[#F4F1EA]">
                  <strong className="font-mono text-[12px] uppercase text-[#F2C300] mr-2">
                    Certifications:
                  </strong>
                  {linkedInCerts.map((c) => c.title).join(" · ")}
                </p>
              </div>
            </div>
          </div>

          {/* Tile 2: Skills Stack Block (Single Source of Truth) */}
          <div className="lg:col-span-5 min-w-0 bg-[#14141B] border-2 border-white/20 rounded-[2px] p-5 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between border-b border-white/15 pb-2">
              <h3 className="font-display text-[20px] uppercase tracking-[0.01em] text-white">
                SQUAD STACK
              </h3>
              <span className="font-mono text-[12px] font-bold uppercase text-[#F2C300]">
                VERIFIED TOOLS
              </span>
            </div>

            <div className="space-y-3">
              {skillGroups.map((group) => (
                <div key={group.label} className="space-y-1.5">
                  <p className="font-mono text-[12px] font-bold uppercase tracking-[0.06em] text-[#F2C300]">
                    {group.label}
                  </p>
                  <ul className="flex flex-wrap gap-1.5">
                    {group.items.map((skill) => (
                      <li
                        key={skill}
                        className="px-2 py-1 bg-[#0B0B0F] border border-white/20 rounded-[2px] font-mono text-[12px] text-[#F4F1EA]"
                      >
                        {skill}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* Tile 3: Compact Live GitHub Telemetry & Heatmap */}
          <div className="lg:col-span-12 min-w-0 bg-[#14141B] border-2 border-white/20 rounded-[2px] p-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center border-b border-white/15 pb-4">
              {/* Key Counters */}
              <div className="md:col-span-4 min-w-0 flex flex-wrap items-center gap-6">
                <div>
                  <span className="block font-mono text-[12px] uppercase text-[#F4F1EA]/75">
                    Public Repos
                  </span>
                  <span className="font-display text-[28px] leading-none text-[#F2C300]">
                    {github.user.publicRepos}
                  </span>
                </div>
                <div>
                  <span className="block font-mono text-[12px] uppercase text-[#F4F1EA]/75">
                    Year Contribs
                  </span>
                  <span className="font-display text-[28px] leading-none text-white">
                    {github.contributions.totalLastYear}
                  </span>
                </div>
                <div>
                  <span className="block font-mono text-[12px] uppercase text-[#F4F1EA]/75">
                    Original Indexed
                  </span>
                  <span className="font-display text-[28px] leading-none text-[#F2C300]">
                    {github.allNonForkReposCount}
                  </span>
                </div>
              </div>

              {/* Top Languages Proportional Bar */}
              <div className="md:col-span-4 min-w-0 space-y-2">
                <div className="flex items-center justify-between font-mono text-[12px]">
                  <span className="uppercase font-bold text-white">Top Languages</span>
                  <span className="text-[#F4F1EA]/75">@{github.user.login}</span>
                </div>
                <div
                  className="w-full h-3 bg-[#0B0B0F] border border-white/25 rounded-[2px] flex overflow-hidden"
                  role="img"
                  aria-label={`Top languages: ${github.topLanguages
                    .map((l) => `${l.name} ${l.percentage}%`)
                    .join(", ")}`}
                >
                  {github.topLanguages.map((lang, idx) => (
                    <div
                      key={lang.name}
                      style={{
                        width: `${Math.max(lang.percentage, 3)}%`,
                        backgroundColor: LANG_COLORS[idx % LANG_COLORS.length],
                      }}
                      title={`${lang.name}: ${lang.percentage}%`}
                      className="h-full border-r border-[#0B0B0F] last:border-r-0"
                    />
                  ))}
                </div>
                <div className="flex flex-wrap gap-x-3 gap-y-1 font-mono text-[12px] text-[#F4F1EA]/85">
                  {github.topLanguages.slice(0, 4).map((lang, idx) => (
                    <span key={lang.name} className="inline-flex items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className="w-2 h-2 inline-block"
                        style={{
                          backgroundColor: LANG_COLORS[idx % LANG_COLORS.length],
                        }}
                      />
                      <span>
                        {lang.name} {lang.percentage}%
                      </span>
                    </span>
                  ))}
                </div>
              </div>

              {/* Latest Commit */}
              <div className="md:col-span-4 min-w-0 bg-[var(--kit-primary-deep)] border-2 border-white/20 rounded-[2px] p-3">
                <div className="flex items-center justify-between gap-2 font-mono text-[12px]">
                  <span className="inline-flex items-center gap-1.5 font-bold uppercase text-[#F2C300]">
                    <GitCommitHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Latest Commit</span>
                  </span>
                  {github.latestCommit && (
                    <span className="px-1.5 py-0.5 bg-[#0B0B0F] text-[#F2C300] rounded-[2px]">
                      {github.latestCommit.sha}
                    </span>
                  )}
                </div>
                {github.latestCommit && (
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <p className="font-sans text-[14px] text-white truncate">
                      {github.latestCommit.message}
                    </p>
                    <a
                      href={github.latestCommit.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 inline-flex items-center gap-1 font-mono text-[12px] font-bold text-[#F2C300] hover:underline"
                    >
                      <span>Diff</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* 52-Week Contribution Heatmap */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[12px] font-bold uppercase tracking-[0.06em] text-white">
                  52-Week Contribution Heatmap ({github.contributions.totalLastYear} across{" "}
                  {github.contributions.days.length} days)
                </span>
                <div
                  className="flex items-center gap-1.5 font-mono text-[12px] text-[#F4F1EA]"
                  aria-label="Contribution intensity scale from Less to More"
                >
                  <span>Less</span>
                  {([0, 1, 2, 3, 4] as const).map((lvl) => (
                    <span
                      key={lvl}
                      className={`inline-flex items-center justify-center w-4 h-4 border text-[12px] font-bold ${levelClass(
                        lvl
                      )} ${lvl >= 3 ? "text-[#0B0B0F]" : "text-[#F4F1EA]"}`}
                    >
                      {lvl === 4 ? "+" : lvl}
                    </span>
                  ))}
                  <span>More</span>
                </div>
              </div>

              <div className="w-full overflow-x-auto pb-1">
                <div
                  className="inline-flex gap-1 min-w-max"
                  role="grid"
                  aria-label="GitHub 52-week contribution calendar"
                >
                  {weeks.map((week, wIdx) => (
                    <div key={wIdx} className="flex flex-col gap-1" role="row">
                      {week.map((day) => (
                        <div
                          key={day.date}
                          role="gridcell"
                          tabIndex={-1}
                          aria-label={`${day.date}: ${day.count} contributions`}
                          title={`${day.date}: ${day.count} contributions`}
                          className={`w-3 h-3 border ${levelClass(day.level)}`}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
