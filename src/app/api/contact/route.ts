import { NextRequest, NextResponse } from "next/server";
import { getProfile } from "@/lib/portfolio";

interface ContactPayload {
  name?: unknown;
  email?: unknown;
  message?: unknown;
  website?: unknown;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;
const MAX_TRACKED_IPS = 500;

const ipHits = new Map<string, number[]>();

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  return realIp || "unknown";
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const cutoff = now - RATE_WINDOW_MS;

  // Keep in-memory state bounded
  if (ipHits.size >= MAX_TRACKED_IPS) {
    for (const [key, timestamps] of ipHits.entries()) {
      const fresh = timestamps.filter((ts) => ts > cutoff);
      if (fresh.length === 0) {
        ipHits.delete(key);
      } else {
        ipHits.set(key, fresh);
      }
    }
    if (ipHits.size >= MAX_TRACKED_IPS) {
      const oldestKey = ipHits.keys().next().value;
      if (oldestKey) ipHits.delete(oldestKey);
    }
  }

  const recent = (ipHits.get(ip) ?? []).filter((ts) => ts > cutoff);
  if (recent.length >= RATE_MAX_REQUESTS) {
    ipHits.set(ip, recent);
    return false;
  }

  recent.push(now);
  ipHits.set(ip, recent);
  return true;
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      {
        ok: false,
        error: "Too many messages sent recently. Please try again in a few minutes.",
      },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const payload = body as ContactPayload;

  // Honeypot rejection
  const website = typeof payload.website === "string" ? payload.website.trim() : "";
  if (website.length > 0) {
    return NextResponse.json(
      { ok: false, error: "Spam check rejected." },
      { status: 400 }
    );
  }

  const name = typeof payload.name === "string" ? payload.name.trim() : "";
  const email = typeof payload.email === "string" ? payload.email.trim() : "";
  const message = typeof payload.message === "string" ? payload.message.trim() : "";

  const errors: Record<string, string> = {};
  if (name.length < 2 || name.length > 100) {
    errors.name = "Please enter your name (2–100 characters).";
  }
  if (!EMAIL_RE.test(email) || email.length > 160) {
    errors.email = "Please enter a valid email address.";
  }
  if (message.length < 10 || message.length > 2000) {
    errors.message = "Please enter a message (10–2000 characters).";
  }

  if (Object.keys(errors).length > 0) {
    return NextResponse.json(
      { ok: false, error: "Validation failed.", errors },
      { status: 400 }
    );
  }

  const profile = getProfile();
  const recipient = profile.contact.email;

  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey) {
    try {
      const resendRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from:
            process.env.CONTACT_FROM_EMAIL?.trim() ||
            "Portfolio Contact <onboarding@resend.dev>",
          to: [recipient],
          reply_to: email,
          subject: `[Portfolio Inquiry] ${name}`,
          text: `From: ${name} <${email}>\n\n${message}`,
        }),
        signal: AbortSignal.timeout(8000),
      });

      if (resendRes.ok) {
        return NextResponse.json({ ok: true, mode: "resend" }, { status: 200 });
      }
    } catch {
      // Fall through to webhook or mailto-fallback
    }
  }

  const webhookUrl = process.env.CONTACT_WEBHOOK_URL?.trim();
  if (webhookUrl) {
    try {
      const hookRes = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          message,
          recipient,
          sentAt: new Date().toISOString(),
        }),
        signal: AbortSignal.timeout(8000),
      });

      if (hookRes.ok) {
        return NextResponse.json({ ok: true, mode: "webhook" }, { status: 200 });
      }
    } catch {
      // Fall through to mailto-fallback
    }
  }

  const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
  const mailBody = encodeURIComponent(
    `Hi Prakitesh,\n\n${message}\n\n— ${name}\n${email}`
  );
  const mailtoUrl = `mailto:${recipient}?subject=${subject}&body=${mailBody}`;

  return NextResponse.json(
    {
      ok: true,
      mode: "mailto-fallback",
      mailtoUrl,
    },
    { status: 202 }
  );
}
