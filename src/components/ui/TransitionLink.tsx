"use client";

import Link, { type LinkProps } from "next/link";
import { useRouter } from "next/navigation";
import type { AnchorHTMLAttributes, MouseEvent, ReactNode, Ref } from "react";

export type TransitionLinkProps = LinkProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof LinkProps> & {
    children: ReactNode;
    viewTransitionName?: string;
    ref?: Ref<HTMLAnchorElement>;
  };

function toHrefString(href: LinkProps["href"]): string {
  if (typeof href === "string") return href;
  const pathname = href.pathname ?? "";
  const search =
    href.query && typeof href.query === "object"
      ? `?${new URLSearchParams(
          Object.entries(href.query).map(([k, v]) => [k, String(v ?? "")])
        ).toString()}`
      : "";
  const hash = href.hash
    ? href.hash.startsWith("#")
      ? href.hash
      : `#${href.hash}`
    : "";
  return `${pathname}${search}${hash}`;
}

export function TransitionLink({
  href,
  children,
  onClick,
  target,
  download,
  viewTransitionName,
  style,
  ref,
  ...rest
}: TransitionLinkProps) {
  const router = useRouter();

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented) return;

    if (
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      target === "_blank" ||
      download !== undefined
    ) {
      return;
    }

    const hrefStr = toHrefString(href);
    const isHashOnly = hrefStr.startsWith("#");
    const isExternal = /^(https?:|mailto:|tel:)/i.test(hrefStr);
    if (isHashOnly || isExternal) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const docWithVT = document as Document & {
      startViewTransition?: (cb: () => void) => { finished: Promise<void> };
    };

    if (!prefersReduced && typeof docWithVT.startViewTransition === "function") {
      e.preventDefault();
      delete document.documentElement.dataset.vt;
      docWithVT.startViewTransition(() => {
        router.push(hrefStr);
      });
    }
  };

  const mergedStyle = viewTransitionName
    ? { ...style, viewTransitionName }
    : style;

  return (
    <Link
      ref={ref}
      href={href}
      onClick={handleClick}
      target={target}
      download={download}
      style={mergedStyle}
      {...rest}
    >
      {children}
    </Link>
  );
}
