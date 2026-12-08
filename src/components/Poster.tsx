"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { MagneticPill } from "@/components/MagneticPill";

export interface PosterLabel {
  text: string;
}

export interface ProjectWriteUp {
  problem: string;
  myPart: string;
  keyDecision: string;
  challenge: string;
  result: string;
}

export interface PosterProps {
  id: string;
  as?: "h1" | "h2";
  name: string;
  description: string;
  pillUrl: string;
  pillLabel?: string;
  liveUrl?: string | null;
  screenshotSrc?: string;
  screenshotAlt?: string;
  demoVideoSrc?: string;
  demoStatusSlot?: ReactNode;
  isPortrait?: boolean;
  isTallScreenshot?: boolean;
  statusTag?: string;
  labels: [PosterLabel, PosterLabel];
  stack: string[];
  githubUrl: string;
  recruiterEmail?: string;
  writeUp?: ProjectWriteUp;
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
  spread?: boolean;
}

function DraggableLabel({ text, side, spread = false }: DraggableLabelProps) {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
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
    setDragging(true);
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
    setDragging(false);
  };

  const spreadX = spread ? (side === "left" ? -14 : 14) : 0;
  const positionClass =
    side === "left"
      ? "md:absolute md:-left-8 md:bottom-14 poster-float-a"
      : "md:absolute md:-right-8 md:top-1/3 poster-float-b";

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      style={{
        transform: `translate3d(${offset.x + spreadX}px, ${offset.y}px, 0)`,
        transition: dragging
          ? "none"
          : "transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)",
      }}
      className={`glass-label relative w-full max-w-[260px] md:w-[240px] rounded-[12px] border border-[#2D1B19] px-5 pt-4 pb-3.5 text-center text-[15px] leading-[1.3] font-medium text-[#2D1B19] select-none md:cursor-grab md:active:cursor-grabbing z-10 ${positionClass}`}
    >
      <span className="absolute -top-3 left-1/2 -translate-x-1/2">
        <AsteriskIcon />
      </span>
      <span>{text}</span>
    </div>
  );
}

const PORTRAIT_STATES = ["wave", "skills", "internships"] as const;

