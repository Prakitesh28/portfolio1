import { NextResponse } from "next/server";

const TARGET_URL = "https://deepfake-detection2-indol.vercel.app";

export async function GET() {
  const start = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(TARGET_URL, {
      method: "HEAD",
      signal: controller.signal,
      cache: "no-store",
    });
    const latencyMs = Date.now() - start;
    clearTimeout(timer);

    if (res.status >= 500 || latencyMs > 2500) {
      return NextResponse.json({ status: "waking", latencyMs });
    }
    return NextResponse.json({ status: "awake", latencyMs });
  } catch {
    clearTimeout(timer);
    return NextResponse.json({
      status: "waking",
      latencyMs: Date.now() - start,
    });
  }
}
