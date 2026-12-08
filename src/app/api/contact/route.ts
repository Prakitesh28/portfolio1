import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

const RECIPIENT_EMAIL = "prakiteshbakshi28@gmail.com";
const RESUME_URL = "https://portfolio1-delta-eosin.vercel.app/cv.pdf";
const WINDOW_MS = 15 * 60 * 1000;
const MAX_PER_IP = 5;
const MAX_PER_EMAIL = 3;

const ipHits = new Map<string, number[]>();
const emailHits = new Map<string, number[]>();

function isRateLimited(
  store: Map<string, number[]>,
  key: string,
  limit: number,
  now: number
): boolean {
  const recent = (store.get(key) ?? []).filter((ts) => now - ts < WINDOW_MS);
  if (recent.length >= limit) {
    store.set(key, recent);
    return true;
  }
  recent.push(now);
  store.set(key, recent);
  return false;
}

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

export async function GET() {
  const configured = Boolean(
    process.env.GMAIL_USER?.trim() && process.env.GMAIL_APP_PASSWORD?.trim()
  );
  return NextResponse.json({ configured });
}

export async function POST(req: NextRequest) {
  const gmailUser = process.env.GMAIL_USER?.trim();
  const gmailPass = process.env.GMAIL_APP_PASSWORD?.trim();

  if (!gmailUser || !gmailPass) {
    return NextResponse.json(
      {
        ok: false,
        configured: false,
        error: `Automatic email is not configured. Please email ${RECIPIENT_EMAIL} directly.`,
      },
      { status: 503 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request body." },
      { status: 400 }
    );
  }

  const honeypot = typeof body.website === "string" ? body.website.trim() : "";
  if (honeypot.length > 0) {
    return NextResponse.json({ ok: true });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";

  if (name.length < 2 || name.length > 100) {
    return NextResponse.json(
      { ok: false, error: "Please enter your name (2–100 characters)." },
      { status: 400 }
    );
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email) || email.length > 160) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  if (message.length < 10 || message.length > 2000) {
    return NextResponse.json(
      { ok: false, error: "Please enter a message (10–2000 characters)." },
      { status: 400 }
    );
  }

  const now = Date.now();
  const ip = getClientIp(req);
  if (
    isRateLimited(ipHits, ip, MAX_PER_IP, now) ||
    isRateLimited(emailHits, email.toLowerCase(), MAX_PER_EMAIL, now)
  ) {
    return NextResponse.json(
      { ok: false, error: "Too many messages sent. Please try again in 15 minutes." },
      { status: 429 }
    );
  }

  try {
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: gmailUser,
        pass: gmailPass,
      },
    });

    await transporter.sendMail({
      from: `"Portfolio Contact" <${gmailUser}>`,
      to: RECIPIENT_EMAIL,
      replyTo: email,
      subject: `Portfolio message from ${name}`,
      text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
    });

    // Fixed thank-you reply to sender — never echoes sender text
    await transporter.sendMail({
      from: `"Prakitesh Bakshi" <${gmailUser}>`,
      to: email,
      subject: "Thanks for reaching out — Prakitesh Bakshi",
      text: `Hi,\n\nThank you for getting in touch via my portfolio. I have received your message and will reply soon.\n\nYou can also view my resume here: ${RESUME_URL}\n\nBest,\nPrakitesh Bakshi\nKolkata, West Bengal`,
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: `Could not send right now. Please email ${RECIPIENT_EMAIL} directly.`,
      },
      { status: 500 }
    );
  }
}
