import { getEditorial, getProfile } from "@/lib/portfolio";
import type { EditorialData, ProfileData } from "@/types/portfolio";

export interface PrintResumeProps {
  profile?: ProfileData;
  editorial?: EditorialData;
}

export function PrintResume({
  profile = getProfile(),
  editorial = getEditorial(),
}: PrintResumeProps) {
  const allSkills = [
    { label: "Languages", items: profile.skills.languages },
    { label: "AI / ML", items: profile.skills.aiMl },
    { label: "Web", items: profile.skills.web },
    { label: "Tools & Cloud", items: profile.skills.tools },
  ];

  return (
    <aside
      aria-label="Printable one-page resume"
      className="hidden print:block print-resume-page font-sans text-[#0B0B0F] bg-white"
    >
      {/* Header */}
      <header className="border-b-2 border-[#0B0B0F] pb-2.5 mb-3 flex items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl uppercase tracking-tight leading-none text-[#0B0B0F]">
            {profile.name}
          </h2>
          <p className="text-[9.5pt] font-semibold text-[#C8161D] mt-1">
            {profile.headline}
          </p>
        </div>
        <div className="text-right font-mono text-[8.5pt] leading-snug text-[#0B0B0F]">
          <div>{profile.location.display}</div>
          <div>{profile.contact.email}</div>
          <div>
            github.com/{profile.contact.githubUsername} · leetcode.com/u/
            {profile.contact.leetcodeHandle}
          </div>
        </div>
      </header>

      {/* Summary */}
      <section className="mb-2.5">
        <h3 className="font-mono font-bold text-[10pt] uppercase tracking-[0.08em] border-b border-[#0B0B0F]/30 pb-0.5 mb-1">
          Summary
        </h3>
        <p className="text-[8.8pt] leading-snug">{profile.about.summary}</p>
      </section>

      {/* Education */}
      <section className="mb-2.5">
        <h3 className="font-mono font-bold text-[10pt] uppercase tracking-[0.08em] border-b border-[#0B0B0F]/30 pb-0.5 mb-1">
          Education
        </h3>
        <div className="space-y-1">
          {profile.education.map((edu) => (
            <div
              key={`${edu.institution}-${edu.degree}`}
              className="flex items-baseline justify-between gap-2 text-[8.8pt]"
            >
              <div>
                <span className="font-bold">{edu.institution}</span> —{" "}
                <span>{edu.degree}</span>
                {edu.score ? (
                  <span className="font-mono text-[8.2pt]"> ({edu.score})</span>
                ) : null}
              </div>
              <span className="font-mono text-[8pt] shrink-0">{edu.period}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Experience */}
      <section className="mb-2.5">
        <h3 className="font-mono font-bold text-[10pt] uppercase tracking-[0.08em] border-b border-[#0B0B0F]/30 pb-0.5 mb-1">
          Experience
        </h3>
        <div className="space-y-1.5">
          {profile.experience.map((exp) => (
            <div key={`${exp.organization}-${exp.role}`} className="text-[8.7pt]">
              <div className="flex items-baseline justify-between gap-2">
                <div>
                  <span className="font-bold">{exp.role}</span> ·{" "}
                  <span>{exp.organization}</span>
                  {exp.tracks?.length ? (
                    <span className="font-mono text-[8pt]">
                      {" "}
                      ({exp.tracks.join(", ")})
                    </span>
                  ) : null}
                </div>
                <span className="font-mono text-[8pt] shrink-0">
                  {exp.period ?? "Completed"}
                </span>
              </div>
              <ul className="list-disc pl-4 mt-0.5 space-y-0.5">
                {exp.bullets.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Projects */}
      <section className="mb-2.5">
        <h3 className="font-mono font-bold text-[10pt] uppercase tracking-[0.08em] border-b border-[#0B0B0F]/30 pb-0.5 mb-1">
          Selected Projects
        </h3>
        <div className="space-y-1.5">
          {editorial.projects.map((proj) => (
            <div key={proj.slug} className="text-[8.6pt]">
              <div className="flex items-baseline justify-between gap-2">
                <div>
                  <span className="font-bold">{proj.displayTitle}</span>
                  <span className="font-mono text-[7.8pt] text-[#3A3A44]">
                    {" "}
                    [{proj.stack.slice(0, 6).join(", ")}]
                  </span>
                </div>
                <span className="font-mono text-[7.8pt] shrink-0">
                  {(proj.liveUrl ?? proj.repoUrl).replace(/^https?:\/\//i, "")}
                </span>
              </div>
              <p className="leading-snug mt-0.5">{proj.deck}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Technical Skills & Certifications */}
      <div className="grid grid-cols-12 gap-3">
        <section className="col-span-7">
          <h3 className="font-mono font-bold text-[10pt] uppercase tracking-[0.08em] border-b border-[#0B0B0F]/30 pb-0.5 mb-1">
            Technical Skills
          </h3>
          <div className="space-y-0.5 text-[8.4pt]">
            {allSkills.map((group) => (
              <div key={group.label}>
                <span className="font-bold">{group.label}:</span>{" "}
                <span>{group.items.join(", ")}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="col-span-5">
          <h3 className="font-mono font-bold text-[10pt] uppercase tracking-[0.08em] border-b border-[#0B0B0F]/30 pb-0.5 mb-1">
            Certifications
          </h3>
          <ul className="space-y-0.5 text-[8.3pt]">
            {profile.certifications.map((cert) => (
              <li key={`${cert.title}-${cert.issuer}`}>
                <span className="font-semibold">{cert.title}</span> —{" "}
                <span>{cert.issuer}</span>
                {cert.year ? ` (${cert.year})` : ""}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </aside>
  );
}
