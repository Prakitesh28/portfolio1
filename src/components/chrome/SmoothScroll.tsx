"use client";

import Lenis from "lenis";
import { useEffect } from "react";

export function SmoothScroll() {
  useEffect(() => {
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedQuery.matches) return;

    let lenis: Lenis | null = new Lenis({
      duration: 0.8,
      easing: (t) => 1 - Math.pow(1 - t, 3),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });

    let rafId = 0;

    const raf = (time: number) => {
      if (!lenis) return;
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    const onScroll = () => {
      window.dispatchEvent(new CustomEvent("pb:lenis-scroll"));
    };
    lenis.on("scroll", onScroll);

    const onReducedChange = () => {
      if (reducedQuery.matches && lenis) {
        window.cancelAnimationFrame(rafId);
        lenis.destroy();
        lenis = null;
      }
    };
    reducedQuery.addEventListener("change", onReducedChange);

    return () => {
      reducedQuery.removeEventListener("change", onReducedChange);
      window.cancelAnimationFrame(rafId);
      if (lenis) {
        lenis.destroy();
        lenis = null;
      }
    };
  }, []);

  return null;
}
