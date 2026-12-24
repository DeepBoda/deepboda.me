"use client";

import { useEffect, useRef, useState } from "react";
import { SITE } from "@/lib/content";

/* Every form on the site posts to a Cloudflare Pages Function on this same
   domain (functions/api). If that is ever down, the form says so and hands the
   visitor a ready email instead, so nothing typed is lost. */

type Result = { ok: boolean; error?: string; already?: boolean };

export async function post(path: string, data: Record<string, unknown>): Promise<Result> {
  try {
    const r = await fetch(path, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...data, page: location.pathname }),
    });
    const j = (await r.json().catch(() => ({}))) as Result;
    return r.ok ? { ...j, ok: true } : { ok: false, error: j.error || String(r.status) };
  } catch {
    return { ok: false, error: "network" };
  }
}

const SAY: Record<string, string> = {
  email: "That email doesn't look right. Check it once?",
  message: "Write a line or two first.",
  slow: "That's a lot of sends from here. Try again in an hour,",
};

function track(ev: string, params: Record<string, string>) {
  const w = window as unknown as { gtag?: (...a: unknown[]) => void };
  w.gtag?.("event", ev, params);
}

/* the field bots fill and people never see */
function Trap() {
  return (
    <div aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, overflow: "hidden" }}>
      <label>
        Website
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}

export const TOPICS = [
  "A project",
  "Hiring me full time",
  "Release check",
  "A guide I bought",
  "Something else",
] as const;

export function ContactForm({
  topic,
  topics = TOPICS as unknown as string[],
  source = "contact",
  cta = "Send it",
  defaultMessage,
  placeholder = "Our deploys fail every Friday and nobody knows why.",
}: {
  topic?: string;
  topics?: string[];
  source?: string;
  cta?: string;
  defaultMessage?: string;
  placeholder?: string;
}) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [err, setErr] = useState("");
  const [pick, setPick] = useState(topic ?? topics[0]);
  const started = useRef(0);
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    started.current = Date.now();
  }, []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState("sending");
    setErr("");
    const r = await post("/api/contact", {
      kind: source,
      topic: pick,
      name: f.get("name"),
      email: f.get("email"),
      message: f.get("message"),
      website: f.get("website"),
      t: started.current,
    });
    if (r.ok) {
      setState("sent");
      track("form_sent", { form: source, topic: pick });
    } else {
      setState("error");
      setErr(SAY[r.error ?? ""] ?? "");
      track("form_error", { form: source, error: r.error ?? "unknown" });
    }
  }

  const mailBody = () => {
    const f = form.current ? new FormData(form.current) : null;
    return `mailto:${SITE.email}?subject=${encodeURIComponent(pick)}&body=${encodeURIComponent(String(f?.get("message") ?? ""))}`;
  };

  if (state === "sent") {
    return (
      <div className="fm-done" role="status">
        <span className="fm-tick" aria-hidden="true">✓</span>
        <p className="h4">Got it. It's in my inbox.</p>
        <p className="mt-2 text-[var(--mid)] leading-relaxed">
          I read every message myself and reply from {SITE.email}. Check spam if you don't see it.
        </p>
        <button type="button" className="link-u t-sm mt-4" onClick={() => setState("idle")}>
          Send another
        </button>
      </div>
    );
  }

  return (
    <form ref={form} className="fm" onSubmit={submit} noValidate={false}>
      <Trap />
      {topics.length > 1 ? (
        <fieldset className="fm-topics">
          <legend className="fm-label">What's it about?</legend>
          <div className="br-chips">
            {topics.map((t) => (
              <button key={t} type="button" className="br-chip" aria-pressed={pick === t} onClick={() => setPick(t)}>
                {t}
              </button>
            ))}
          </div>
        </fieldset>
      ) : null}
      <div className="fm-row">
        <label className="fm-field">
          <span className="fm-label">Your name</span>
          <input name="name" className="br-input" autoComplete="name" maxLength={120} placeholder="Asha" />
        </label>
        <label className="fm-field">
          <span className="fm-label">Your email</span>
          <input name="email" type="email" required className="br-input" autoComplete="email" maxLength={200} placeholder="you@company.com" />
        </label>
      </div>
      <label className="fm-field">
        <span className="fm-label">What's going on?</span>
        <textarea
          name="message"
          required
          minLength={4}
          maxLength={6000}
          rows={5}
          className="br-input"
          defaultValue={defaultMessage}
          placeholder={placeholder}
        />
      </label>
      <div className="fm-send">
        <button type="submit" className="btn-primary" disabled={state === "sending"} data-ev="form_submit" data-ev-form={source}>
          {state === "sending" ? "Sending" : cta}
        </button>
        <span className="t-xs text-[var(--faint)]">Goes straight to me. No list, no sales calls.</span>
      </div>
      {state === "error" ? (
        <p className="fm-err" role="alert">
          {err || "It didn't go through on my side."}{" "}
          {err === SAY.email || err === SAY.message ? null : (
            <>
          <a href={mailBody()} className="link-u text-[var(--ink)]">{err === SAY.slow ? "or send it by email" : "Send it by email instead"}</a>
          {" "}or{" "}
          <a
            href={`https://wa.me/${SITE.phone.replace(/\D/g, "")}`}
            target="_blank"
            rel="noopener"
            className="link-u text-[var(--ink)]"
          >
            WhatsApp
          </a>
          .
            </>
          )}
        </p>
      ) : null}
    </form>
  );
}

/* "Tell me when there's a new lab." One field, one promise. */
export function SignupForm({
  source,
  title = "New labs, by email.",
  note = "When I break something new and write it up, or a 2027 deadline moves. A few emails a year. Leave any time.",
  compact = false,
  onDone,
}: {
  source: string;
  title?: string | null;
  note?: string | null;
  compact?: boolean;
  onDone?: () => void;
}) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [err, setErr] = useState("");

  useEffect(() => {
    if (localStorage.getItem("db-subscribed")) setState("sent");
  }, []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState("sending");
    const r = await post("/api/subscribe", { email: f.get("email"), source, website: f.get("website") });
    if (r.ok) {
      localStorage.setItem("db-subscribed", "1");
      setState("sent");
      track("signup", { source });
      onDone?.();
    } else {
      setState("error");
      setErr(SAY[r.error ?? ""] ?? "That didn't go through. Try once more?");
    }
  }

  return (
    <div className={compact ? "su su-compact" : "su"}>
      {title ? <p className={compact ? "font-semibold" : "h4"}>{title}</p> : null}
      {note ? <p className="su-note">{note}</p> : null}
      {state === "sent" ? (
        <p className="su-done" role="status">
          <span aria-hidden="true">✓</span> You're on the list. Thank you.
        </p>
      ) : (
        <form className="su-form" onSubmit={submit}>
          <Trap />
          <label className="sr-only" htmlFor={`su-${source}`}>Your email</label>
          <input
            id={`su-${source}`}
            name="email"
            type="email"
            required
            autoComplete="email"
            maxLength={200}
            className="br-input"
            placeholder="you@email.com"
          />
          <button type="submit" className="btn-primary" disabled={state === "sending"} data-ev="signup_submit" data-ev-source={source}>
            {state === "sending" ? "Adding" : "Count me in"}
          </button>
        </form>
      )}
      {state === "error" ? <p className="fm-err" role="alert">{err}</p> : null}
    </div>
  );
}
