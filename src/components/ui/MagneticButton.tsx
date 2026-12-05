"use client";

import {
  useEffect,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from "react";
import { TransitionLink } from "./TransitionLink";

export type MagneticVariant = "primary" | "secondary" | "gold" | "ink" | "outline";

interface SharedProps {
  children: ReactNode;
  variant?: MagneticVariant;
  strength?: number;
  className?: string;
  "data-cursor"?: string;
}

type AnchorVariantProps = SharedProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof SharedProps> & {
    href: string;
    external?: boolean;
  };

type ButtonVariantProps = SharedProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof SharedProps> & {
    href?: undefined;
  };

export type MagneticButtonProps = AnchorVariantProps | ButtonVariantProps;

const VARIANT_CLASSES: Record<MagneticVariant, string> = {
  primary:
    "bg-[var(--kit-primary)] text-white border-2 border-[#0B0B0F] shadow-[4px_4px_0_#0B0B0F] hover:bg-[var(--kit-primary-hover)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0_#0B0B0F]",
  secondary:
    "bg-[#F4F1EA] text-[#0B0B0F] border-2 border-[#0B0B0F] shadow-[4px_4px_0_#0B0B0F] hover:bg-[#F2C300] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0_#0B0B0F]",
  gold:
    "bg-[#F2C300] text-[#0B0B0F] border-2 border-[#0B0B0F] shadow-[4px_4px_0_#0B0B0F] hover:bg-[#FFD324] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0_#0B0B0F]",
  ink:
    "bg-[#0B0B0F] text-[#F4F1EA] border-2 border-[#F4F1EA] shadow-[4px_4px_0_var(--kit-primary)] hover:bg-[#191922] active:translate-x-[2px] active:translate-y-[2px]",
  outline:
    "bg-transparent text-current border-2 border-current hover:bg-[#0B0B0F] hover:text-[#F4F1EA]",
};

const BASE_CLASSES =
  "inline-flex items-center justify-center gap-2 min-h-[44px] min-w-[44px] px-5 py-2.5 rounded-[2px] font-mono font-bold uppercase tracking-[0.06em] text-[14px] leading-none transition-colors duration-[400ms] cursor-pointer select-none";

export function MagneticButton(props: MagneticButtonProps) {
  const {
    children,
    variant = "primary",
    strength = 0.24,
    className = "",
    ...rest
  } = props;

  const elRef = useRef<HTMLElement | null>(null);
  const [canMagnetize, setCanMagnetize] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const sync = () => {
      setCanMagnetize(finePointer.matches && !reducedMotion.matches);
    };
    sync();

    finePointer.addEventListener("change", sync);
    reducedMotion.addEventListener("change", sync);
    return () => {
      finePointer.removeEventListener("change", sync);
      reducedMotion.removeEventListener("change", sync);
    };
  }, []);

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    if (!canMagnetize || !elRef.current) return;
    const rect = elRef.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
    const clampedX = Math.max(-10, Math.min(10, dx));
    const clampedY = Math.max(-8, Math.min(8, dy));
    elRef.current.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0)`;
    elRef.current.style.transition = "transform 0.4s cubic-bezier(0.22, 1, 0.36, 1)";
  };

  const handleMouseLeave = () => {
    if (!elRef.current) return;
    elRef.current.style.transform = "translate3d(0, 0, 0)";
    elRef.current.style.transition = "transform 0.4s cubic-bezier(0.22, 1, 0.36, 1)";
  };

  const classes = `${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${className}`;

  if (typeof props.href === "string") {
    const {
      href,
      external,
      onMouseMove,
      onMouseLeave,
      ...anchorRest
    } = rest as Omit<AnchorVariantProps, keyof SharedProps>;

    const isExternalOrFile =
      external ||
      /^(https?:|mailto:|tel:)/i.test(href) ||
      href.endsWith(".pdf") ||
      anchorRest.download !== undefined ||
      anchorRest.target === "_blank";

    if (isExternalOrFile) {
      return (
        <a
          ref={(node) => {
            elRef.current = node;
          }}
          href={href}
          data-magnetic=""
          className={classes}
          onMouseMove={(e) => {
            handleMouseMove(e);
            onMouseMove?.(e);
          }}
          onMouseLeave={(e) => {
            handleMouseLeave();
            onMouseLeave?.(e);
          }}
          {...anchorRest}
        >
          {children}
        </a>
      );
    }

    return (
      <TransitionLink
        ref={(node) => {
          elRef.current = node;
        }}
        href={href}
        data-magnetic=""
        className={classes}
        onMouseMove={(e) => {
          handleMouseMove(e);
          onMouseMove?.(e);
        }}
        onMouseLeave={(e) => {
          handleMouseLeave();
          onMouseLeave?.(e);
        }}
        {...anchorRest}
      >
        {children}
      </TransitionLink>
    );
  }

  const {
    type = "button",
    onMouseMove,
    onMouseLeave,
    ...buttonRest
  } = rest as Omit<ButtonVariantProps, keyof SharedProps>;

  return (
    <button
      ref={(node) => {
        elRef.current = node;
      }}
      type={type}
      data-magnetic=""
      className={classes}
      onMouseMove={(e) => {
        handleMouseMove(e);
        onMouseMove?.(e);
      }}
      onMouseLeave={(e) => {
        handleMouseLeave();
        onMouseLeave?.(e);
      }}
      {...buttonRest}
    >
      {children}
    </button>
  );
}
