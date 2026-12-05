import Image from "next/image";
import { RotatingBadge } from "@/components/ui/RotatingBadge";
import { MagneticButton } from "@/components/ui/MagneticButton";
import type { EditorialData, GitHubSnapshot, ProfileData } from "@/types/portfolio";

export interface CoverHeroProps {
  profile: ProfileData;
  editorial: EditorialData;
  github: GitHubSnapshot;
}

export function CoverHero({ profile, editorial, github }: CoverHeroProps) {
  const nowBuildingItems = github.nowBuilding.slice(0, 3);
  const tickerItems = [
    ...profile.skills.languages.slice(0, 4),
    ...editorial.projects.map((p) => p.displayTitle),
    ...profile.skills.aiMl.slice(0, 4),
    ...profile.skills.web.slice(0, 4),
  ];

  const headlineLines = editorial.coverHeadline.split("&").map((part, idx, arr) =>
    idx < arr.length - 1 ? `${part.trim()} &` : part.trim()
  );

  return (
    <section
      id="cover"
      aria-labelledby="cover-masthead"
      className="scroll-mt-14 surface-ink relative w-full min-h-[calc(100svh-56px)] flex flex-col justify-between overflow-x-clip bg-[#0B0B0F] text-white border-b-2 border-[#0B0B0F]"
    >
      {/* Cover Field */}
      <div className="relative flex-1 flex flex-col justify-between overflow-hidden">
        {/* Subtle Left Duotone Portrait Accent Panel (below masthead band, behind callouts) */}
        <div
          aria-hidden="true"
          className="hidden lg:block absolute top-44 bottom-0 left-0 w-[26%] pointer-events-none opacity-35 mix-blend-luminosity z-0"
        >
          <Image
            src="/portrait/duotone-1080.webp"
            alt=""
            fill
            sizes="26vw"
            className="object-cover object-top grayscale contrast-125"
          />
          <div className="absolute inset-0 bg-[var(--kit-primary)] mix-blend-multiply opacity-85" />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#0B0B0F]/45 to-[#0B0B0F]" />
        </div>

        {/* Layer 1: Giant Pure-White Masthead inside Saturated Red/Blue Band */}
        <div className="relative z-10 w-full bg-[var(--kit-primary)] border-b-2 border-[#0B0B0F] pt-3 pb-7 sm:pt-4 sm:pb-12 lg:pb-16">
          <div className="pb-container">
            <h1
              id="cover-masthead"
              className="font-display uppercase text-white text-center select-none w-full leading-[0.86] tracking-[-0.01em]"
              style={{ fontSize: "clamp(4.25rem, 17vw, 15rem)" }}
            >
              {profile.mastheadName}
            </h1>
          </div>
        </div>

        {/* Layer 2 & 3: Portrait Cutout + Callouts + Cover Headline Overlapping Masthead Baseline */}
        <div className="relative z-20 pb-container -mt-5 sm:-mt-12 lg:-mt-20 pb-5 lg:pb-7 flex-1 flex items-end">
          <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-end">
            {/* Left: NOW BUILDING! Callout Box (max 3 bullets) */}
            <aside
              aria-label="Now building on GitHub"
              className="order-2 lg:order-1 lg:col-span-4 bg-[var(--kit-primary-deep)] text-white border-2 border-[#F4F1EA]/30 rounded-[2px] p-4 shadow-[6px_6px_0_#0B0B0F]"
            >
              <div className="flex items-center justify-between gap-2 border-b border-white/25 pb-2 mb-3">
                <h2 className="font-display text-[20px] uppercase tracking-[0.01em] text-white leading-none">
                  NOW BUILDING!
                </h2>
                <span className="font-mono text-[12px] font-bold text-[#F2C300] uppercase tracking-[0.06em]">
                  LIVE REPOS
                </span>
              </div>
              <ul className="space-y-2">
                {nowBuildingItems.map((item) => (
                  <li key={item.repo} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-1.5 w-2 h-2 rounded-full bg-[#F2C300] shrink-0"
                    />
                    <div className="min-w-0">
                      <span className="font-mono font-bold text-[12px] uppercase tracking-[0.04em] text-[#F2C300] block leading-tight">
                        {item.title}
                      </span>
                      <span className="font-sans text-[14px] text-[#F4F1EA] leading-snug line-clamp-1">
                        {item.detail}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </aside>

            {/* Center: Portrait Cutout Overlapping Masthead + Rotating Print Badge */}
            <div className="order-1 lg:order-2 lg:col-span-4 relative flex flex-col items-center justify-end">
              <div className="relative w-[min(72vw,280px)] sm:w-[310px] lg:w-[350px] mx-auto">
                <div
                  style={{
                    WebkitMaskImage:
                      "linear-gradient(to bottom, black 78%, transparent 100%)",
                    maskImage:
                      "linear-gradient(to bottom, black 78%, transparent 100%)",
                  }}
                >
                  <Image
                    src="/portrait/me-2400.png"
                    alt="Prakitesh Bakshi — Full-Stack & Applied AI/ML Builder"
                    width={2400}
                    height={2400}
                    priority
                    fetchPriority="high"
                    sizes="(max-width: 768px) 72vw, 350px"
                    className="w-full h-auto object-contain drop-shadow-[0_16px_28px_rgba(0,0,0,0.85)] select-none"
                  />
                </div>

                <div className="hidden sm:block absolute -right-4 bottom-6 z-30">
                  <RotatingBadge text={editorial.rotatingBadgeText} size={112} />
                </div>
              </div>

              <div className="sm:hidden mt-2">
                <RotatingBadge text={editorial.rotatingBadgeText} size={96} />
              </div>
            </div>

            {/* Right: ONE Cover Headline + ONE Pull Quote + Primary CTA */}
            <div className="order-3 lg:col-span-4 flex flex-col justify-end gap-4">
              <div className="bg-[#0B0B0F]/95 border-l-4 border-[var(--kit-primary)] pl-4 py-1 overflow-hidden">
                <h2
                  className="font-display uppercase text-white leading-[0.9] tracking-[-0.01em] pb-reveal-line"
                  style={{ fontSize: "clamp(2.1rem, 3.6vw, 3rem)" }}
                >
                  {headlineLines.map((line, idx) => (
                    <span key={idx} className="block">
                      {line}
                    </span>
                  ))}
                </h2>
                <p className="mt-2 font-sans text-[14px] text-[#F4F1EA]/90 leading-relaxed text-pretty">
                  {profile.headline}
                </p>
              </div>

              {/* ONE Pull Quote */}
              <div className="bg-[#0B0B0F]/95 px-4 py-3 border-y-2 border-white">
                <div className="flex items-center gap-2 mb-1">
                  <span
                    aria-hidden="true"
                    className="font-display text-[20px] leading-none text-[#F2C300]"
                  >
                    +
                  </span>
                  <span className="font-mono font-bold text-[12px] uppercase tracking-[0.08em] text-[#F2C300]">
                    BUILDER SPEAKS!
                  </span>
                </div>
                <blockquote className="font-display uppercase text-[28px] tracking-[-0.01em] leading-none text-white">
                  &ldquo;{profile.about.voiceQuote}&rdquo;
                </blockquote>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <MagneticButton variant="primary" href="#work">
                  View work
                </MagneticButton>
                <MagneticButton variant="secondary" href="#contact">
                  Hire me
                </MagneticButton>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Thin Bottom Edge Ticker Strip */}
      <div
        aria-label="Skills and featured projects ticker"
        className="pb-marquee-group relative z-30 w-full bg-[#F2C300] text-[#0B0B0F] border-t-2 border-[#0B0B0F] overflow-hidden select-none"
      >
        <div className="pb-marquee-track flex w-max items-center py-2">
          {[0, 1].map((dupIdx) => (
            <ul
              key={dupIdx}
              aria-hidden={dupIdx === 1}
              className="flex items-center shrink-0"
            >
              {tickerItems.map((item, idx) => (
                <li
                  key={`${dupIdx}-${idx}`}
                  className="inline-flex items-center shrink-0"
                >
                  <span className="font-mono font-bold text-[12px] uppercase tracking-[0.06em] px-3 whitespace-nowrap">
                    {item}
                  </span>
                  <span
                    aria-hidden="true"
                    className="text-[var(--kit-primary)] text-[12px] leading-none"
                  >
                    &#9662;
                  </span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
