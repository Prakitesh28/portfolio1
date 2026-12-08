"use client";

import { useEffect, useState } from "react";

interface ContactFormProps {
  emailAddress: string;
  smtpConfigured: boolean;
}

export function ContactForm({
  emailAddress,
  smtpConfigured,
}: ContactFormProps) {
  const [configured, setConfigured] = useState(smtpConfigured);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/contact")
      .then((r) => r.json())
      .then((d: { configured?: boolean }) => {
        if (active && typeof d.configured === "boolean") {
          setConfigured(d.configured);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus("submitting");
    setFeedback("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message, website }),
      });

      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setStatus("error");
        setFeedback(
          data.error ||
            `Could not send message. Please email ${emailAddress} directly.`
        );
        return;
      }

      setStatus("success");
      setFeedback(
        "Message sent. A confirmation with my resume link is on its way to your inbox."
      );
      setName("");
      setEmail("");
      setMessage("");
    } catch {
      setStatus("error");
      setFeedback(
        `Network error. Please email ${emailAddress} directly.`
      );
    }
  };

  if (!configured) {
    return (
      <div className="glass-surface mt-5 rounded-[16px] border border-[#2D1B19] p-6 text-center space-y-3">
        <p className="text-[16px] text-[#2D1B19]">
          Direct email is active right now — send a note in one click:
        </p>
        <a
          href={`mailto:${emailAddress}`}
          className="inline-flex items-center justify-center rounded-full border border-[#2D1B19] bg-[#FBEBFD] px-6 py-2.5 text-[15px] font-semibold text-[#2D1B19] hover:bg-[#3300FF] hover:text-[#FEF8F7] transition-colors"
        >
          Email {emailAddress}
        </a>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="glass-surface mt-5 rounded-[16px] border border-[#2D1B19] p-5 sm:p-7 text-left space-y-4"
      noValidate
    >
      {/* Honeypot field */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div>
        <label
          htmlFor="contact-name"
          className="block text-[14px] font-semibold text-[#2D1B19] mb-1.5"
        >
          Name
        </label>
        <input
          id="contact-name"
          name="name"
          type="text"
          required
          minLength={2}
          maxLength={100}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          className="w-full rounded-[12px] border border-[#2D1B19] bg-[#FEF8F7] px-4 py-2.5 text-[16px] text-[#2D1B19] placeholder:text-[#2D1B19]/50"
        />
      </div>

      <div>
        <label
          htmlFor="contact-email"
          className="block text-[14px] font-semibold text-[#2D1B19] mb-1.5"
        >
          Email
        </label>
        <input
          id="contact-email"
          name="email"
          type="email"
          required
          maxLength={160}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@company.com"
          className="w-full rounded-[12px] border border-[#2D1B19] bg-[#FEF8F7] px-4 py-2.5 text-[16px] text-[#2D1B19] placeholder:text-[#2D1B19]/50"
        />
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="block text-[14px] font-semibold text-[#2D1B19] mb-1.5"
        >
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          required
          minLength={10}
          maxLength={2000}
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Role, team, or project details..."
          className="w-full rounded-[12px] border border-[#2D1B19] bg-[#FEF8F7] px-4 py-2.5 text-[16px] text-[#2D1B19] placeholder:text-[#2D1B19]/50"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <button
          type="submit"
          disabled={status === "submitting"}
          className="rounded-full border border-[#2D1B19] bg-[#FBEBFD] px-6 py-2.5 text-[15px] font-semibold text-[#2D1B19] hover:bg-[#3300FF] hover:text-[#FEF8F7] transition-colors disabled:opacity-60"
        >
          {status === "submitting" ? "Sending..." : "Send message"}
        </button>

        <a
          href={`mailto:${emailAddress}`}
          className="text-[14px] underline underline-offset-4 hover:text-[#3300FF]"
        >
          or email directly
        </a>
      </div>

      {feedback && (
        <p
          role="status"
          aria-live="polite"
          className={`text-[14px] font-medium ${
            status === "error" ? "text-[#9B1C1C]" : "text-[#2D1B19]"
          }`}
        >
          {feedback}
        </p>
      )}
    </form>
  );
}
