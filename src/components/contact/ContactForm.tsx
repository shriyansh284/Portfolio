"use client";

import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { profile } from "@/content/profile";
import { cn } from "@/lib/utils";

/** The optional form backend is only used when it's a well-formed https URL. */
const ENDPOINT = (() => {
  const raw = process.env.NEXT_PUBLIC_FORM_ENDPOINT;
  if (!raw) return null;
  try {
    return new URL(raw).protocol === "https:" ? raw : null;
  } catch {
    return null;
  }
})();

const LIMITS = { name: 100, email: 254, message: 5000 } as const;
const MIN_FILL_MS = 1500; // faster than any human can fill the form → treat as a bot
const COOLDOWN_MS = 30_000; // client-side courtesy; the form provider enforces real rate limits

/** Remove control characters. Single-line fields lose newlines too (no header/URL injection). */
const clean = (v: FormDataEntryValue | null, multiline = false) =>
  String(v ?? "")
    // eslint-disable-next-line no-control-regex
    .replace(multiline ? /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g : /[\u0000-\u001F\u007F]/g, "")
    .trim();

type Status = "idle" | "sending" | "sent" | "mailto" | "error" | "wait";

const field =
  "peer w-full rounded-xl border border-line bg-ink-950/60 px-4 pb-2.5 pt-6 text-[15px] text-fg outline-none transition-[border-color,box-shadow] placeholder:text-transparent focus:border-cyan/50 focus:shadow-[0_0_0_4px_rgba(61,217,235,0.08)] aria-[invalid=true]:border-[#eb6263]/60";
const floatLabel =
  "pointer-events-none absolute left-4 top-4 origin-left text-[15px] text-subtle transition-all duration-200 peer-focus:top-2 peer-focus:text-[11px] peer-focus:text-cyan peer-[:not(:placeholder-shown)]:top-2 peer-[:not(:placeholder-shown)]:text-[11px]";

export function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const mountedAt = useRef(0);
  const lastSentAt = useRef(0);

  useEffect(() => {
    mountedAt.current = Date.now();
  }, []);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    // Bots: the hidden honeypot is filled in, or the form was submitted inhumanly fast.
    if (data.get("company") || Date.now() - mountedAt.current < MIN_FILL_MS) return;

    const name = clean(data.get("name"));
    const email = clean(data.get("email"));
    const message = clean(data.get("message"), true);

    const next: Record<string, string> = {};
    if (!name) next.name = "Please add your name.";
    else if (name.length > LIMITS.name) next.name = `Please keep your name under ${LIMITS.name} characters.`;
    if (email.length > LIMITS.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Please enter a valid email address.";
    if (message.length < 10) next.message = "A sentence or two helps me reply properly.";
    else if (message.length > LIMITS.message) next.message = `Please keep it under ${LIMITS.message} characters.`;
    setErrors(next);
    if (Object.keys(next).length) return;

    if (ENDPOINT) {
      if (Date.now() - lastSentAt.current < COOLDOWN_MS) {
        setStatus("wait");
        return;
      }
      setStatus("sending");
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 10_000);
      try {
        const res = await fetch(ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ name, email, message }),
          credentials: "omit",
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(String(res.status));
        lastSentAt.current = Date.now();
        setStatus("sent");
        form.reset();
      } catch {
        setStatus("error");
      } finally {
        window.clearTimeout(timeout);
      }
      return;
    }

    // No form backend configured: hand off to the visitor's email client.
    const subject = encodeURIComponent(`Portfolio enquiry from ${name}`);
    const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`);
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
    setStatus("mailto");
  };

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-3" aria-describedby="form-status">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="relative">
          <input id="cf-name" name="name" autoComplete="name" maxLength={LIMITS.name} placeholder="Your name" className={field} aria-invalid={!!errors.name} aria-describedby={errors.name ? "cf-name-err" : undefined} />
          <label htmlFor="cf-name" className={floatLabel}>
            Your name
          </label>
          {errors.name ? (
            <p id="cf-name-err" className="mt-1.5 text-xs text-[#eb6263]">
              {errors.name}
            </p>
          ) : null}
        </div>
        <div className="relative">
          <input id="cf-email" name="email" type="email" autoComplete="email" maxLength={LIMITS.email} placeholder="Email" className={field} aria-invalid={!!errors.email} aria-describedby={errors.email ? "cf-email-err" : undefined} />
          <label htmlFor="cf-email" className={floatLabel}>
            Email
          </label>
          {errors.email ? (
            <p id="cf-email-err" className="mt-1.5 text-xs text-[#eb6263]">
              {errors.email}
            </p>
          ) : null}
        </div>
      </div>
      <div className="relative">
        <textarea
          id="cf-message"
          name="message"
          rows={5}
          maxLength={LIMITS.message}
          placeholder="What are you working on?"
          className={cn(field, "resize-none")}
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "cf-message-err" : undefined}
        />
        <label htmlFor="cf-message" className={floatLabel}>
          What are you working on?
        </label>
        {errors.message ? (
          <p id="cf-message-err" className="mt-1.5 text-xs text-[#eb6263]">
            {errors.message}
          </p>
        ) : null}
      </div>
      {/* honeypot */}
      <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
        <button
          type="submit"
          disabled={status === "sending"}
          className="group relative inline-flex h-12 items-center gap-2.5 overflow-hidden rounded-full bg-[linear-gradient(110deg,#3d7bff,#7c5cff_55%,#3dd9eb)] px-6 text-sm font-medium text-white shadow-[0_10px_40px_-12px_rgba(76,141,255,0.7)] transition-shadow hover:shadow-[0_14px_50px_-10px_rgba(124,92,255,0.85)] disabled:opacity-70"
        >
          {status === "sending" ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <Send size={16} aria-hidden className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />}
          {status === "sending" ? "Sending…" : "Send message"}
        </button>
        <p className="text-xs text-subtle">{ENDPOINT ? "I usually reply within a couple of days." : "Opens your email app with the message ready."}</p>
      </div>

      <div id="form-status" aria-live="polite">
        <AnimatePresence>
          {status === "sent" || status === "mailto" || status === "error" || status === "wait" ? (
            <motion.p
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={cn(
                "flex items-start gap-2 rounded-xl border px-4 py-3 text-sm",
                status === "error" ? "border-[#eb6263]/30 bg-[#eb6263]/[0.06] text-fg" : "border-[#53c556]/30 bg-[#53c556]/[0.06] text-fg",
              )}
            >
              <CheckCircle2 size={16} className={cn("mt-0.5 shrink-0", status === "error" ? "text-[#eb6263]" : "text-[#53c556]")} aria-hidden />
              <span>
                {status === "sent" && "Thanks! Your message is on its way. I'll get back to you soon."}
                {status === "wait" && "Your last message was just sent. Please wait a moment before sending another."}
                {status === "mailto" && (
                  <>
                    Your email app should now be open with the message ready to send. If it didn&apos;t open, email me directly at{" "}
                    <a href={`mailto:${profile.email}`} className="underline underline-offset-4">
                      {profile.email}
                    </a>
                    .
                  </>
                )}
                {status === "error" && (
                  <>
                    Something went wrong sending that. Please email me directly at{" "}
                    <a href={`mailto:${profile.email}`} className="underline underline-offset-4">
                      {profile.email}
                    </a>
                    .
                  </>
                )}
              </span>
            </motion.p>
          ) : null}
        </AnimatePresence>
      </div>
    </form>
  );
}
