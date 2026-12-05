"use client";

import dynamic from "next/dynamic";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";

export type KitTheme = "home" | "away";

export interface KitThemeContextValue {
  kit: KitTheme;
  toggleKit: (origin?: { x: number; y: number }) => void;
}

const KitThemeContext = createContext<KitThemeContextValue>({
  kit: "home",
  toggleKit: () => {},
});

export function useKitTheme(): KitThemeContextValue {
  return useContext(KitThemeContext);
}

const DynamicCommandPalette = dynamic(
  () => import("./CommandPalette").then((m) => m.CommandPalette),
  { ssr: false }
);
const DynamicCustomCursor = dynamic(
  () => import("./CustomCursor").then((m) => m.CustomCursor),
  { ssr: false }
);
const DynamicSmoothScroll = dynamic(
  () => import("./SmoothScroll").then((m) => m.SmoothScroll),
  { ssr: false }
);

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
  return Boolean(target.isContentEditable || target.closest('[contenteditable="true"]'));
}

function subscribeKit(callback: () => void): () => void {
  window.addEventListener("pb:kit-change", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("pb:kit-change", callback);
    window.removeEventListener("storage", callback);
  };
}

function getKitSnapshot(): KitTheme {
  return document.documentElement.dataset.kit === "away" ? "away" : "home";
}

function getKitServerSnapshot(): KitTheme {
  return "home";
}

export interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const kit = useSyncExternalStore(
    subscribeKit,
    getKitSnapshot,
    getKitServerSnapshot
  );
  const [cmdkMounted, setCmdkMounted] = useState(false);
  const [cmdkOpen, setCmdkOpen] = useState(false);
  const [enableDesktopCursor, setEnableDesktopCursor] = useState(false);
  const [enableSmoothScroll, setEnableSmoothScroll] = useState(false);

  // Defer SmoothScroll (lenis) & CustomCursor until first interaction or 2500ms fallback
  // so initial '/' JS transfer stays lean (< 200 KB gz).
  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    let activated = false;

    const syncInteractiveChrome = () => {
      if (!activated) return;
      const reduced = reducedMotion.matches;
      setEnableSmoothScroll(!reduced);
      setEnableDesktopCursor(finePointer.matches && !reduced);
    };

    const activateInteractiveChrome = () => {
      if (activated) return;
      activated = true;
      syncInteractiveChrome();
      window.removeEventListener("pointermove", activateInteractiveChrome);
      window.removeEventListener("wheel", activateInteractiveChrome);
      window.removeEventListener("touchstart", activateInteractiveChrome);
      window.removeEventListener("keydown", activateInteractiveChrome);
    };

    const fallbackTimer = window.setTimeout(activateInteractiveChrome, 2500);

    window.addEventListener("pointermove", activateInteractiveChrome, {
      passive: true,
      once: true,
    });
    window.addEventListener("wheel", activateInteractiveChrome, {
      passive: true,
      once: true,
    });
    window.addEventListener("touchstart", activateInteractiveChrome, {
      passive: true,
      once: true,
    });
    window.addEventListener("keydown", activateInteractiveChrome, {
      once: true,
    });

    finePointer.addEventListener("change", syncInteractiveChrome);
    reducedMotion.addEventListener("change", syncInteractiveChrome);

    return () => {
      window.clearTimeout(fallbackTimer);
      window.removeEventListener("pointermove", activateInteractiveChrome);
      window.removeEventListener("wheel", activateInteractiveChrome);
      window.removeEventListener("touchstart", activateInteractiveChrome);
      window.removeEventListener("keydown", activateInteractiveChrome);
      finePointer.removeEventListener("change", syncInteractiveChrome);
      reducedMotion.removeEventListener("change", syncInteractiveChrome);
    };
  }, []);

  // Global keyboard shortcuts (Ctrl/Cmd + K, P print) and pb:open-cmdk custom event
  useEffect(() => {
    const onOpenCmdk = () => {
      setCmdkMounted(true);
      setCmdkOpen(true);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdkMounted(true);
        setCmdkOpen((prev) => !prev);
        return;
      }

      if (
        e.key.toLowerCase() === "p" &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        !e.shiftKey &&
        !isEditableTarget(e.target)
      ) {
        e.preventDefault();
        window.print();
      }
    };

    window.addEventListener("pb:open-cmdk", onOpenCmdk);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pb:open-cmdk", onOpenCmdk);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const toggleKit = useCallback(
    (origin?: { x: number; y: number }) => {
      const nextKit: KitTheme = kit === "home" ? "away" : "home";
      const applyTheme = () => {
        document.documentElement.dataset.kit = nextKit;
        try {
          localStorage.setItem("pb-kit", nextKit);
        } catch {
          // ignore storage errors
        }
        window.dispatchEvent(new CustomEvent("pb:kit-change"));
      };

      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const docWithVT = document as Document & {
        startViewTransition?: (cb: () => void) => { finished: Promise<void> };
      };

      if (
        prefersReduced ||
        typeof docWithVT.startViewTransition !== "function"
      ) {
        applyTheme();
        return;
      }

      const x = origin?.x ?? window.innerWidth / 2;
      const y = origin?.y ?? window.innerHeight / 2;
      const maxRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      const root = document.documentElement;
      root.style.setProperty("--vt-x", `${x}px`);
      root.style.setProperty("--vt-y", `${y}px`);
      root.style.setProperty("--vt-r", `${Math.ceil(maxRadius)}px`);
      root.dataset.vt = "kit";

      const transition = docWithVT.startViewTransition(() => {
        flushSync(() => {
          applyTheme();
        });
      });

      void transition.finished.finally(() => {
        delete root.dataset.vt;
      });
    },
    [kit]
  );

  const contextValue = useMemo(
    () => ({ kit, toggleKit }),
    [kit, toggleKit]
  );

  return (
    <KitThemeContext.Provider value={contextValue}>
      {children}
      {enableSmoothScroll && <DynamicSmoothScroll />}
      {enableDesktopCursor && <DynamicCustomCursor />}
      {cmdkMounted && (
        <DynamicCommandPalette
          open={cmdkOpen}
          onOpenChange={setCmdkOpen}
          managedByProvider
        />
      )}
    </KitThemeContext.Provider>
  );
}
