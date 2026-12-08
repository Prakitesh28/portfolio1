"use client";

import { useEffect, useRef } from "react";

export function AmbientLayer() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let rafId = 0;

    const updateProgress = () => {
      rafId = 0;
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - window.innerHeight;
      const progress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${progress})`;
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <>
      {/* Thin 60fps scroll progress bar */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[3px] z-50 pointer-events-none"
      >
        <div
          ref={barRef}
          className="h-full w-full bg-[#3300FF] origin-left"
          style={{ transform: "scaleX(0)" }}
        />
      </div>

      {/* Drifting soft blurred color blobs (#3300FF, #FBEBFD) — desktop only for mobile speed */}
      <div
        aria-hidden="true"
        className="hidden md:block fixed inset-0 -z-10 overflow-hidden pointer-events-none"
      >
        <div
          className="blob-a absolute -top-28 -left-24 w-[420px] h-[420px] sm:w-[560px] sm:h-[560px] rounded-full blur-3xl opacity-[0.09]"
          style={{ backgroundColor: "#3300FF" }}
        />
        <div
          className="blob-b absolute top-[35%] -right-24 w-[440px] h-[440px] sm:w-[620px] sm:h-[620px] rounded-full blur-3xl opacity-[0.75]"
          style={{ backgroundColor: "#FBEBFD" }}
        />
        <div
          className="blob-a absolute -bottom-32 left-[20%] w-[380px] h-[380px] sm:w-[500px] sm:h-[500px] rounded-full blur-3xl opacity-[0.07]"
          style={{ backgroundColor: "#3300FF" }}
        />
      </div>
    </>
  );
}
