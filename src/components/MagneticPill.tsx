"use client";

import { useRef, useState, type ReactNode } from "react";

interface MagneticPillProps {
  href: string;
  target?: string;
  rel?: string;
  className?: string;
  children: ReactNode;
}

export function MagneticPill({
  href,
  target,
  rel,
  className = "",
  children,
}: MagneticPillProps) {
  const ref = useRef<HTMLAnchorElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });

  const onPointerMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (
      typeof window !== "undefined" &&
      (window.innerWidth < 768 ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    ) {
      return;
    }
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const dx = ((e.clientX - (rect.left + rect.width / 2)) / rect.width) * 10;
    const dy = ((e.clientY - (rect.top + rect.height / 2)) / rect.height) * 8;
    setPos({ x: dx, y: dy });
  };

  const onPointerLeave = () => {
    setPos({ x: 0, y: 0 });
  };

  return (
    <a
      ref={ref}
      href={href}
      target={target}
      rel={rel}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      style={{
        transform: `translate3d(${pos.x.toFixed(2)}px, ${pos.y.toFixed(2)}px, 0)`,
        transition: "transform 0.22s cubic-bezier(0.22, 1, 0.36, 1)",
      }}
      className={className}
    >
      {children}
    </a>
  );
}
