"use client";

import { Check, Copy, Mail, Printer, Send } from "lucide-react";
import { useState, type FormEvent } from "react";

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

export function CopyEmailButton({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleCopy}
        className="min-h-[44px] px-4 py-2 inline-flex items-center gap-2 bg-[#F2C300] text-[#0B0B0F] border-2 border-[#0B0B0F] rounded-[2px] hover:bg-white font-mono font-bold text-[12px] uppercase tracking-[0.06em] transition-colors duration-[400ms] cursor-pointer"
      >
        {copied ? (
          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
        ) : (
          <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
        )}
        <span>{copied ? "Copied!" : "Copy Email"}</span>
      </button>
      <div aria-live="polite" className="sr-only">
        {copied ? `Copied ${email} to clipboard` : ""}
      </div>
    </>
  );
}

export function PrintIssueButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="min-h-[44px] w-full px-5 py-2.5 inline-flex items-center justify-between gap-2 bg-[#0B0B0F] text-[#F4F1EA] border-2 border-[#F4F1EA] rounded-[2px] shadow-[4px_4px_0_var(--kit-primary)] hover:bg-[#191922] font-mono font-bold text-[14px] uppercase tracking-[0.06em] transition-colors duration-[400ms] cursor-pointer"
    >
      <span className="inline-flex items-center gap-2">
        <Printer className="w-4 h-4" aria-hidden="true" />
        <span>Print this issue</span>
      </span>
      <span className="font-mono text-[12px] text-[#F2C300]">Key: P</span>
    </button>
  );
}

export function ContactNoteForm({ contactEmail }: { contactEmail: string }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [statusKind, setStatusKind] = useState<"idle" | "sent" | "fallback" | "error">("idle");
  const [mailtoUrl, setMailtoUrl] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatusMessage(null);
    setMailtoUrl(null);

    const nextErrors: FormErrors = {};
    if (name.trim().length < 2) {
      nextErrors.name = "Please enter your name (at least 2 characters).";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (message.trim().length < 10) {
      nextErrors.message = "Please enter a short message (at least 10 characters).";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setStatusKind("error");
      setStatusMessage("Please fix the highlighted fields before sending.");
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          message: message.trim(),
          website,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        mode?: string;
        mailtoUrl?: string;
        error?: string;
        errors?: FormErrors;
      };

      if (!res.ok || !data.ok) {
        if (data.errors) setErrors(data.errors);
        setStatusKind("error");
        setStatusMessage(data.error || "Unable to submit right now.");
        return;
      }

      if (data.mode === "mailto-fallback" && data.mailtoUrl) {
        setStatusKind("fallback");
        setMailtoUrl(data.mailtoUrl);
        setStatusMessage(
          "Email relay is not configured on this server — open the prefilled email draft below or copy the address."
        );
        return;
      }

      setStatusKind("sent");
      setStatusMessage("Message sent cleanly. Thanks for reaching out!");
      setName("");
      setEmail("");
      setMessage("");
    } catch {
      setStatusKind("error");
      setStatusMessage(`Network error. You can email directly at ${contactEmail}.`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-3">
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
          className="block font-mono font-bold text-[12px] uppercase tracking-[0.06em] text-[#0B0B0F] mb-1"
        >
          Your Name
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
          aria-invalid={errors.name ? "true" : undefined}
          aria-describedby={errors.name ? "contact-name-error" : undefined}
          placeholder="Recruiter or Engineer Name"
          className="w-full min-h-[44px] px-3 py-2 bg-[var(--paper)] text-[#0B0B0F] border-2 border-[#0B0B0F] rounded-[2px] font-sans text-[14px] placeholder:text-[#3A3A44]/70"
        />
        {errors.name && (
          <p id="contact-name-error" className="mt-1 font-mono text-[12px] font-bold text-[#C8161D]">
            {errors.name}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="contact-email"
          className="block font-mono font-bold text-[12px] uppercase tracking-[0.06em] text-[#0B0B0F] mb-1"
        >
          Email Address
        </label>
        <input
          id="contact-email"
          name="email"
          type="email"
          required
          maxLength={160}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={errors.email ? "true" : undefined}
          aria-describedby={errors.email ? "contact-email-error" : undefined}
          placeholder="you@company.com"
          className="w-full min-h-[44px] px-3 py-2 bg-[var(--paper)] text-[#0B0B0F] border-2 border-[#0B0B0F] rounded-[2px] font-sans text-[14px] placeholder:text-[#3A3A44]/70"
        />
        {errors.email && (
          <p id="contact-email-error" className="mt-1 font-mono text-[12px] font-bold text-[#C8161D]">
            {errors.email}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="block font-mono font-bold text-[12px] uppercase tracking-[0.06em] text-[#0B0B0F] mb-1"
        >
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          required
          minLength={10}
          maxLength={2000}
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          aria-invalid={errors.message ? "true" : undefined}
          aria-describedby={errors.message ? "contact-message-error" : undefined}
          placeholder="Internship role, collaboration, or quick hello..."
          className="w-full px-3 py-2 bg-[var(--paper)] text-[#0B0B0F] border-2 border-[#0B0B0F] rounded-[2px] font-sans text-[14px] placeholder:text-[#3A3A44]/70"
        />
        {errors.message && (
          <p id="contact-message-error" className="mt-1 font-mono text-[12px] font-bold text-[#C8161D]">
            {errors.message}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="min-h-[44px] px-5 py-2 inline-flex items-center gap-2 bg-[var(--kit-primary)] text-white border-2 border-[#0B0B0F] rounded-[2px] shadow-[4px_4px_0_#0B0B0F] hover:bg-[var(--kit-primary-hover)] disabled:opacity-60 font-mono font-bold text-[14px] uppercase tracking-[0.06em] transition-colors duration-[400ms] cursor-pointer"
      >
        <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{submitting ? "Sending..." : "Send Note"}</span>
      </button>

      <div aria-live="polite" className="min-h-[20px]">
        {statusMessage && (
          <div
            className={`p-3 border-2 border-[#0B0B0F] rounded-[2px] text-[14px] font-sans space-y-2 ${
              statusKind === "error"
                ? "bg-[#C8161D] text-white"
                : statusKind === "fallback"
                  ? "bg-[#F2C300] text-[#0B0B0F]"
                  : "bg-[#0B0B0F] text-[#F4F1EA]"
            }`}
          >
            <p className="font-semibold">{statusMessage}</p>
            {mailtoUrl && (
              <a
                href={mailtoUrl}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-1.5 bg-[#0B0B0F] text-[#F2C300] rounded-[2px] font-mono font-bold uppercase text-[12px]"
              >
                <Mail className="w-4 h-4" aria-hidden="true" />
                <span>Open Prefilled Email Draft</span>
              </a>
            )}
          </div>
        )}
      </div>
    </form>
  );
}
