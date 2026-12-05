import { getSiteUrl } from "@/lib/portfolio";

export interface BarcodeProps {
  value?: string;
  label?: string;
  sublabel?: string;
  className?: string;
}

interface BarSegment {
  x: number;
  width: number;
}

function encodeBarcodeBars(input: string): { bars: BarSegment[]; totalWidth: number } {
  const safe = (input || "https://github.com/Prakitesh28").slice(0, 48);
  const bars: BarSegment[] = [];
  let cursor = 0;

  // Start guard
  const addBar = (w: number, gap: number) => {
    bars.push({ x: cursor, width: w });
    cursor += w + gap;
  };

  addBar(3, 1.5);
  addBar(1.5, 2.5);
  addBar(2.5, 2);

  for (let i = 0; i < safe.length; i++) {
    const code = safe.charCodeAt(i);
    const w1 = ((code >> 0) & 3) * 0.75 + 1.25;
    const g1 = ((code >> 2) & 3) * 0.65 + 1.1;
    const w2 = ((code >> 4) & 3) * 0.75 + 1.15;
    const g2 = ((code >> 6) & 1) * 1.1 + 1.3;
    addBar(w1, g1);
    addBar(w2, g2);
  }

  // Stop guard
  addBar(2.5, 1.5);
  addBar(1.5, 1.5);
  addBar(3.5, 0);

  return { bars, totalWidth: Math.ceil(cursor) };
}

export function Barcode({
  value,
  label = "ISSUE 01 · DEC 2026 · FREE TO HIRE",
  sublabel,
  className = "",
}: BarcodeProps) {
  const encodedValue = value ?? getSiteUrl();
  const { bars, totalWidth } = encodeBarcodeBars(encodedValue);
  const displaySublabel =
    sublabel ?? encodedValue.replace(/^https?:\/\//i, "").toUpperCase();

  return (
    <div
      className={`inline-flex flex-col bg-white text-[#0B0B0F] border-2 border-[#0B0B0F] rounded-[2px] px-3 py-2.5 shadow-[4px_4px_0_#0B0B0F] select-none ${className}`}
      aria-label={`Editorial barcode: ${label}`}
    >
      <div className="flex items-center justify-between gap-3 border-b border-[#0B0B0F]/20 pb-1 mb-1.5">
        <span className="font-mono text-[12px] font-bold tracking-[0.06em] uppercase leading-none text-[#0B0B0F]">
          {label}
        </span>
      </div>
      <svg
        viewBox={`0 0 ${totalWidth} 44`}
        className="w-full h-10 sm:h-11 block"
        preserveAspectRatio="none"
        role="img"
        aria-label={`Barcode encoding ${encodedValue}`}
      >
        <rect x="0" y="0" width={totalWidth} height="44" fill="#FFFFFF" />
        {bars.map((bar, idx) => (
          <rect
            key={idx}
            x={bar.x}
            y="0"
            width={bar.width}
            height="44"
            fill="#0B0B0F"
          />
        ))}
      </svg>
      <div className="mt-1.5 flex items-center justify-between gap-2">
        <span className="font-mono text-[12px] font-medium tracking-[0.04em] leading-none text-[#0B0B0F] truncate max-w-[230px]">
          {displaySublabel}
        </span>
        <span className="font-mono text-[12px] font-bold leading-none text-[#0B0B0F]">
          01
        </span>
      </div>
    </div>
  );
}
