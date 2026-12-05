"use client";

import { useEffect, useRef, useState } from "react";

export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState<"default" | "view">("default");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const sync = () => {
      setEnabled(fine.matches && !reduced.matches);
    };
    sync();

    fine.addEventListener("change", sync);
    reduced.addEventListener("change", sync);
    return () => {
      fine.removeEventListener("change", sync);
      reduced.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;
    let rafId = 0;

    const onPointerMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      setVisible(true);

      const el = e.target instanceof Element ? e.target : null;
      const viewTarget = el?.closest('[data-cursor="view"]');
      setMode(viewTarget ? "view" : "default");
    };

    const onPointerLeave = () => {
      setVisible(false);
    };

    const tick = () => {
      currentX += (targetX - currentX) * 0.28;
      currentY += (targetY - currentY) * 0.28;
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${currentX.toFixed(1)}px, ${currentY.toFixed(1)}px, 0) translate(-50%, -50%)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className={`fixed top-0 left-0 z-[70] pointer-events-none select-none transition-opacity duration-150 print:hidden ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      {mode === "view" ? (
        <div className="px-3 py-1 bg-[#F2C300] text-[#0B0B0F] border-2 border-[#0B0B0F] rounded-[2px] shadow-[3px_3px_0_#0B0B0F] font-mono font-bold text-[12px] tracking-[0.08em] uppercase">
          VIEW
        </div>
      ) : (
        <div className="w-4 h-4 rounded-full border-2 border-[#F2C300] bg-[#0B0B0F]/30 mix-blend-difference" />
      )}
    </div>
  );
}
