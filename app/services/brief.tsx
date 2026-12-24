"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { SITE } from "@/lib/content";
import { post } from "@/app/forms";

const WHO = [
  { id: "business", t: "A founder or a business", s: "You need something built, launched or kept running" },
  { id: "agency", t: "An agency or a freelancer", s: "You keep the client, I take the part your team does not do" },
  { id: "hiring", t: "A company hiring full time", s: "A DevOps or full-stack role on your team" },
] as const;

const NEEDS = [
  "Mobile app",
  "Website or web app",
  "SaaS product",
  "Backend or API",
  "Cloud and DevOps setup",
  "CI/CD pipeline",
  "Play Store or App Store release",
  "AI feature",
  "Fix something broken",
  "Audit before it breaks",
  "Someone to run it monthly",
];

const STAGE = ["Just an idea", "Built, needs to launch", "Live, and it has problems", "Live, needs an owner"];
const WHEN = ["This week", "This month", "In 1 to 3 months", "Just exploring"];
const BUDGET = [
  "Not sure yet",
  "Under $500 · ₹40k",
  "$500 to $2,500 · ₹40k to ₹2L",
  "$2,500 and up · ₹2L+",
  "Monthly, ongoing",
];

type Who = (typeof WHO)[number]["id"];

export default function Brief() {
  const [who, setWho] = useState<Who>("business");
  const [needs, setNeeds] = useState<string[]>([]);
  const [stage, setStage] = useState(STAGE[0]);
  const [when, setWhen] = useState(WHEN[1]);
  const [budget, setBudget] = useState(BUDGET[0]);
  const [about, setAbout] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [copied, setCopied] = useState(false);
  const [sent, setSent] = useState<"idle" | "sending" | "sent" | "error" | "needmail">("idle");
  const [started] = useState(() => Date.now());

  // /services?for=agency#brief preselects the audience
  useEffect(() => {
    const f = new URLSearchParams(window.location.search).get("for");
    if (f === "agency" || f === "business" || f === "hiring") setWho(f);
  }, []);

  const toggle = (n: string) =>
    setNeeds((x) => (x.includes(n) ? x.filter((y) => y !== n) : [...x, n]));

  const subject = useMemo(() => {
    const what = needs.length ? needs.slice(0, 2).join(", ") + (needs.length > 2 ? " and more" : "") : "a project";
    return who === "agency" ? `Agency brief: ${what}` : `Project brief: ${what}`;
  }, [needs, who]);

  const body = useMemo(() => {
    const lines = [
      "Hi Deep,",
      "",
      who === "agency"
        ? "I run an agency or freelance practice and need help on a client project."
        : "I would like to talk about a project.",
      "",
      `What: ${needs.length ? needs.join(", ") : "not sure yet"}`,
      `Where it is now: ${stage}`,
      `When: ${when}`,
      `Budget: ${budget}`,
    ];
    if (about.trim()) lines.push("", about.trim());
    lines.push("", name.trim() ? `Thanks,\n${name.trim()}` : "Thanks");
    return lines.join("\n");
  }, [who, needs, stage, when, budget, about, name]);

  const mail = `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const wa = `https://wa.me/${SITE.phone.replace(/\D/g, "")}?text=${encodeURIComponent(`${subject}\n\n${body}`)}`;

  const send = async () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setSent("needmail");
      document.getElementById("br-email")?.focus();
      return;
    }
    setSent("sending");
    const r = await post("/api/contact", {
      kind: "brief",
      topic: who,
      subject,
      name,
      email: email.trim(),
      message: body,
      t: started,
    });
    setSent(r.ok ? "sent" : "error");
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${subject}\n\n${body}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };

  return (
    <div className="oc-shell br" style={{ ["--tint" as string]: "var(--l2)" }}>
      <fieldset className="br-step">
        <legend className="br-legend">
          <span className="mono">01</span> I am
        </legend>
        <div className="br-who">
          {WHO.map((w) => (
            <button
              key={w.id}
              type="button"
              className="br-card"
              aria-pressed={who === w.id}
              onClick={() => setWho(w.id)}
            >
              <span className="font-semibold">{w.t}</span>
              <span className="t-sm text-[var(--soft)] leading-snug">{w.s}</span>
            </button>
          ))}
        </div>
      </fieldset>

      {who === "hiring" ? (
        <div className="br-hiring mt-6">
          <p className="h4">Then the hire page is the faster route.</p>
          <p className="mt-2 text-[var(--mid)] leading-relaxed max-w-[56ch]">
            It has the CV, notice period, where I can work and how to reach me,
            so you do not have to ask.
          </p>
          <Link href="/hire" className="btn-primary mt-5">
            Go to the hire page
          </Link>
        </div>
      ) : (
        <div className="br-grid">
          <div className="br-form">
            <fieldset className="br-step">
              <legend className="br-legend">
                <span className="mono">02</span> I need
                <span className="t-xs text-[var(--faint)] font-normal"> · pick any</span>
              </legend>
              <div className="br-chips">
                {NEEDS.map((n) => (
                  <button key={n} type="button" className="br-chip" aria-pressed={needs.includes(n)} onClick={() => toggle(n)}>
                    {n}
                  </button>
                ))}
              </div>
            </fieldset>

            <Choice n="03" label="Where it is now" items={STAGE} value={stage} set={setStage} />
            <Choice n="04" label="When" items={WHEN} value={when} set={setWhen} />
            <Choice n="05" label="Budget you have in mind" items={BUDGET} value={budget} set={setBudget} />

            <div className="br-step">
              <label htmlFor="br-about" className="br-legend">
                <span className="mono">06</span> In a line or two, what is going on?
              </label>
              <textarea
                id="br-about"
                className="br-input"
                rows={3}
                maxLength={600}
                value={about}
                onChange={(e) => setAbout(e.target.value)}
                placeholder={
                  who === "agency"
                    ? "Client's Flutter app is built, we need Play and App Store release and a backend on AWS."
                    : "Our API slows down every evening and the AWS bill keeps going up."
                }
              />
              <label htmlFor="br-name" className="sr-only">
                Your name
              </label>
              <input
                id="br-name"
                className="br-input mt-3"
                value={name}
                maxLength={80}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name (company optional)"
              />
              <label htmlFor="br-email" className="sr-only">
                Your email
              </label>
              <input
                id="br-email"
                type="email"
                autoComplete="email"
                className="br-input mt-3"
                value={email}
                maxLength={200}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (sent === "needmail") setSent("idle");
                }}
                placeholder="Your email, so I can reply"
              />
            </div>
          </div>

          <div className="br-out">
            <p className="eyebrow">Your message</p>
            <div className="br-preview mt-3" aria-live="polite">
              <p className="font-semibold">{subject}</p>
              <p className="mt-3 whitespace-pre-wrap">{body}</p>
            </div>
            {sent === "sent" ? (
              <div className="fm-done mt-4" role="status">
                <span className="fm-tick" aria-hidden="true">✓</span>
                <p className="h4">Sent. It's in my inbox.</p>
                <p className="mt-2 text-[var(--mid)] leading-relaxed">I'll reply to {email.trim()} myself.</p>
              </div>
            ) : null}
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                className="btn-primary"
                onClick={send}
                disabled={sent === "sending" || sent === "sent"}
                data-ev="brief_send"
                data-ev-method="form"
                data-ev-who={who || "none"}
              >
                {sent === "sending" ? "Sending" : sent === "sent" ? "Sent" : "Send from here"}
              </button>
              <a href={mail} className="btn" data-ev="brief_send" data-ev-method="email" data-ev-who={who || "none"}>
                Send by email
              </a>
              <a href={wa} className="btn" target="_blank" rel="noopener" data-ev="brief_send" data-ev-method="whatsapp" data-ev-who={who || "none"}>
                Send on WhatsApp
              </a>
              <button type="button" className="btn" onClick={copy} data-ev="brief_send" data-ev-method="copy" data-ev-who={who || "none"}>
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <p className="mt-4 t-xs text-[var(--faint)] leading-relaxed">
              {sent === "needmail" ? (
                <span className="text-[var(--ink)]">Add your email above so I can reply. </span>
              ) : sent === "error" ? (
                <span className="text-[var(--ink)]">That didn't go through on my side. Use email or WhatsApp, same text. </span>
              ) : null}
              Send from here puts it straight in my inbox. The other buttons open
              your own email or WhatsApp with this text in it. Either way you get
              an honest answer from me, including when the answer is that you do
              not need me.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function Choice({
  n,
  label,
  items,
  value,
  set,
}: {
  n: string;
  label: string;
  items: string[];
  value: string;
  set: (v: string) => void;
}) {
  return (
    <fieldset className="br-step">
      <legend className="br-legend">
        <span className="mono">{n}</span> {label}
      </legend>
      <div className="br-chips">
        {items.map((it) => (
          <button key={it} type="button" className="br-chip" aria-pressed={value === it} onClick={() => set(it)}>
            {it}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
