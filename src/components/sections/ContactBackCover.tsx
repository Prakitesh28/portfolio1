import {
  ArrowUp,
  ArrowUpRight,
  FileDown,
  Github,
  Linkedin,
  Mail,
} from "lucide-react";
import type { ReactNode } from "react";
import { MagneticButton } from "@/components/ui/MagneticButton";
import type { EditorialData, ProfileData } from "@/types/portfolio";
import {
  ContactNoteForm,
  CopyEmailButton,
  PrintIssueButton,
} from "./ContactNoteClient";

export interface ContactBackCoverProps {
  profile: ProfileData;
  editorial: EditorialData;
  monogramSlot: ReactNode;
  barcodeSlot: ReactNode;
}

export function ContactBackCover({
  profile,
  editorial,
  monogramSlot,
  barcodeSlot,
}: ContactBackCoverProps) {
  return (
    <>
      <section
        id="contact"
        aria-labelledby="contact-heading"
        className="scroll-mt-14 bg-[var(--paper)] text-[var(--ink)] border-b-2 border-[#0B0B0F] pb-section-pad"
      >
        <div className="pb-container space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b-2 border-[#0B0B0F] pb-4">
            <div>
              <p className="font-mono text-[12px] font-bold uppercase tracking-[0.08em] text-[var(--kit-primary)]">
                04 · CONTACT · HIRE &amp; CV
              </p>
              <h2
                id="contact-heading"
                className="mt-1 font-display text-[48px] uppercase tracking-[-0.01em] leading-[0.92] text-[#0B0B0F]"
              >
                OPEN FOR INTERNSHIPS
              </h2>
            </div>

            <p className="font-sans text-[16px] text-[#3A3A44] max-w-[44ch] text-pretty">
              Seeking Software Development and Applied AI/ML internship roles.
              Reach out directly or download the combined CV PDF.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-4">
              <div className="bg-[#0B0B0F] text-[#F4F1EA] border-2 border-[#0B0B0F] rounded-[2px] shadow-[6px_6px_0_var(--kit-primary)] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[12px]">
                  <span className="font-bold uppercase tracking-[0.08em] text-[#F2C300]">
                    DIRECT LINE · EMAIL
                  </span>
                  <span className="text-[#F4F1EA]/80">
                    {profile.location.display}
                  </span>
                </div>

                <p className="font-display text-[clamp(1.5rem,3vw,2rem)] tracking-[-0.01em] text-white break-all leading-tight">
                  {profile.contact.email}
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <CopyEmailButton email={profile.contact.email} />

                  <a
                    href={`mailto:${profile.contact.email}`}
                    className="min-h-[44px] px-4 py-2 inline-flex items-center gap-2 bg-[var(--kit-primary)] text-white border-2 border-white/25 rounded-[2px] hover:bg-[var(--kit-primary-hover)] font-mono font-bold text-[12px] uppercase tracking-[0.06em] transition-colors duration-[400ms]"
                  >
                    <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Open Mail App</span>
                  </a>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <MagneticButton
                  variant="secondary"
                  href={profile.contact.githubUrl}
                  external
                  target="_blank"
                  rel="noopener noreferrer"
                  className="justify-between w-full"
                >
                  <span className="inline-flex items-center gap-2">
                    <Github className="w-4 h-4" aria-hidden="true" />
                    <span>GitHub (@{profile.contact.githubUsername})</span>
                  </span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </MagneticButton>

                <MagneticButton
                  variant="secondary"
                  href={profile.contact.linkedinUrl}
                  external
                  target="_blank"
                  rel="noopener noreferrer"
                  className="justify-between w-full"
                >
                  <span className="inline-flex items-center gap-2">
                    <Linkedin className="w-4 h-4" aria-hidden="true" />
                    <span>LinkedIn Profile</span>
                  </span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </MagneticButton>

                <MagneticButton
                  variant="primary"
                  href="/cv.pdf"
                  download="Prakitesh_Bakshi_CV.pdf"
                  external
                  className="justify-between w-full"
                >
                  <span className="inline-flex items-center gap-2">
                    <FileDown className="w-4 h-4" aria-hidden="true" />
                    <span>Download CV (PDF)</span>
                  </span>
                  <span className="font-mono text-[12px]">A4</span>
                </MagneticButton>

                <PrintIssueButton />
              </div>
            </div>

            <div className="lg:col-span-5 bg-white border-2 border-[#0B0B0F] rounded-[2px] shadow-[6px_6px_0_#0B0B0F] p-5">
              <div className="border-b-2 border-[#0B0B0F] pb-2 mb-4 flex items-center justify-between gap-2">
                <h3 className="font-display text-[20px] uppercase tracking-[0.01em] text-[#0B0B0F]">
                  Send a Note
                </h3>
                <span className="font-mono text-[12px] uppercase text-[#3A3A44]">
                  {profile.location.display}
                </span>
              </div>

              <ContactNoteForm contactEmail={profile.contact.email} />
            </div>
          </div>
        </div>
      </section>

      <footer
        aria-label="Back cover"
        className="surface-ink bg-[#0B0B0F] text-[#F4F1EA]"
      >
        <div className="pb-container py-8 flex flex-col md:flex-row items-start md:items-end justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              {monogramSlot}
              <div>
                <p className="font-mono text-[12px] font-bold uppercase tracking-[0.08em] text-[#F2C300]">
                  BACK COVER · {editorial.issueNumber}
                </p>
                <p className="font-display text-[20px] uppercase tracking-[0.01em] text-white">
                  Next issue: coming soon
                </p>
              </div>
            </div>

            <nav aria-label="Footer quick links" className="flex flex-wrap gap-4 font-mono text-[12px] uppercase">
              <a href="#cover" className="hover:text-[#F2C300] py-1">01 Cover</a>
              <a href="#work" className="hover:text-[#F2C300] py-1">02 Work</a>
              <a href="#about" className="hover:text-[#F2C300] py-1">03 Profile</a>
              <a href="#contact" className="hover:text-[#F2C300] py-1">04 Contact</a>
            </nav>
          </div>

          <div className="flex flex-wrap items-end gap-4">
            {barcodeSlot}
            <a
              href="#cover"
              className="min-h-[44px] px-4 py-2 inline-flex items-center gap-2 bg-[#F2C300] text-[#0B0B0F] border-2 border-[#0B0B0F] rounded-[2px] hover:bg-white font-mono font-bold text-[12px] uppercase tracking-[0.06em] transition-colors duration-[400ms]"
            >
              <ArrowUp className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Back to top</span>
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
