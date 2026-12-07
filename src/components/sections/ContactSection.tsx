"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Mail,
  Phone,
  Send,
} from "lucide-react";
import { LiquidCard } from "@/components/ui/LiquidCard";
import { MotionReveal } from "@/components/ui/MotionReveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { GithubIcon, LinkedinIcon } from "@/components/ui/SocialIcons";
import { profile } from "@/data/profile";
import { contactSchema } from "@/lib/contactSchema";
import { cn } from "@/lib/cn";

type FormStatus = "idle" | "submitting" | "success" | "error";

interface FieldErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

export function ContactSection() {
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [subject, setSubject] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [website, setWebsite] = React.useState(""); // honeypot

  const [errors, setErrors] = React.useState<FieldErrors>({});
  const [status, setStatus] = React.useState<FormStatus>("idle");
  const [feedback, setFeedback] = React.useState("");
  const [copied, setCopied] = React.useState(false);

  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  const copyTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  // Auto-fade the success banner away after 5 seconds
  React.useEffect(() => {
    if (status !== "success") return;
    const timer = window.setTimeout(() => {
      setStatus("idle");
      setFeedback("");
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [status]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  const handleMessageChange = (value: string) => {
    setMessage(value);
    if (errors.message) {
      setErrors((prev) => ({ ...prev, message: undefined }));
    }
    const el = textareaRef.current;
    if (el) {
      el.style.height = "auto";
      el.style.height = `${Math.min(240, Math.max(128, el.scrollHeight))}px`;
    }
  };

  const clearFieldError = (field: keyof FieldErrors) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "submitting") return;

    const payload = { name, email, subject, message, website };
    const parsed = contactSchema.safeParse(payload);

    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof FieldErrors | undefined;
        if (key && !nextErrors[key]) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      setStatus("error");
      setFeedback("Please review the highlighted fields before sending.");
      return;
    }

    setErrors({});
    setStatus("submitting");
    setFeedback("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        fieldErrors?: FieldErrors;
      };

      if (!res.ok || !data.ok) {
        if (data.fieldErrors) setErrors(data.fieldErrors);
        setStatus("error");
        setFeedback(
          data.error ||
          `Couldn't send your message right now. Please email ${profile.email} directly.`
        );
        return;
      }

      setStatus("success");
      setFeedback("Thanks for reaching out! your message has been delivered!");
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
      if (textareaRef.current) {
        textareaRef.current.style.height = "128px";
      }
    } catch {
      setStatus("error");
      setFeedback(
        `Network issue while sending. You can email ${profile.email} directly instead.`
      );
    }
  };

  const mailtoHref = `mailto:${profile.email}?subject=${encodeURIComponent(
    subject || `Hello ${profile.firstName}`
  )}`;

  return (
    <div className="space-y-8 sm:space-y-10">
      <MotionReveal>
        <SectionHeading
          align="center"
          index="08"
          eyebrow="Contact"
          title="Let’s build something meaningful."
          description="Open to software engineering & DevOps internships and collaborations."
        />
      </MotionReveal>

      <MotionReveal className="mx-auto w-full max-w-3xl">
        <LiquidCard interactive={false} className="p-4 sm:p-8">
          {/* Top Integrated Quick-Connect Header: Copy Email + Clickable Logo Links */}
          <div
            className="mb-6 flex flex-col items-center gap-3.5 border-b pb-5 text-center sm:mb-8 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4 sm:text-left"
            style={{ borderColor: "var(--cs-divider)" }}
          >
            {/* Copyable Email Chip */}
            <div className="flex min-w-0 max-w-full items-center justify-center gap-2 sm:justify-start">
              <span
                className="inline-flex h-2.5 w-2.5 shrink-0 rounded-full bg-accent animate-pulse"
                aria-hidden="true"
              />
              <button
                type="button"
                onClick={handleCopyEmail}
                title="Copy email address"
                className="group inline-flex min-w-0 max-w-full cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 font-sans text-xs font-medium text-foreground transition hover:border-accent/60 sm:px-3.5 sm:text-sm"
                style={{
                  borderColor: copied
                    ? "var(--cs-pill-border)"
                    : "var(--cs-divider)",
                  backgroundColor: copied
                    ? "var(--cs-pill-bg)"
                    : "var(--cs-control-bg)",
                  color: copied ? "var(--cs-pill-text)" : undefined,
                }}
              >
                <span className="truncate font-heading font-semibold">
                  {profile.email}
                </span>
                {copied ? (
                  <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <Copy
                    className="h-3.5 w-3.5 shrink-0 text-muted transition-colors group-hover:text-accent"
                    aria-hidden="true"
                  />
                )}
              </button>
            </div>

            {/* Direct Clickable Channel Logos */}
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start sm:gap-2.5">
              <a
                href={`mailto:${profile.email}`}
                aria-label="Send email"
                title="Send Email"
                className="liquid-glass liquid-glass-interactive inline-flex h-10 w-10 items-center justify-center rounded-full text-foreground transition hover:text-accent"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
              </a>

              <a
                href={profile.links.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub profile"
                title="GitHub"
                className="liquid-glass liquid-glass-interactive inline-flex h-10 w-10 items-center justify-center rounded-full text-foreground transition hover:text-accent"
              >
                <GithubIcon className="h-4.5 w-4.5" />
              </a>

              <a
                href={profile.links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn profile"
                title="LinkedIn"
                className="liquid-glass liquid-glass-interactive inline-flex h-10 w-10 items-center justify-center rounded-full text-accent-secondary transition hover:text-accent"
              >
                <LinkedinIcon className="h-4.5 w-4.5" />
              </a>

              {profile.phone ? (
                <a
                  href={`tel:${profile.phone.replace(/\s+/g, "")}`}
                  aria-label={`Call ${profile.phone}`}
                  title={`Call ${profile.phone}`}
                  className="liquid-glass liquid-glass-interactive inline-flex h-10 items-center gap-2 rounded-full px-3.5 font-sans text-xs font-semibold text-foreground transition hover:text-accent sm:text-[13px]"
                >
                  <Phone className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  <span className="tabular-nums">{profile.phone}</span>
                </a>
              ) : null}
            </div>
          </div>

          {/* Interactive Message Form */}
          <form onSubmit={handleSubmit} noValidate className="space-y-5 pt-2">
            {/* Hidden Honeypot Trap */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
            >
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

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Name */}
              <div className="space-y-1.5">
                <label
                  htmlFor="contact-name"
                  className="block font-sans text-xs font-semibold uppercase tracking-[0.08em] text-muted"
                >
                  Name
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    clearFieldError("name");
                  }}
                  aria-invalid={Boolean(errors.name)}
                  className={cn(
                    "w-full rounded-xl border px-3.5 py-2.5 font-sans text-sm text-foreground placeholder:text-muted/65 transition outline-none focus:border-accent",
                    errors.name && "border-red-500/70"
                  )}
                  style={{
                    borderColor: errors.name ? undefined : "var(--cs-divider)",
                    backgroundColor: "var(--cs-control-bg)",
                  }}
                />
                {errors.name ? (
                  <p className="font-sans text-xs text-red-400">{errors.name}</p>
                ) : null}
              </div>

              {/* Email */}
              <div className="space-y-1.5">
                <label
                  htmlFor="contact-email"
                  className="block font-sans text-xs font-semibold uppercase tracking-[0.08em] text-muted"
                >
                  Email
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearFieldError("email");
                  }}
                  aria-invalid={Boolean(errors.email)}
                  className={cn(
                    "w-full rounded-xl border px-3.5 py-2.5 font-sans text-sm text-foreground placeholder:text-muted/65 transition outline-none focus:border-accent",
                    errors.email && "border-red-500/70"
                  )}
                  style={{
                    borderColor: errors.email ? undefined : "var(--cs-divider)",
                    backgroundColor: "var(--cs-control-bg)",
                  }}
                />
                {errors.email ? (
                  <p className="font-sans text-xs text-red-400">
                    {errors.email}
                  </p>
                ) : null}
              </div>
            </div>

            {/* Subject */}
            <div className="space-y-1.5">
              <label
                htmlFor="contact-subject"
                className="block font-sans text-xs font-semibold uppercase tracking-[0.08em] text-muted"
              >
                Subject
              </label>
              <input
                id="contact-subject"
                name="subject"
                type="text"
                required
                placeholder="Internship opportunity, project collaboration, or hello"
                value={subject}
                onChange={(e) => {
                  setSubject(e.target.value);
                  clearFieldError("subject");
                }}
                aria-invalid={Boolean(errors.subject)}
                className={cn(
                  "w-full rounded-xl border px-3.5 py-2.5 font-sans text-sm text-foreground placeholder:text-muted/65 transition outline-none focus:border-accent",
                  errors.subject && "border-red-500/70"
                )}
                style={{
                  borderColor: errors.subject ? undefined : "var(--cs-divider)",
                  backgroundColor: "var(--cs-control-bg)",
                }}
              />
              {errors.subject ? (
                <p className="font-sans text-xs text-red-400">
                  {errors.subject}
                </p>
              ) : null}
            </div>

            {/* Auto-Expanding Message Textarea */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="contact-message"
                  className="block font-sans text-xs font-semibold uppercase tracking-[0.08em] text-muted"
                >
                  Message
                </label>
                <span className="font-sans text-xs text-muted tabular-nums">
                  {message.length} / 2000
                </span>
              </div>
              <textarea
                ref={textareaRef}
                id="contact-message"
                name="message"
                required
                rows={5}
                maxLength={2000}
                placeholder="Tell me about the role, project, or idea you'd like to discuss..."
                value={message}
                onChange={(e) => handleMessageChange(e.target.value)}
                aria-invalid={Boolean(errors.message)}
                className={cn(
                  "min-h-[128px] w-full resize-none rounded-xl border px-3.5 py-2.5 font-sans text-sm leading-relaxed text-foreground placeholder:text-muted/65 transition outline-none focus:border-accent",
                  errors.message && "border-red-500/70"
                )}
                style={{
                  borderColor: errors.message ? undefined : "var(--cs-divider)",
                  backgroundColor: "var(--cs-control-bg)",
                }}
              />
              {errors.message ? (
                <p className="font-sans text-xs text-red-400">
                  {errors.message}
                </p>
              ) : null}
            </div>

            {/* Status Feedback (left) + Submit Button (right) — static card height */}
            <div className="flex min-h-[46px] flex-col-reverse items-center gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              <div className="flex min-w-0 flex-1 justify-center sm:justify-start">
                <AnimatePresence mode="wait">
                  {status === "success" || status === "error" ? (
                    <motion.div
                      key={status}
                      initial={{ opacity: 0, x: -12, scale: 0.97, filter: "blur(4px)" }}
                      animate={{ opacity: 1, x: 0, scale: 1, filter: "blur(0px)" }}
                      exit={{
                        opacity: 0,
                        x: -8,
                        scale: 0.98,
                        filter: "blur(3px)",
                        transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
                      }}
                      transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
                      role="status"
                      aria-live="polite"
                      className="inline-flex max-w-full flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border px-3.5 py-2.5 font-sans text-xs sm:text-[13px]"
                      style={
                        status === "success"
                          ? {
                            borderColor: "var(--cs-pill-border)",
                            backgroundColor: "var(--cs-pill-bg)",
                            color: "var(--cs-foreground)",
                          }
                          : {
                            borderColor: "rgba(239, 68, 68, 0.35)",
                            backgroundColor: "rgba(239, 68, 68, 0.1)",
                            color: "var(--cs-foreground)",
                          }
                      }
                    >
                      <div className="flex items-center gap-2">
                        {status === "success" ? (
                          <CheckCircle2
                            className="h-4 w-4 shrink-0 text-accent"
                            aria-hidden="true"
                          />
                        ) : (
                          <AlertCircle
                            className="h-4 w-4 shrink-0 text-red-400"
                            aria-hidden="true"
                          />
                        )}
                        <span>{feedback}</span>
                      </div>

                      {status === "error" ? (
                        <a
                          href={mailtoHref}
                          className="shrink-0 font-semibold text-accent underline underline-offset-4 hover:opacity-85"
                        >
                          Email directly ↗
                        </a>
                      ) : null}
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>

              <button
                type="submit"
                disabled={status === "submitting"}
                className="inline-flex w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl px-6 py-3 font-sans text-sm font-semibold text-white shadow-lg transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
                style={{ background: "var(--cs-btn-primary)" }}
              >
                {status === "submitting" ? (
                  <>
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                    <span>Sending…</span>
                  </>
                ) : (
                  <>
                    <span>Send Message</span>
                    <Send className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </button>
            </div>
          </form>
        </LiquidCard>
      </MotionReveal>
    </div>
  );
}
