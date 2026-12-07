import { ArrowUp, ArrowUpRight, Download, Github, Linkedin, Mail } from "lucide-react";
import type { ReactNode } from "react";
import type { ProfileData } from "@/types/portfolio";

export function EditorialContact({ profile, monogramSlot, barcodeSlot }: { profile: ProfileData; monogramSlot: ReactNode; barcodeSlot: ReactNode }) {
  return (
    <>
      <section id="contact" aria-labelledby="contact-title" className="scroll-mt-14 border-b-2 border-[var(--ink)] bg-[var(--paper)] text-[var(--ink)]">
        <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
          <header className="grid border-b-2 border-[var(--ink)] pb-6 lg:grid-cols-12">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--kit-primary)] lg:col-span-12">04 / Final notice</p>
            <h2 id="contact-title" className="mt-3 font-display text-[clamp(4.5rem,12vw,11rem)] uppercase leading-[0.76] tracking-[-0.035em] lg:col-span-9">Let’s make<br />something real.</h2>
            <p className="mt-6 max-w-[34ch] self-end text-pretty text-[15px] leading-7 lg:col-span-3 lg:mt-0">Available for software development and Applied AI/ML internship conversations.</p>
          </header>

          <div className="grid gap-8 py-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--kit-primary)]">Direct line</p>
              <a href={`mailto:${profile.contact.email}`} className="mt-4 block break-all border-b-4 border-[var(--ink)] pb-3 font-display text-[clamp(2.2rem,5.7vw,6rem)] uppercase leading-[0.9] tracking-[-0.02em] transition-colors hover:text-[var(--kit-primary)]">{profile.contact.email}</a>
              <div className="mt-6 flex flex-wrap gap-3">
                <a href={`mailto:${profile.contact.email}`} className="inline-flex min-h-12 items-center gap-2 border-2 border-[var(--ink)] bg-[var(--kit-primary)] px-5 font-mono text-[12px] font-bold uppercase text-white shadow-[4px_4px_0_var(--ink)]"><Mail className="h-4 w-4" />Send email</a>
                <a href="/cv.pdf" download="Prakitesh_Bakshi_CV.pdf" className="inline-flex min-h-12 items-center gap-2 border-2 border-[var(--ink)] bg-white px-5 font-mono text-[12px] font-bold uppercase shadow-[4px_4px_0_var(--ink)]"><Download className="h-4 w-4" />Download CV</a>
              </div>
            </div>

            <nav aria-label="Social links" className="lg:col-span-5">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--kit-primary)]">Elsewhere</p>
              <div className="mt-4 border-t-2 border-[var(--ink)]">
                <a href={profile.contact.githubUrl} target="_blank" rel="noopener noreferrer" className="flex min-h-16 items-center justify-between border-b-2 border-[var(--ink)] font-mono text-[13px] font-bold uppercase"><span className="flex items-center gap-3"><Github className="h-5 w-5" />GitHub / @{profile.contact.githubUsername}</span><ArrowUpRight className="h-5 w-5" /></a>
                <a href={profile.contact.linkedinUrl} target="_blank" rel="noopener noreferrer" className="flex min-h-16 items-center justify-between border-b-2 border-[var(--ink)] font-mono text-[13px] font-bold uppercase"><span className="flex items-center gap-3"><Linkedin className="h-5 w-5" />LinkedIn / Prakitesh Bakshi</span><ArrowUpRight className="h-5 w-5" /></a>
                <a href={profile.contact.leetcodeUrl} target="_blank" rel="noopener noreferrer" className="flex min-h-16 items-center justify-between border-b-2 border-[var(--ink)] font-mono text-[13px] font-bold uppercase"><span>LeetCode / @{profile.contact.leetcodeHandle}</span><ArrowUpRight className="h-5 w-5" /></a>
              </div>
            </nav>
          </div>
        </div>
      </section>

      <footer aria-label="Back cover" className="bg-[var(--ink)] text-white">
        <div className="mx-auto grid max-w-[1440px] gap-8 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:px-10">
          <div className="flex items-center gap-3 lg:col-span-5">{monogramSlot}<p className="font-mono text-[11px] font-bold uppercase leading-5 tracking-[0.12em]">Prakitesh Bakshi<br /><span className="text-[#f2c300]">Issue 01 / 2026</span></p></div>
          <div className="lg:col-span-4">{barcodeSlot}</div>
          <div className="flex justify-start lg:col-span-3 lg:justify-end"><a href="#cover" className="inline-flex min-h-12 items-center gap-2 border-2 border-white px-4 font-mono text-[11px] font-bold uppercase tracking-[0.08em] hover:bg-[#f2c300] hover:text-[var(--ink)]"><ArrowUp className="h-4 w-4" />Back to top</a></div>
        </div>
      </footer>
    </>
  );
}
