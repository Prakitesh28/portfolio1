import type { SVGProps } from "react";

export interface MonogramProps extends Omit<SVGProps<SVGSVGElement>, "width" | "height"> {
  size?: number;
  variant?: "badge" | "ink" | "paper";
  decorative?: boolean;
}

export function Monogram({
  size = 44,
  variant = "badge",
  decorative = true,
  className = "",
  ...rest
}: MonogramProps) {
  const palette =
    variant === "ink"
      ? {
          bg: "#0B0B0F",
          border: "#F2C300",
          innerStroke: "#F4F1EA",
          letter: "#F4F1EA",
          dot: "#F2C300",
        }
      : variant === "paper"
        ? {
            bg: "#F4F1EA",
            border: "#0B0B0F",
            innerStroke: "#0B0B0F",
            letter: "#0B0B0F",
            dot: "#C8161D",
          }
        : {
            bg: "var(--kit-primary-deep, #5A0F14)",
            border: "#F4F1EA",
            innerStroke: "#F2C300",
            letter: "#F4F1EA",
            dot: "#F2C300",
          };

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      width={size}
      height={size}
      fill="none"
      className={className}
      aria-hidden={decorative ? true : undefined}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : "PB Monogram"}
      {...rest}
    >
      <rect width="64" height="64" fill={palette.bg} />
      <rect
        x="2.5"
        y="2.5"
        width="59"
        height="59"
        stroke={palette.border}
        strokeWidth="2.5"
      />
      <rect
        x="6"
        y="6"
        width="52"
        height="52"
        stroke={palette.innerStroke}
        strokeWidth="1"
        strokeOpacity="0.4"
      />
      {/* Corner editorial registration ticks */}
      <path d="M6 12V6H12M52 6H58V12M6 52V58H12M52 58H58V52" stroke={palette.dot} strokeWidth="1.5" />
      {/* Original condensed PB interlocking letterforms */}
      <path
        d="M11 49V15H23.2C28.8 15 32 18.4 32 24.5C32 30.5 28.8 33.9 23.2 33.9H18V49H11ZM18 28H22.3C24.2 28 25.1 26.8 25.1 24.5C25.1 22.2 24.2 21 22.3 21H18V28Z"
        fill={palette.letter}
      />
      <path
        d="M34 49V15H45.2C50.1 15 52.8 17.9 52.8 22.9C52.8 26.3 51.2 28.8 48.6 30C51.8 31.2 53.5 34 53.5 38.4C53.5 44.5 50.3 49 44.8 49H34ZM40.8 28H44C45.7 28 46.5 26.9 46.5 24.4C46.5 22 45.7 20.9 44 20.9H40.8V28ZM40.8 43H44.3C46.2 43 47.1 41.8 47.1 38.9C47.1 36.1 46.2 34.8 44.3 34.8H40.8V43Z"
        fill={palette.letter}
      />
      <circle cx="52.5" cy="11.5" r="3" fill={palette.dot} />
    </svg>
  );
}
