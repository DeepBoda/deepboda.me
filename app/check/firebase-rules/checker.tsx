"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { checkRules, SAMPLES, type Finding, type Result, type Sev } from "@/lib/fbrules";
import { track } from "@/lib/track";

const LABEL: Record<Sev, string> = { crit: "OPEN", high: "RISK", warn: "CHECK", info: "NOTE" };
const KIND = { firestore: "Cloud Firestore rules", storage: "Cloud Storage rules", rtdb: "Realtime Database rules" };

function head(r: Result) {
  const crit = r.findings.filter((f) => f.sev === "crit").length;
  const high = r.findings.filter((f) => f.sev === "high").length;
  if (r.expires && r.expires.days < 0) return "Your test mode rules have expired";
  if (crit) return crit === 1 ? "1 door is open to anyone" : `${crit} doors are open to anyone`;
  if (high) return high === 1 ? "1 rule lets the wrong people in" : `${high} rules let the wrong people in`;
  if (r.findings.some((f) => f.sev === "warn")) return "Nothing wide open. A few things to look at";
  return "No open doors found";
}

function asText(r: Result) {
  return [
    `${KIND[r.kind]}: ${head(r)}`,
    ...r.findings.map((f) => `${LABEL[f.sev]}  line ${f.line}  ${f.title}`),
    "",
    "Checked at deepboda.in/check/firebase-rules",
  ].join("\n");
}

function Item({ f }: { f: Finding }) {
  return (
    <li className={`fbr-item is-${f.sev}`}>
      <span className="fbr-sev">{LABEL[f.sev]}</span>
      <div className="min-w-0">
        <p className="font-semibold">{f.title}</p>
        <p className="fbr-code mono">
          <span className="text-[var(--faint)]">line {f.line}</span> {f.code}
        </p>
        <p className="mt-2 t-sm text-[var(--soft)] leading-relaxed">{f.why}</p>
        {f.fix && (
          <details className="mt-2">
            <summary className="cursor-pointer t-sm font-semibold">Safer version</summary>
            <pre className="fbr-fix mono">{f.fix}</pre>
          </details>
        )}
      </div>
    </li>
  );
}

export default function Checker() {
  const [text, setText] = useState("");
  const [res, setRes] = useState<Result | null>(null);
  const [err, setErr] = useState("");
  const [copied, setCopied] = useState(false);
  const out = useRef<HTMLDivElement>(null);
  const file = useRef<HTMLInputElement>(null);

  function run(t: string, from: string) {
    setErr("");
    setRes(null);
    setCopied(false);
    if (!t.trim()) return;
    try {
      const r = checkRules(t);
      setRes(r);
      track("fbrules_run", { kind: r.kind, worst: r.worst || "none", n: r.findings.length, from });
      requestAnimationFrame(() => out.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not read those rules.");
      track("fbrules_error", { from });
    }
  }

  return (
    <div>
      <div className="fbr-box">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label htmlFor="fbr-text" className="h3">Paste your rules</label>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Sample rules">
            {Object.keys(SAMPLES).map((k) => (
              <button
                key={k}
                type="button"
                className="fbr-chip"
                onClick={() => { setText(SAMPLES[k]); run(SAMPLES[k], "sample"); track("fbrules_sample", { name: k }); }}
              >
                {k}
              </button>
            ))}
          </div>
        </div>
        <textarea
          id="fbr-text"
          className="fbr-text mono"
          spellCheck={false}
          wrap="off"
          autoComplete="off"
          placeholder={"rules_version = '2';\nservice cloud.firestore {\n  match /databases/{database}/documents {\n    ...\n  }\n}"}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onPaste={(e) => { const t = e.clipboardData.getData("text"); if (t && !text.trim()) setTimeout(() => run(t, "paste"), 0); }}
        />
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button type="button" className="btn-primary" onClick={() => run(text, "button")}>Check the rules</button>
          <button type="button" className="btn" onClick={() => file.current?.click()}>Open a rules file</button>
          <span className="t-sm text-[var(--faint)]">firestore.rules, storage.rules or database.rules.json. Read in this tab, never sent.</span>
          <input
            ref={file}
            type="file"
            accept=".rules,.json,text/plain,application/json"
            className="sr-only"
            aria-label="Open a rules file"
            onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; const t = await f.text(); setText(t); run(t, "file"); }}
          />
        </div>
      </div>

      <div ref={out} aria-live="polite" className="scroll-mt-28">
        {err && <p className="k16-err mt-5">{err}</p>}
        {res && (
          <div className="mt-6">
            <div className={`k16-verdict is-${res.worst === "crit" || res.worst === "high" ? "fail" : res.worst === "warn" ? "nolibs" : "pass"}`}>
              <p className="mono text-[var(--faint)]">{KIND[res.kind]} · {res.rules} {res.rules === 1 ? "rule" : "rules"} read</p>
              <p className="h3 mt-2">{head(res)}</p>
              {res.expires && (
                <p className="t-body mt-2">
                  {res.expires.days < 0
                    ? `Test mode ended ${-res.expires.days} days ago. Every read and write from your app is refused until the rules change.`
                    : `Test mode ends in ${res.expires.days} ${res.expires.days === 1 ? "day" : "days"}. Until then anyone can get in. On that day your app stops working.`}
                </p>
              )}
              {!res.findings.length && (
                <p className="t-sm mt-2 text-[var(--soft)] max-w-[60ch]">
                  None of the patterns Firebase calls insecure. That is not the same as proof: a rule can still allow more than you meant. Test a signed out read in the Firebase console&apos;s Rules Playground.
                </p>
              )}
              <div className="mt-4">
                <button
                  type="button"
                  className="btn"
                  onClick={() => { navigator.clipboard?.writeText(asText(res)).then(() => setCopied(true), () => {}); track("fbrules_copy"); }}
                >
                  {copied ? "Copied" : "Copy the result"}
                </button>
              </div>
            </div>

            {res.findings.length > 0 && (
              <ul className="mt-4 grid gap-3">
                {res.findings.map((f) => <Item key={f.id + f.line + f.title} f={f} />)}
              </ul>
            )}

            <div className="k16-next mt-6">
              <p className="h3">Rules are one file. Your app has hundreds.</p>
              <p className="mt-2 t-body text-[var(--soft)] max-w-[60ch]">
                Keys left in the code, payments anyone can fake, admin pages with no login. Premortem reads your whole
                project for about 50 of them, in the browser like this page.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <a href="/premortem/" className="btn-primary" onClick={() => track("fbrules_next", { to: "premortem" })}>Scan the whole app</a>
                <Link href="/services?for=business#brief" className="btn" onClick={() => track("fbrules_next", { to: "brief" })}>Ask me to fix the rules</Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
