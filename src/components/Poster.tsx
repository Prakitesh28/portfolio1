"use client";

import Image from "next/image";
import { useRef, useState } from "react";

export interface PosterLabel {
  text: string;
}

export interface PosterProps {
  id: string;
  as?: "h1" | "h2";
  name: string;
  description: string;
  pillUrl: string;
  pillLabel?: string;
  screenshotSrc?: string;
  screenshotAlt?: string;
  isPortrait?: boolean;
  isTallScreenshot?: boolean;
  statusTag?: string;
  labels: [PosterLabel, PosterLabel];
  stack: string[];
  githubUrl: string;
}

function AsteriskIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="block"
    >
      <path
        d="M12 2V22M3.34 7L20.66 17M20.66 7L3.34 17"
        stroke="#2D1B19"
        strokeWidth="3.2"
        strokeLinecap="butt"
      />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle cx="11" cy="11" r="7.5" stroke="#2D1B19" strokeWidth="1.75" />
      <path
        d="M16.5 16.5L21 21"
        stroke="#2D1B19"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

interface DraggableLabelProps {
  text: string;
  side: "left" | "right";
}

function DraggableLabel({ text, side }: DraggableLabelProps) {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const dragState = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    baseX: number;
    baseY: number;
  }>({ active: false, startX: 0, startY: 0, baseX: 0, baseY: 0 });

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (typeof window !== "undefined" && window.innerWidth < 768) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragState.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      baseX: offset.x,
      baseY: offset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState.current.active) return;
    setOffset({
      x: dragState.current.baseX + (e.clientX - dragState.current.startX),
      y: dragState.current.baseY + (e.clientY - dragState.current.startY),
    });
  };

  const handlePointerUp = () => {
    dragState.current.active = false;
  };

  const positionClass =
    side === "left"
      ? "md:absolute md:-left-8 md:bottom-16 poster-label-float-a"
      : "md:absolute md:-right-8 md:top-1/3 poster-label-float-b";

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      style={{
        transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
      }}
      className={`relative w-full max-w-[260px] md:w-[240px] rounded-[12px] border border-[#2D1B19] bg-[#FBEBFD] px-5 pt-4 pb-3.5 text-center text-[15px] leading-[1.3] font-medium text-[#2D1B19] select-none md:cursor-grab md:active:cursor-grabbing z-10 ${positionClass}`}
    >
      <span className="absolute -top-3 left-1/2 -translate-x-1/2">
        <AsteriskIcon />
      </span>
      <span>{text}</span>
    </div>
  );
}

export function Poster({
  id,
  as = "h2",
  name,
  description,
  pillUrl,
  pillLabel,
  screenshotSrc,
  screenshotAlt,
  isPortrait = false,
  isTallScreenshot = false,
  statusTag,
  labels,
  stack,
  githubUrl,
}: PosterProps) {
  const Heading = as;
  const topStack = stack.slice(0, 4).join(" · ");

  return (
    <section
      id={id}
      className="w-full px-5 sm:px-8 pt-10 pb-20 sm:pt-14 sm:pb-28 flex flex-col items-center text-center"
    >
      {/* 1. Giant name */}
      <Heading className="font-display lowercase text-[clamp(3.75rem,14.5vw,11rem)] leading-[0.9] tracking-[-0.03em] text-[#2D1B19] max-w-full break-words">
        {name}
      </Heading>

      {statusTag && (
        <span className="mt-4 inline-block rounded-full border border-[#2D1B19] bg-[#FBEBFD] px-3.5 py-1 text-xs font-medium text-[#2D1B19]">
          {statusTag}
        </span>
      )}

      {/* 2. Description, 2 to 3 lines, plain words */}
      <p className="mt-6 sm:mt-8 text-[18px] leading-[1.45] text-[#2D1B19] max-w-[600px]">
        {description}
      </p>

      {/* 3. Pill bar with URL and search icon (whole pill is a link) */}
      <a
        href={pillUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-7 sm:mt-8 w-full max-w-[540px] rounded-full border border-[#2D1B19] bg-[#FEF8F7] px-6 py-3 flex items-center justify-between gap-4 text-[16px] sm:text-[18px] text-[#2D1B19] transition-colors hover:bg-[#FBEBFD]"
      >
        <span className="truncate">{pillLabel ?? pillUrl}</span>
        <SearchIcon />
      </a>

      {/* 4 & 5. Monitor with stand + two overlapping pink labels */}
      <div className="relative mt-8 sm:mt-10 w-full max-w-[680px]">
        <div
          tabIndex={0}
          aria-label={`${name} preview`}
          className="poster-monitor @container w-full aspect-[16/10] rounded-[14px] border border-[#2D1B19] bg-[#3300FF] overflow-hidden relative flex items-center justify-center"
        >
          {screenshotSrc ? (
            isPortrait ? (
              <div className="relative w-full h-full flex items-center justify-center p-4 sm:p-6">
                <div className="relative h-full aspect-[4/5] rounded-[10px] border border-[#2D1B19] overflow-hidden bg-[#FEF8F7]">
                  <Image
                    src={screenshotSrc}
                    alt={screenshotAlt ?? name}
                    fill
                    sizes="(max-width: 768px) 70vw, 380px"
                    className="object-cover object-top"
                    priority
                  />
                </div>
              </div>
            ) : (
              <Image
                src={screenshotSrc}
                alt={screenshotAlt ?? `${name} screenshot`}
                width={1280}
                height={1600}
                className={
                  isTallScreenshot
                    ? "poster-screen-pan w-full h-auto absolute top-0 left-0"
                    : "w-full h-full object-cover object-top"
                }
              />
            )
          ) : (
            <span className="font-display lowercase text-[clamp(2rem,4.5vw,3.5rem)] leading-[0.95] text-[#FEF8F7] px-8 max-w-[78%] text-balance">
              {name}
            </span>
          )}
        </div>

        {/* Minimalist monitor stand */}
        <div className="flex flex-col items-center" aria-hidden="true">
          <div className="w-16 sm:w-20 h-10 sm:h-12 border-x border-[#2D1B19] bg-[#FEF8F7]" />
          <div className="w-40 sm:w-48 h-2.5 rounded-full border border-[#2D1B19] bg-[#FEF8F7]" />
        </div>

        {/* Two pink labels with dark asterisk */}
        <div className="mt-6 md:mt-0 flex flex-col items-center gap-5 md:block">
          <DraggableLabel text={labels[0].text} side="left" />
          <DraggableLabel text={labels[1].text} side="right" />
        </div>
      </div>

      {/* 6. Small line: top 4 stack items, GitHub link */}
      <p className="mt-8 text-[15px] text-[#2D1B19] max-w-[600px]">
        {topStack}{" "}
        <span aria-hidden="true">·</span>{" "}
        <a
          href={githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-4 hover:text-[#3300FF]"
        >
          GitHub
        </a>
      </p>
    </section>
  );
}
