"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { CHECKS, FIX_ORDER, gradeOf, scoreOf, type Answer } from "@/lib/checkup";
import { postBySlug } from "@/lib/posts";
import { SITE } from "@/lib/content";
import { CheckIcon } from "../scene-art";
import Share from "../share";
import { track } from "@/lib/track";

const KEY = "checkup-v1";

/* a hand drawn half dial, the needle swings to the score */
function Gauge({ score, tint }: { score: number; tint: string }) {
  const a = Math.PI * (1 - score / 100);
  const nx = 120 + Math.cos(a) * 74;
  const ny = 120 - Math.sin(a) * 74;
  return (
    <svg viewBox="0 0 240 140" className="dd ck-gauge" style={{ ["--tint" as string]: `var(${tint})` }} aria-hidden="true">
      <path d="M24 120 a96 96 0 0 1 192 0" className="ck-gauge-bg" />
      <path
        d="M24 120 a96 96 0 0 1 192 0"
        className="ck-gauge-fg"
        pathLength={100}
        style={{ strokeDasharray: `${score} 100` }}
      />
      {[0, 25, 50, 75, 100].map((t) => {
        const r = Math.PI * (1 - t / 100);
        return (
          <line
            key={t}
            x1={120 + Math.cos(r) * 104} y1={120 - Math.sin(r) * 104}
            x2={120 + Math.cos(r) * 112} y2={120 - Math.sin(r) * 112}
            className="ink"
          />
        );
      })}
      <line x1="120" y1="120" x2={nx} y2={ny} className="ink ck-needle" />
      <circle cx="120" cy="120" r="7" className="ck-hub" />
      <text x="20" y="138" className="hand sm muted">luck</text>
      <text x="220" y="138" textAnchor="end" className="hand sm muted">solid</text>
    </svg>
  );
}

