import Image from "next/image";
import { ArrowDown, ArrowUpRight, MapPin } from "lucide-react";
import { MagneticButton } from "@/components/ui/MagneticButton";
import type { GitHubSnapshot, ProfileData } from "@/types/portfolio";

export function EditorialCover({ profile, github }: { profile: ProfileData; github: GitHubSnapshot }) {
  return (
    <section id="cover" aria-labelledby="cover-title" className="relative min-h-[calc(100svh-56px)] overflow-hidden bg-[var(--ink)] text-white border-b-2 border-[var(--ink)]">
      <div className="absolute inset-y-0 left-0 hidden w-[28%] border-r border-white/15 lg:block">
        <div className="absolute inset-0 bg-[var(--kit-primary)] opacity-90" />
        <Image src="/portrait/duotone-1600.avif" alt="" fill sizes="28vw" priority className="object-cover object-top grayscale mix-blend-multiply opacity-75" />
      </div>

      <div className="relative mx-auto min-h-[calc(100svh-56px)] max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="grid min-h-[calc(100svh-56px)] grid-cols-1 grid-rows-[auto_1fr_auto] lg:grid-cols-12">
          <header className="col-span-full flex items-start justify-between border-b border-white/20 py-4 lg:col-span-12">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#f2c300]">Issue 01 / Builder edition</p>
            <p className="hidden items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] sm:flex"><MapPin className="h-3.5 w-3.5" />{profile.location.display}</p>
          </header>

          <div className="col-span-full grid items-end gap-5 py-8 lg:grid-cols-12 lg:gap-6 lg:py-10">
            <div className="lg:col-span-7 lg:pr-8">
              <p className="mb-3 font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#f2c300]">Full-stack engineering × Applied AI</p>
              <h1 id="cover-title" className="font-display text-[clamp(5.2rem,14.5vw,13rem)] uppercase leading-[0.76] tracking-[-0.035em] text-white">
                PRAK<br /><span className="text-[var(--kit-primary)]">ITESH</span>
              </h1>
              <p className="sr-only">Prakitesh Bakshi</p>
            </div>

            <div className="hidden h-full items-end lg:col-span-2 lg:flex">
              <div className="mb-2 rotate-[-90deg] origin-bottom-left whitespace-nowrap font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-white/55">
                Software engineer / India / 2026
              </div>
            </div>

            <div className="lg:col-span-3">
              <div className="border-l-4 border-[var(--kit-primary)] pl-4">
                <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#f2c300]">The lead story</p>
                <h2 className="mt-2 max-w-[12ch] font-display text-[clamp(2.2rem,4vw,4.5rem)] uppercase leading-[0.86] tracking-[-0.02em]">
                  Shipping useful systems.
                </h2>
              </div>
              <p className="mt-5 max-w-[39rem] text-pretty text-[15px] leading-7 text-white/78">{profile.roleTagline}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <MagneticButton variant="gold" href="#work">Explore work</MagneticButton>
                <MagneticButton variant="ink" href="#contact">Start a conversation</MagneticButton>
              </div>
            </div>
          </div>

          <footer className="col-span-full grid grid-cols-2 items-end border-t border-white/20 py-4 lg:grid-cols-12">
            <div className="lg:col-span-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/50">Now in progress</p>
              <p className="mt-1 font-mono text-xs font-bold uppercase text-[#f2c300]">{github.nowBuilding[0]?.title ?? "Open source"}</p>
            </div>
            <div className="hidden lg:col-span-6 lg:flex lg:justify-center">
              <a href="#work" className="inline-flex flex-col items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-white/70"><span>Turn the page</span><ArrowDown className="h-4 w-4" /></a>
            </div>
            <div className="flex items-end justify-end lg:col-span-3">
              <a href={profile.contact.linkedinUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 border-b border-[#f2c300] pb-1 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#f2c300]">LinkedIn <ArrowUpRight className="h-3.5 w-3.5" /></a>
            </div>
          </footer>
        </div>
      </div>
    </section>
  );
}
