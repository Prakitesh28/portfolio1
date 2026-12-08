"use client";

import { useEffect, useState } from "react";

export function DemoStatus() {
  const [label, setLabel] = useState("checking demo status...");

  useEffect(() => {
    let active = true;
    const slowTimer = window.setTimeout(() => {
      if (active) setLabel("waking up, please wait");
    }, 1800);

    fetch("/api/deepfake-status")
      .then((r) => r.json())
      .then((d: { status?: string }) => {
        if (!active) return;
        window.clearTimeout(slowTimer);
        if (d.status === "awake") {
          setLabel("backend awake");
        } else {
          setLabel("waking up, please wait");
        }
      })
      .catch(() => {
        if (active) {
          window.clearTimeout(slowTimer);
          setLabel("waking up, please wait");
        }
      });

    return () => {
      active = false;
      window.clearTimeout(slowTimer);
    };
  }, []);

  return (
    <span className="glass-label inline-flex items-center gap-2 rounded-full border border-[#2D1B19] px-3.5 py-1 text-[13px] font-medium text-[#2D1B19]">
      <span
        aria-hidden="true"
        className={`h-2 w-2 rounded-full border border-[#2D1B19] ${
          label === "backend awake" ? "bg-[#3300FF]" : "bg-[#FBEBFD]"
        }`}
      />
      <span>Demo status: {label}</span>
    </span>
  );
}