export default function CheckupApp() {
  const [a, setA] = useState<Record<string, Answer>>({});
  const [show, setShow] = useState(false);
  const [copied, setCopied] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || "{}");
      if (s && typeof s === "object") {
        setA(s.a || {});
        setShow(!!s.show);
      }
    } catch {}
  }, []);

  const save = (next: Record<string, Answer>, sh: boolean) => {
    setA(next);
    setShow(sh);
    try { localStorage.setItem(KEY, JSON.stringify({ a: next, show: sh })); } catch {}
  };

  const answered = CHECKS.filter((c) => a[c.id]).length;
  const all = answered === CHECKS.length;
  const score = scoreOf(a);
  const grade = gradeOf(score);
  const gaps = CHECKS.filter((c) => a[c.id] === "no" || a[c.id] === "unsure")
    .sort((x, y) => FIX_ORDER.indexOf(x.id) - FIX_ORDER.indexOf(y.id));
  const yes = CHECKS.filter((c) => a[c.id] === "yes").length;
  const counted = CHECKS.filter((c) => a[c.id] && a[c.id] !== "na").length;

  const { mail, wa, text } = useMemo(() => {
    const subject = `Checkup: ${yes} of ${counted}, I would like help with the gaps`;
    const lines = gaps.map((g, i) => `${i + 1}. ${g.q} (${a[g.id] === "no" ? "No" : "Not sure"})`);
    const body = [
      `Hi Deep, I took the checkup on your site. ${yes} of ${counted} were a yes.`,
      "",
      "The gaps:",
      ...lines,
      "",
      "What we run on (if you know): ",
      "",
      "Name: ",
    ].join("\n");
    return {
      mail: `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
      wa: `https://wa.me/${SITE.phone.replace(/\D/g, "")}?text=${encodeURIComponent(`${subject}\n\n${body}`)}`,
      text: `${subject}\n\n${body}`,
    };
  }, [a, gaps, yes, counted]);

  const reveal = () => {
    save(a, true);
    track("checkup_complete", { yes, of: counted, gaps: gaps.length, grade: grade.t.replace(/\.$/, "") });
    requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const pick = (id: string, v: Answer) => save({ ...a, [id]: v }, show);

  return (
    <div className="ck">
      <div className="ck-progress" role="status" aria-live="polite">
        <div className="ck-bar"><span style={{ width: `${(answered / CHECKS.length) * 100}%` }} /></div>
        <span className="mono t-xs text-[var(--soft)]">{answered} of {CHECKS.length} answered</span>
      </div>

      <div className="ck-board mt-8">
      <span className="ck-clip" aria-hidden="true">
        <svg viewBox="0 0 120 44"><rect x="6" y="12" width="108" height="30" rx="8" /><rect x="38" y="2" width="44" height="18" rx="9" /><circle cx="60" cy="11" r="4" /></svg>
      </span>
      <div className="ck-sheet">
      <p className="ck-sheet-head mono"><span>Patient: your app</span><span>Doctor: Deep</span></p>
      <ol className="ck-list">
        {CHECKS.map((c, i) => {
          const v = a[c.id];
          const opts: [Answer, string][] = [["yes", "Yes"], ["unsure", "Not sure"], ["no", "No"]];
          if (c.na) opts.push(["na", c.na]);
          return (
            <li key={c.id} className="ck-q" data-v={v || ""}>
              <div className="ck-q-head">
                <span className="ck-ic-wrap"><CheckIcon name={c.icon} /></span>
                <div className="min-w-0">
                  <span className="mono t-xs text-[var(--faint)]">{String(i + 1).padStart(2, "0")}</span>
                  <p className="ck-q-t" id={`ck-${c.id}`}>{c.q}</p>
                </div>
              </div>
              <div className="ck-opts" role="radiogroup" aria-labelledby={`ck-${c.id}`}>
                {opts.map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    role="radio"
                    aria-checked={v === val}
                    className="ck-opt"
                    data-val={val}
                    onClick={() => pick(c.id, val)}
                  >
                    <span className="ck-box" aria-hidden="true">
                      <svg viewBox="0 0 20 20"><path d="M4 10.5l4 4l8-9" /></svg>
                    </span>
                    {label}
                  </button>
                ))}
              </div>
              {v && v !== "yes" && v !== "na" && (
                <p className="ck-why t-sm">{c.why}</p>
              )}
            </li>
          );
        })}
      </ol>
      </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-4">
        <button type="button" className="btn-primary" disabled={!all} onClick={reveal}>
          {all ? "See my score" : `Answer all ${CHECKS.length} to see your score`}
        </button>
        {answered > 0 && (
          <button type="button" className="link-u t-sm" onClick={() => save({}, false)}>
            Start over
          </button>
        )}
      </div>

      {show && all && (
        <div ref={resultRef} className="ck-slip-wrap mt-12">
        <div className="ck-result" style={{ ["--tint" as string]: `var(${grade.tint})` }}>
          <p className="ck-slip-head mono">
            <span>Checkup report</span>
            <span>{yes} of {counted} passed</span>
          </p>
          <div className="ck-result-top">
            <div className="ck-dial">
              <Gauge score={score} tint={grade.tint} />
              <p className="ck-score"><span>{yes}</span>/{counted}</p>
            </div>
            <div className="min-w-0">
              <p className="ck-stamp" aria-hidden="true">{grade.t.replace(".", "")}</p>
              <h2 className="h3 mt-5">{grade.t}</h2>
              <p className="mt-3 text-[var(--mid)] leading-relaxed max-w-[52ch]">{grade.b}</p>
            </div>
          </div>

          {gaps.length > 0 && (
            <>
              <p className="ck-rx mono mt-10"><span aria-hidden="true">Rx</span> What to fix, in this order</p>
              <ol className="ck-gaps mt-4">
                {gaps.map((g) => {
                  const p = g.post ? postBySlug(g.post) : null;
                  return (
                    <li key={g.id}>
                      <span className="ck-ic-wrap sm"><CheckIcon name={g.icon} /></span>
                      <div className="min-w-0">
                        <p className="font-semibold leading-snug">{g.fix}</p>
                        <p className="t-sm text-[var(--soft)] mt-1.5 leading-relaxed">
                          {a[g.id] === "unsure" ? "You were not sure. Finding out is step one. " : ""}
                          {g.why}
                        </p>
                        {p && (
                          <Link href={`/writing/${p.slug}`} className="link-u t-sm mt-2 inline-block">
                            Read: {p.title}
                          </Link>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </>
          )}

          <div className="ck-cta mt-10">
            <div className="min-w-0">
              <p className="h4">{gaps.length ? "Want these fixed without learning all of it?" : "Want a second pair of eyes anyway?"}</p>
              <p className="t-sm text-[var(--soft)] mt-2 max-w-[54ch] leading-relaxed">
                Send me your result. I reply with what I would do first and
                roughly how long it takes. If it is a ten minute fix, I will just
                tell you how.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a href={mail} className="btn-primary" data-ev="checkup_send" data-ev-method="email">Email me my result</a>
              <a href={wa} target="_blank" rel="noopener noreferrer" className="btn" data-ev="checkup_send" data-ev-method="whatsapp">WhatsApp</a>
              <button
                type="button"
                className="btn"
                data-ev="checkup_send"
                data-ev-method="copy"
                onClick={() => {
                  navigator.clipboard?.writeText(text).then(() => {
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1800);
                  }).catch(() => {});
                }}
              >
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
          </div>
          <p className="t-xs text-[var(--faint)] mt-4">
            Your answers stay in this browser. Nothing is sent until you press a button.
          </p>
          <div className="ck-share mt-8">
            <p className="font-semibold">Know a founder who should take this?</p>
            <Share
              className="mt-3"
              url={`${SITE.url}/checkup`}
              title="The 2 minute app checkup"
              text="Ten plain questions that tell you if your app is one bad day away from a bad week. Took me 2 minutes, no signup."
            />
          </div>
        </div>
        </div>
      )}
    </div>
  );
}
