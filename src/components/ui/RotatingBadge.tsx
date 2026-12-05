"use client";

import { useEffect, useId, useRef, useSyncExternalStore } from "react";

export interface RotatingBadgeProps {
  text?: string;
  size?: number;
  className?: string;
}

function subscribeReducedMotion(callback: () => void): () => void {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getReducedMotionServerSnapshot(): boolean {
  return false;
}

export function RotatingBadge({
  text = "BUILDER • SHIPPER • STUDENT • 2026 • ",
  size = 136,
  className = "",
}: RotatingBadgeProps) {
  const pathId = useId();
  const ringRef = useRef<SVGGElement | null>(null);
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

  useEffect(() => {
    if (reducedMotion) {
      if (ringRef.current) {
        ringRef.current.style.transform = "none";
      }
      return;
    }

    let angle = 0;
    let lastScrollY = window.scrollY;
    let scrollVelocity = 0;
    let lastTime = performance.now();
    let rafId = 0;

    const onScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollY;
      lastScrollY = currentY;
      scrollVelocity = Math.max(-18, Math.min(18, scrollVelocity + delta * 0.08));
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      // Base angular speed (deg/s) + decaying scroll-velocity boost
      const speed = 22 + scrollVelocity * 16;
      angle = (angle + speed * dt) % 360;
      scrollVelocity *= 0.92;

      if (ringRef.current) {
        ringRef.current.style.transform = `rotate(${angle.toFixed(2)}deg)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  const safeText = text.endsWith(" ") ? text : `${text} `;

  return (
    <div
      data-rotating-badge={reducedMotion ? "static" : "active"}
      className={`inline-flex items-center justify-center select-none ${className}`}
      style={{
        width: size,
        height: size,
        transform: reducedMotion ? "none" : undefined,
        animationName: "none",
      }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 148 148"
        width={size}
        height={size}
        className="overflow-visible"
      >
        <defs>
          <path
            id={pathId}
            d="M 74, 74 m -52, 0 a 52,52 0 1,1 104,0 a 52,52 0 1,1 -104,0"
          />
        </defs>

        {/* Outer editorial stamp backing */}
        <circle
          cx="74"
          cy="74"
          r="70"
          fill="#0B0B0F"
          stroke="#F2C300"
          strokeWidth="2.5"
        />
        <circle
          cx="74"
          cy="74"
          r="35"
          fill="var(--kit-primary, #C8161D)"
          stroke="#F4F1EA"
          strokeWidth="1.5"
        />

        {/* Rotating circular text ring */}
        <g
          ref={ringRef}
          style={{
            transformOrigin: "74px 74px",
            transform: reducedMotion ? "none" : undefined,
            animationName: "none",
            willChange: reducedMotion ? "auto" : "transform",
          }}
        >
          <text
            fill="#F4F1EA"
            fontSize="12"
            fontWeight="700"
            letterSpacing="1.45"
            className="font-mono uppercase"
          >
            <textPath href={`#${pathId}`} startOffset="0%">
              {safeText}
            </textPath>
          </text>
        </g>

        {/* Static inner monogram mark */}
        <text
          x="74"
          y="79"
          textAnchor="middle"
          fill="#F2C300"
          fontSize="18"
          fontWeight="800"
          letterSpacing="1"
          className="font-display"
        >
          PB
        </text>
      </svg>
    </div>
  );
}
