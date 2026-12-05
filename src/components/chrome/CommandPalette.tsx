"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Command } from "cmdk";
import {
  ArrowUpRight,
  Check,
  Copy,
  FileDown,
  Palette,
  Printer,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { getEditorial, getProfile } from "@/lib/portfolio";
import { useKitTheme } from "./ThemeProvider";

export interface CommandPaletteProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  managedByProvider?: boolean;
}

const SECTION_ITEMS = [
  { id: "cover", label: "01 · Cover", hint: "Masthead & Now Building" },
  { id: "work", label: "02 · Work", hint: "6 featured case studies" },
  { id: "about", label: "03 · About + Stack + Stats", hint: "Interview, skills & GitHub" },
  { id: "contact", label: "04 · Contact", hint: "Email, CV PDF & note" },
];

export function CommandPalette({
  open: controlledOpen,
  onOpenChange,
  managedByProvider = false,
}: CommandPaletteProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const { kit, toggleKit } = useKitTheme();

  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;

  const setOpen = useCallback(
    (next: boolean) => {
      if (!isControlled) setInternalOpen(next);
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange]
  );

  useEffect(() => {
    if (managedByProvider) return;

    const onOpenCmdk = () => setOpen(true);
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(!open);
      }
    };

    window.addEventListener("pb:open-cmdk", onOpenCmdk);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pb:open-cmdk", onOpenCmdk);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [managedByProvider, open, setOpen]);

  const profile = getProfile();
  const editorial = getEditorial();

  const navigateWithTransition = useCallback(
    (href: string) => {
      setOpen(false);
      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      const docWithVT = document as Document & {
        startViewTransition?: (cb: () => void) => { finished: Promise<void> };
      };
      if (!prefersReduced && typeof docWithVT.startViewTransition === "function") {
        delete document.documentElement.dataset.vt;
        docWithVT.startViewTransition(() => {
          router.push(href);
        });
      } else {
        router.push(href);
      }
    },
    [router, setOpen]
  );

  const jumpToSection = useCallback(
    (id: string) => {
      setOpen(false);
      if (pathname !== "/") {
        router.push(`/#${id}`);
        return;
      }
      window.requestAnimationFrame(() => {
        const el = document.getElementById(id);
        if (el) {
          const prefersReduced = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
          ).matches;
          el.scrollIntoView({
            behavior: prefersReduced ? "auto" : "smooth",
            block: "start",
          });
        }
      });
    },
    [pathname, router, setOpen]
  );

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(profile.contact.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${profile.contact.email}`;
    }
  }, [profile.contact.email]);

  const handlePrint = useCallback(() => {
    setOpen(false);
    window.setTimeout(() => {
      window.print();
    }, 80);
  }, [setOpen]);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[#0B0B0F]/75 backdrop-blur-[2px]" />
        <Dialog.Content className="fixed left-1/2 top-[12vh] z-50 w-[min(94vw,620px)] -translate-x-1/2 bg-[#F4F1EA] text-[#0B0B0F] border-2 border-[#0B0B0F] rounded-[2px] shadow-[6px_6px_0_var(--kit-primary)] overflow-hidden">
          <Dialog.Title className="sr-only">
            Editorial Command Palette
          </Dialog.Title>
          <Dialog.Description className="sr-only">
            Jump to sections, open project case studies, switch kit theme, copy email, download CV, or print resume.
          </Dialog.Description>

          <div className="flex items-center justify-between bg-[var(--kit-primary)] text-white px-4 py-2 border-b-2 border-[#0B0B0F]">
            <span className="font-mono font-bold uppercase tracking-[0.06em] text-[12px]">
              ISSUE 01 · QUICK INDEX (CTRL/CMD + K)
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close command palette"
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center bg-[#0B0B0F] text-[#F2C300] border-2 border-[#F4F1EA]/40 rounded-[2px] hover:bg-[#F2C300] hover:text-[#0B0B0F] cursor-pointer transition-colors duration-[400ms]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <Command label="Portfolio command menu" className="flex flex-col">
            <div className="flex items-center gap-2 px-4 py-3 border-b-2 border-[#0B0B0F] bg-white">
              <Search className="w-4 h-4 text-[#0B0B0F]/70 shrink-0" aria-hidden="true" />
              <Command.Input
                autoFocus
                placeholder="Jump to page, project, or action..."
                className="w-full bg-transparent text-[#0B0B0F] placeholder:text-[#3A3A44] font-sans text-[16px] outline-none border-none shadow-none focus-visible:outline-none focus-visible:shadow-none"
              />
            </div>

            <Command.List className="max-h-[56vh] overflow-y-auto p-2 space-y-2">
              <Command.Empty className="py-8 text-center font-mono text-[14px] text-[#3A3A44]">
                No matching section, project, or action.
              </Command.Empty>

              <Command.Group
                heading="Pages"
                className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[12px] [&_[cmdk-group-heading]]:font-bold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.08em] [&_[cmdk-group-heading]]:text-[#3A3A44]"
              >
                {SECTION_ITEMS.map((item) => (
                  <Command.Item
                    key={item.id}
                    value={`${item.label} ${item.hint}`}
                    onSelect={() => jumpToSection(item.id)}
                    className="flex items-center justify-between gap-3 px-3 py-2 min-h-[44px] rounded-[2px] cursor-pointer font-sans font-bold text-[14px] uppercase tracking-[0.03em] text-[#0B0B0F] border-2 border-transparent data-[selected=true]:bg-[#0B0B0F] data-[selected=true]:text-[#F2C300]"
                  >
                    <span>{item.label}</span>
                    <span className="font-mono text-[12px] opacity-80">
                      {item.hint}
                    </span>
                  </Command.Item>
                ))}
              </Command.Group>

              <Command.Group
                heading="Work (Case Studies)"
                className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[12px] [&_[cmdk-group-heading]]:font-bold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.08em] [&_[cmdk-group-heading]]:text-[#3A3A44]"
              >
                {editorial.projects.map((project) => (
                  <Command.Item
                    key={project.slug}
                    value={`${project.displayTitle} ${project.repoName} ${project.stack.join(" ")}`}
                    onSelect={() =>
                      navigateWithTransition(`/projects/${project.slug}`)
                    }
                    className="flex items-center justify-between gap-3 px-3 py-2 min-h-[44px] rounded-[2px] cursor-pointer font-sans font-bold text-[14px] uppercase tracking-[0.03em] text-[#0B0B0F] data-[selected=true]:bg-[var(--kit-primary)] data-[selected=true]:text-white"
                  >
                    <span className="truncate">
                      {project.issueNumber} · {project.displayTitle}
                    </span>
                    <span className="font-mono text-[12px] opacity-80 shrink-0">
                      Case Study
                    </span>
                  </Command.Item>
                ))}
              </Command.Group>

              <Command.Group
                heading="Actions & Links"
                className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[12px] [&_[cmdk-group-heading]]:font-bold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.08em] [&_[cmdk-group-heading]]:text-[#3A3A44]"
              >
                <Command.Item
                  value="Toggle Home kit Away kit theme switch"
                  onSelect={() => {
                    toggleKit();
                    setOpen(false);
                  }}
                  className="flex items-center justify-between gap-3 px-3 py-2 min-h-[44px] rounded-[2px] cursor-pointer font-sans font-bold text-[14px] uppercase text-[#0B0B0F] data-[selected=true]:bg-[#0B0B0F] data-[selected=true]:text-[#F2C300]"
                >
                  <span className="inline-flex items-center gap-2">
                    <Palette className="w-4 h-4" aria-hidden="true" />
                    Switch to {kit === "home" ? "Away Kit (Blue)" : "Home Kit (Red)"}
                  </span>
                  <span className="font-mono text-[12px] opacity-80">Theme</span>
                </Command.Item>

                <Command.Item
                  value={`Copy email ${profile.contact.email}`}
                  onSelect={handleCopyEmail}
                  className="flex items-center justify-between gap-3 px-3 py-2 min-h-[44px] rounded-[2px] cursor-pointer font-sans font-bold text-[14px] uppercase text-[#0B0B0F] data-[selected=true]:bg-[#0B0B0F] data-[selected=true]:text-[#F2C300]"
                >
                  <span className="inline-flex items-center gap-2">
                    {copied ? (
                      <Check className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Copy className="w-4 h-4" aria-hidden="true" />
                    )}
                    {copied ? "Copied Email!" : `Copy ${profile.contact.email}`}
                  </span>
                  <span className="font-mono text-[12px] opacity-80">Email</span>
                </Command.Item>

                <Command.Item
                  value="Download CV PDF resume"
                  onSelect={() => {
                    setOpen(false);
                    const a = document.createElement("a");
                    a.href = "/cv.pdf";
                    a.download = "Prakitesh_Bakshi_CV.pdf";
                    a.click();
                  }}
                  className="flex items-center justify-between gap-3 px-3 py-2 min-h-[44px] rounded-[2px] cursor-pointer font-sans font-bold text-[14px] uppercase text-[#0B0B0F] data-[selected=true]:bg-[#0B0B0F] data-[selected=true]:text-[#F2C300]"
                >
                  <span className="inline-flex items-center gap-2">
                    <FileDown className="w-4 h-4" aria-hidden="true" />
                    Download CV (/cv.pdf)
                  </span>
                  <span className="font-mono text-[12px] opacity-80">PDF</span>
                </Command.Item>

                <Command.Item
                  value="Print this issue one-page resume"
                  onSelect={handlePrint}
                  className="flex items-center justify-between gap-3 px-3 py-2 min-h-[44px] rounded-[2px] cursor-pointer font-sans font-bold text-[14px] uppercase text-[#0B0B0F] data-[selected=true]:bg-[#0B0B0F] data-[selected=true]:text-[#F2C300]"
                >
                  <span className="inline-flex items-center gap-2">
                    <Printer className="w-4 h-4" aria-hidden="true" />
                    Print this issue
                  </span>
                  <span className="font-mono text-[12px] opacity-80">Key: P</span>
                </Command.Item>

                <Command.Item
                  value="Open GitHub Prakitesh28"
                  onSelect={() => {
                    setOpen(false);
                    window.open(profile.contact.githubUrl, "_blank", "noopener,noreferrer");
                  }}
                  className="flex items-center justify-between gap-3 px-3 py-2 min-h-[44px] rounded-[2px] cursor-pointer font-sans font-bold text-[14px] uppercase text-[#0B0B0F] data-[selected=true]:bg-[#0B0B0F] data-[selected=true]:text-[#F2C300]"
                >
                  <span className="inline-flex items-center gap-2">
                    <Sparkles className="w-4 h-4" aria-hidden="true" />
                    GitHub (@{profile.contact.githubUsername})
                  </span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </Command.Item>

                <Command.Item
                  value="Open LinkedIn Prakitesh Bakshi"
                  onSelect={() => {
                    setOpen(false);
                    window.open(profile.contact.linkedinUrl, "_blank", "noopener,noreferrer");
                  }}
                  className="flex items-center justify-between gap-3 px-3 py-2 min-h-[44px] rounded-[2px] cursor-pointer font-sans font-bold text-[14px] uppercase text-[#0B0B0F] data-[selected=true]:bg-[#0B0B0F] data-[selected=true]:text-[#F2C300]"
                >
                  <span className="inline-flex items-center gap-2">
                    <Sparkles className="w-4 h-4" aria-hidden="true" />
                    LinkedIn Profile
                  </span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </Command.Item>
              </Command.Group>
            </Command.List>
          </Command>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
