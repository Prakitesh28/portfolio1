import Image from "next/image";
import { ArrowDown, ArrowUpRight, MapPin } from "lucide-react";
import { MagneticButton } from "@/components/ui/MagneticButton";
import type { GitHubSnapshot, ProfileData } from "@/types/portfolio";

export function EditorialCover({ profile, github }: { profile: ProfileData; github: GitHubSnapshot }) {
  return (
    <section
      id="cover"
      aria-labelledby="cover-title"
      className="editorial-cover relative min-h-[calc(100svh-56px)] overflow-hidden bg-[var(--ink)] text-white border-b-2 border-[var(--ink)]"
      data-enter=""
    >
      <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute right-[-8%] top-[-7%] h-[92%] w-[44%] overflow-hidden lg:right-[8%] lg:w-[34%]">
          <Image
            src="/portrait/me-1600.avif"
            alt=""
            fill
            sizes="(max-width: 1024px) 44vw, 34vw"
            priority
            className="object-contain object-bottom grayscale contrast-125"
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(11,11,15,.9)_0%,transparent_55%)]" />
        </div>
        <div className="absolute bottom-0 right-0 hidden h-24 w-[52%] bg-[var(--kit-primary)] lg:block" />
      </div>

      <div className="relative mx-auto min-h-[calc(100svh-56px)] max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="grid min-h-[calc(100svh-56px)] grid-cols-1 grid-rows-[auto_1fr_auto] lg:grid-cols-12">
          <header className="col-span-full flex items-start justify-between border-b border-white/20 py-4">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-gold">Issue 01 / Builder edition</p>
            <p className="hidden items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] sm:flex"><MapPin className="h-3.5 w-3.5 text-gold" />{profile.location.display}</p>
          </header>

          <div className="col-span-full grid items-end gap-5 py-8 lg:grid-cols-12 lg:gap-8 lg:py-10">
            <div className="relative z-10 lg:col-span-9">
              <p className="mb-4 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-gold">Full-stack engineering × Applied AI</p>
              <h1 id="cover-title" className="cover-name font-display text-[clamp(5.2rem,15vw,13.5rem)] uppercase leading-[0.72] tracking-[-0.055em] text-white">
                PRAKI<br /><span className="relative ml-[.42em] text-white">TESH</span>
              </h1>
              <p className="mt-5 font-mono text-[12px] font-bold uppercase tracking-[0.14em] text-gold">Prakitesh Bakshi</p>
            </div>

            <aside className="relative z-20 lg:col-span-3">
              <div className="border-l-4 border-gold bg-[rgba(11,11,15,.82)] pl-4 py-1">
                <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-gold">The lead story</p>
                <h2 className="mt-2 max-w-[11ch] font-display text-[clamp(2.4rem,4.2vw,4.6rem)] uppercase leading-[0.84] tracking-[-0.02em]">
                  Shipping useful systems.
                </h2>
              </div>
              <p className="mt-5 max-w-[38rem] text-pretty text-[14px] leading-6 text-white/78">Computer Science &amp; Business Systems undergraduate building full-stack applications and applied AI/ML systems.</p>
              <p className="mt-3 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-gold">Available for software development &amp; AI/ML internships</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <MagneticButton variant="gold" href="#work">Explore work</MagneticButton>
                <MagneticButton variant="ink" href="#contact">Hire me</MagneticButton>
              </div>
            </aside>
          </div>

          <footer className="col-span-full grid grid-cols-2 items-end border-t border-white/20 py-4 lg:grid-cols-12">
            <div className="lg:col-span-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/50">Now in progress</p>
              <p className="mt-1 max-w-[24ch] truncate font-mono text-[10px] font-bold uppercase text-gold">{github.nowBuilding[0]?.title ?? "Open source"}</p>
            </div>
            <div className="hidden lg:col-span-6 lg:flex lg:justify-center">
              <a href="#work" className="inline-flex flex-col items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-white/70"><span>Turn the page</span><ArrowDown className="h-4 w-4" /></a>
            </div>
            <div className="flex items-end justify-end lg:col-span-3">
              <a href={profile.contact.linkedinUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 border-b border-gold pb-1 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-gold">LinkedIn <ArrowUpRight className="h-3.5 w-3.5" /></a>
            </div>
          </footer>
        </div>
      </div>
    </section>
  );
}
