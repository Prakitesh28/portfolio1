"use client";

import { Command, Palette } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { useKitTheme } from "./ThemeProvider";

export interface EditorialNavProps {
  monogramSlot: ReactNode;
}

const NAV_PAGES = [
  { id: "cover", page: "01", label: "Cover" },
  { id: "work", page: "02", label: "Work" },
  { id: "about", page: "03", label: "Profile" },
  { id: "contact", page: "04", label: "Contact" },
] as const;

export function EditorialNav({ monogramSlot }: EditorialNavProps) {
  const { kit, toggleKit } = useKitTheme();
  const [activePage, setActivePage] = useState<string>("01");

  useEffect(() => {
    const sections = NAV_PAGES.map((item) => ({
      page: item.page,
      el: document.getElementById(item.id),
    })).filter((s): s is { page: (typeof NAV_PAGES)[number]["page"]; el: HTMLElement } =>
      Boolean(s.el)
    );

    if (sections.length === 0) return;

    const updateActive = () => {
      const thresholdY = Math.max(120, window.innerHeight * 0.35);
      let current: string = "01";
      for (const sec of sections) {
        const rect = sec.el.getBoundingClientRect();
        if (rect.top <= thresholdY) {
          current = sec.page;
        }
      }
      setActivePage(current);
    };

    updateActive();
    window.addEventListener("scroll", updateActive, { passive: true });
    return () => window.removeEventListener("scroll", updateActive);
  }, []);

  const openCommandPalette = () => {
    window.dispatchEvent(new CustomEvent("pb:open-cmdk"));
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[var(--kit-primary)] text-white border-b-2 border-[#0B0B0F] print:hidden">
      <div className="pb-container h-14 flex items-center justify-between gap-2 min-w-0">
        <a
          href="#cover"
          className="inline-flex items-center gap-2 min-h-[44px] shrink-0"
          aria-label="Prakitesh Bakshi — Issue 01 Home"
        >
          {monogramSlot}
          <span className="hidden lg:inline font-mono text-[12px] font-bold uppercase tracking-[0.06em] text-white">
            ISSUE 01
          </span>
        </a>

        {/* Scroll-Linked Page Index */}
        <nav
          aria-label="Magazine page index"
          className="flex items-center gap-0.5 md:gap-1"
        >
          {NAV_PAGES.map((item) => {
            const isCurrent = activePage === item.page;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                aria-current={isCurrent ? "page" : undefined}
                className={`min-h-[44px] px-2 lg:px-3 inline-flex items-center gap-1 font-mono text-[12px] font-bold uppercase tracking-[0.04em] rounded-[2px] border-2 transition-colors duration-[400ms] ${
                  isCurrent
                    ? "bg-[#0B0B0F] text-[#F2C300] border-[#0B0B0F]"
                    : "border-transparent text-white hover:bg-[#0B0B0F]/30"
                }`}
              >
                <span>{item.page}</span>
                <span className="hidden sm:inline">{item.label}</span>
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <span
            data-page-indicator={activePage}
            className="hidden sm:inline font-mono text-[12px] font-bold uppercase tracking-[0.04em] bg-[#0B0B0F]/90 text-[#F2C300] px-2 py-1.5 border-2 border-[#0B0B0F] rounded-[2px]"
            aria-label={`Page ${activePage} of 04`}
          >
            PAGE {activePage} / 04
          </span>

          <button
            type="button"
            onClick={(e) => toggleKit({ x: e.clientX, y: e.clientY })}
            aria-label={`Switch kit theme. Current: ${
              kit === "home" ? "Home kit (Red)" : "Away kit (Blue)"
            }`}
            className="min-h-[44px] px-3 inline-flex items-center gap-1.5 bg-[#0B0B0F] text-[#F2C300] border-2 border-[#F4F1EA]/80 rounded-[2px] hover:bg-[#F2C300] hover:text-[#0B0B0F] font-mono font-bold text-[12px] uppercase tracking-[0.06em] transition-colors duration-[400ms] cursor-pointer"
          >
            <Palette className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">
              {kit === "home" ? "Home" : "Away"}
            </span>
          </button>

          <button
            type="button"
            onClick={openCommandPalette}
            aria-label="Open command palette (Ctrl+K)"
            className="min-h-[44px] px-3 inline-flex items-center gap-1.5 bg-white text-[#0B0B0F] border-2 border-[#0B0B0F] rounded-[2px] hover:bg-[#F2C300] font-mono font-bold text-[12px] uppercase tracking-[0.06em] transition-colors duration-[400ms] cursor-pointer"
          >
            <Command className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Ctrl+K</span>
          </button>
        </div>
      </div>
    </header>
  );
}