export function Poster({
  id,
  as = "h2",
  name,
  description,
  pillUrl,
  pillLabel,
  liveUrl,
  screenshotSrc,
  screenshotAlt,
  demoVideoSrc,
  demoStatusSlot,
  isPortrait = false,
  isTallScreenshot = false,
  statusTag,
  labels,
  stack,
  githubUrl,
  recruiterEmail,
  writeUp,
}: PosterProps) {
  const Heading = as;
  const isHero = as === "h1";
  const topStack = stack.slice(0, 4).join(" · ");

  const monitorRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(isHero);
  const [playingClip, setPlayingClip] = useState(false);

  const [portraitHover, setPortraitHover] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });
  const [photoStateIdx, setPhotoStateIdx] = useState<number>(-1);

  useEffect(() => {
    if (isHero) return;
    const el = monitorRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.16 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [isHero]);

  const handlePortraitMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 10,
      ry: (px - 0.5) * 10,
      gx: px * 100,
      gy: py * 100,
    });
  };

  const resetPortraitTilt = () => {
    setPortraitHover(false);
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
  };

  const cyclePhotoState = () => {
    setPhotoStateIdx((prev) => (prev + 1) % PORTRAIT_STATES.length);
  };

  const activePhotoState =
    photoStateIdx >= 0 ? PORTRAIT_STATES[photoStateIdx] : null;

  return (
    <section
      id={id}
      className={`w-full px-5 sm:px-8 pt-6 pb-14 sm:pt-8 sm:pb-16 flex flex-col items-center text-center ${
        isHero ? "hero-entrance" : ""
      }`}
    >
      <Heading className="font-display lowercase text-[clamp(3.5rem,14vw,10.5rem)] leading-[0.9] tracking-[-0.03em] text-[#2D1B19] max-w-full break-words">
        {name}
      </Heading>

      {statusTag && (
        <span className="glass-label mt-3 inline-block rounded-full border border-[#2D1B19] px-3.5 py-1 text-xs font-medium text-[#2D1B19]">
          {statusTag}
        </span>
      )}

      <p className="mt-4 sm:mt-5 text-[18px] leading-[1.45] text-[#2D1B19] max-w-[600px]">
        {description}
      </p>

      {isHero && recruiterEmail && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 text-[14px] font-medium">
          <span className="glass-label rounded-full border border-[#2D1B19] px-3.5 py-1.5 text-[#2D1B19]">
            B.Tech CSBS · IEM Kolkata · Class of 2028
          </span>
          <MagneticPill
            href="/cv.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="glass-surface rounded-full border border-[#2D1B19] px-4 py-1.5 text-[#2D1B19] hover:bg-[#FBEBFD]"
          >
            Resume (PDF)
          </MagneticPill>
          <MagneticPill
            href={`mailto:${recruiterEmail}`}
            className="glass-surface rounded-full border border-[#2D1B19] px-4 py-1.5 text-[#2D1B19] hover:bg-[#FBEBFD]"
          >
            {recruiterEmail}
          </MagneticPill>
        </div>
      )}

      {demoStatusSlot && <div className="mt-4">{demoStatusSlot}</div>}

      <MagneticPill
        href={pillUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="glass-surface mt-5 w-full max-w-[540px] rounded-full border border-[#2D1B19] px-6 py-3 flex items-center justify-between gap-4 text-[16px] sm:text-[18px] text-[#2D1B19] hover:bg-[#FBEBFD]"
      >
        <span className="truncate">{pillLabel ?? pillUrl}</span>
        <SearchIcon />
      </MagneticPill>

      <div className="relative mt-7 w-full max-w-[680px]">
        <div
          ref={monitorRef}
          data-visible={visible ? "true" : "false"}
          tabIndex={isPortrait || playingClip ? undefined : 0}
          aria-label={isPortrait ? undefined : `${name} preview`}
          className="monitor-reveal poster-monitor @container w-full aspect-[16/10] rounded-[14px] border border-[#2D1B19] bg-[#3300FF] overflow-hidden relative flex items-center justify-center"
        >
          {playingClip && demoVideoSrc ? (
            <video
              src={demoVideoSrc}
              muted
              autoPlay
              loop
              playsInline
              controls
              className="w-full h-full object-cover"
            />
          ) : screenshotSrc ? (
            isPortrait ? (
              <div className="relative w-full h-full flex items-center justify-center p-4 sm:p-6">
                <button
                  type="button"
                  onClick={cyclePhotoState}
                  onPointerEnter={() => setPortraitHover(true)}
                  onPointerMove={handlePortraitMove}
                  onPointerLeave={resetPortraitTilt}
                  aria-label="Interactive portrait of Prakitesh Bakshi. Click or press Enter to cycle greeting, skills, and internship status."
                  style={{
                    transform: `perspective(800px) rotateX(${tilt.rx.toFixed(
                      2
                    )}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
                    transition: portraitHover
                      ? "transform 0.1s ease-out"
                      : "transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                  className="relative h-full aspect-[4/5] rounded-[12px] border border-[#2D1B19] overflow-hidden bg-[#FEF8F7] cursor-pointer group focus-visible:outline-2 focus-visible:outline-[#FEF8F7]"
                >
                  <Image
                    src={screenshotSrc}
                    alt={screenshotAlt ?? name}
                    fill
                    sizes="(max-width: 768px) 70vw, 380px"
                    className="object-cover object-top"
                    priority
                  />

                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                    style={{
                      opacity: portraitHover ? 0.35 : 0,
                      background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.85), transparent 55%)`,
                    }}
                  />

                  <span
                    aria-live="polite"
                    className="pointer-events-none absolute inset-x-2 bottom-2 flex justify-center"
                  >
                    {activePhotoState === "wave" && (
                      <span className="glass-label rounded-full border border-[#2D1B19] px-3.5 py-1 text-xs font-semibold text-[#2D1B19]">
                        👋 Hey! I&apos;m Prakitesh
                      </span>
                    )}
                    {activePhotoState === "skills" && (
                      <span className="flex flex-wrap justify-center gap-1">
                        {["Next.js", "Python", "TensorFlow", "FastAPI"].map(
                          (chip) => (
                            <span
                              key={chip}
                              className="glass-label rounded-full border border-[#2D1B19] px-2 py-0.5 text-[11px] font-semibold text-[#2D1B19]"
                            >
                              {chip}
                            </span>
                          )
                        )}
                      </span>
                    )}
                    {activePhotoState === "internships" && (
                      <span className="glass-label rounded-full border border-[#2D1B19] px-3.5 py-1 text-xs font-semibold text-[#2D1B19]">
                        open to internships
                      </span>
                    )}
                  </span>
                </button>
              </div>
            ) : (
              <Image
                src={screenshotSrc}
                alt={screenshotAlt ?? `${name} screenshot`}
                width={1280}
                height={1600}
                loading="lazy"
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

        <div className="flex flex-col items-center" aria-hidden="true">
          <div className="w-16 sm:w-20 h-9 sm:h-11 border-x border-[#2D1B19] bg-[#FEF8F7]" />
          <div className="w-40 sm:w-48 h-2.5 rounded-full border border-[#2D1B19] bg-[#FEF8F7]" />
        </div>

        <div className="mt-5 md:mt-0 flex flex-col items-center gap-5 md:block">
          <DraggableLabel
            text={labels[0].text}
            side="left"
            spread={isPortrait && portraitHover}
          />
          <DraggableLabel
            text={labels[1].text}
            side="right"
            spread={isPortrait && portraitHover}
          />
        </div>
      </div>

      {demoVideoSrc && (
        <button
          type="button"
          onClick={() => setPlayingClip((prev) => !prev)}
          className="glass-label mt-4 rounded-full border border-[#2D1B19] px-4 py-1.5 text-[13px] font-semibold text-[#2D1B19] hover:bg-[#3300FF] hover:text-[#FEF8F7] transition-colors"
        >
          {playingClip ? "Show screenshot" : "Play 15s demo clip"}
        </button>
      )}

      {writeUp && (
        <dl className="mt-5 max-w-[600px] text-[15px] leading-[1.5] text-[#2D1B19] space-y-1.5 text-left">
          <div>
            <dt className="inline font-semibold">Problem: </dt>
            <dd className="inline">{writeUp.problem}</dd>
          </div>
          <div>
            <dt className="inline font-semibold">My part: </dt>
            <dd className="inline">{writeUp.myPart}</dd>
          </div>
          <div>
            <dt className="inline font-semibold">Key decision: </dt>
            <dd className="inline">{writeUp.keyDecision}</dd>
          </div>
          <div>
            <dt className="inline font-semibold">Challenge: </dt>
            <dd className="inline">{writeUp.challenge}</dd>
          </div>
          <div>
            <dt className="inline font-semibold">Result: </dt>
            <dd className="inline">{writeUp.result}</dd>
          </div>
        </dl>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 text-[14px] text-[#2D1B19] max-w-[600px]">
        <span>{topStack}</span>
        {liveUrl && (
          <MagneticPill
            href={liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="glass-label rounded-full border border-[#2D1B19] px-3.5 py-1 text-[13px] font-semibold text-[#2D1B19] hover:bg-[#3300FF] hover:text-[#FEF8F7]"
          >
            Live demo
          </MagneticPill>
        )}
        <MagneticPill
          href={githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="glass-surface rounded-full border border-[#2D1B19] px-3.5 py-1 text-[13px] font-semibold text-[#2D1B19] hover:bg-[#FBEBFD]"
        >
          Code
        </MagneticPill>
      </div>
    </section>
  );
}
