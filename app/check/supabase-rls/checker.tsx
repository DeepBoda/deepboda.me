"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { checkSql, countRows, keyKind, looksLikeSql, projectUrl, SAMPLES, type Finding, type Live, type Result, type Sev } from "@/lib/sbrls";
import { track } from "@/lib/track";

const LABEL: Record<Sev, string> = { crit: "OPEN", high: "RISK", warn: "CHECK", info: "NOTE" };

function head(r: Result) {
  const crit = r.findings.filter((f) => f.sev === "crit").length;
  const high = r.findings.filter((f) => f.sev === "high").length;
  if (crit) return crit === 1 ? "1 table or view is open to anyone" : `${crit} tables or views are open to anyone`;
  if (high) return high === 1 ? "1 rule lets the wrong people in" : `${high} rules let the wrong people in`;
  if (r.findings.some((f) => f.sev === "warn")) return "Nothing wide open. A few things to look at";
  if (!r.tables.length) return "No public tables found in this SQL";
  return "No open tables found";
}

function asText(r: Result, live: Live[]) {
  return [
    `Supabase RLS check: ${head(r)}`,
    ...r.findings.map((f) => `${LABEL[f.sev]}  line ${f.line}  ${f.title}`),
    ...(live.length ? ["", "Live row count with the publishable key:", ...live.map((l) => `${l.table}: ${l.status}${l.rows !== null ? ` (${l.rows} rows)` : ""}`)] : []),
    "",
    "Checked at deepboda.in/check/supabase-rls",
  ].join("\n");
}

function Item({ f }: { f: Finding }) {
  return (
    <li className={`fbr-item is-${f.sev}`}>
      <span className="fbr-sev">{LABEL[f.sev]}</span>
      <div className="min-w-0">
        <p className="font-semibold">{f.title}</p>
        <p className="fbr-code mono"><span className="text-[var(--faint)]">line {f.line}</span> {f.code}</p>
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

const LIVE_TEXT: Record<Live["status"], string> = {
  open: "anyone can read",
  empty: "readable, 0 rows visible",
  blocked: "blocked",
  missing: "not found",
  error: "no answer",
};

export default function Checker() {
  const [text, setText] = useState("");
  const [res, setRes] = useState<Result | null>(null);
  const [err, setErr] = useState("");
  const [copied, setCopied] = useState(false);
  const [url, setUrl] = useState("");
  const [key, setKey] = useState("");
  const [liveErr, setLiveErr] = useState("");
  const [live, setLive] = useState<Live[]>([]);
  const [busy, setBusy] = useState(false);
  const out = useRef<HTMLDivElement>(null);
  const file = useRef<HTMLInputElement>(null);

  function run(t: string, from: string) {
    setErr("");
    setRes(null);
    setLive([]);
    setCopied(false);
    if (!t.trim()) return;
    if (!looksLikeSql(t) && !/sb_secret_/.test(t)) {
      setErr("This does not look like Supabase SQL. Paste your migrations (supabase/migrations/*.sql) or the output of supabase db dump.");
      track("sbrls_error", { from });
      return;
    }
    const r = checkSql(t);
    setRes(r);
    track("sbrls_run", { worst: r.worst || "none", n: r.findings.length, tables: r.tables.length, from });
    requestAnimationFrame(() => out.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  async function runLive() {
    if (!res) return;
    setLiveErr("");
    setLive([]);
    const base = projectUrl(url);
    const kind = keyKind(key);
    if (!base) return setLiveErr("Use the project URL that ends in .supabase.co, like https://abcdefghijklmnopqrst.supabase.co.");
    if (kind === "secret") {
      setKey("");
      track("sbrls_live_secret");
      return setLiveErr("That is a secret key, and it skips every RLS policy, so it would prove nothing. It was not sent. If it is in your app or repo, rotate it in the Supabase dashboard.");
    }
    if (kind === "bad") return setLiveErr("Paste the publishable key (sb_publishable_...) or the legacy anon key from Project Settings, API keys.");
    const tables = res.tables.slice(0, 40).map((t) => t.name);
    if (!tables.length) return setLiveErr("The SQL above has no public tables to count.");
    setBusy(true);
    const got: Live[] = [];
    for (const t of tables) {
      got.push(await countRows(base, key, t));
      setLive([...got]);
    }
    setBusy(false);
    track("sbrls_live", { tables: got.length, open: got.filter((l) => l.status === "open").length, key: kind });
  }

  const openLive = live.filter((l) => l.status === "open");

  return (
    <div>
      <div className="fbr-box">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label htmlFor="sb-text" className="h3">1. Paste your SQL</label>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Sample SQL">
            {Object.keys(SAMPLES).map((k) => (
              <button key={k} type="button" className="fbr-chip" onClick={() => { setText(SAMPLES[k]); run(SAMPLES[k], "sample"); track("sbrls_sample", { name: k }); }}>
                {k}
              </button>
            ))}
          </div>
        </div>
        <textarea
          id="sb-text"
          className="fbr-text mono"
          spellCheck={false}
          wrap="off"
          autoComplete="off"
          placeholder={"create table public.orders (...);\nalter table public.orders enable row level security;\ncreate policy ... on public.orders ...;"}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onPaste={(e) => { const t = e.clipboardData.getData("text"); if (t && !text.trim()) setTimeout(() => run(t, "paste"), 0); }}
        />
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button type="button" className="btn-primary" onClick={() => run(text, "button")}>Check the SQL</button>
          <button type="button" className="btn" onClick={() => file.current?.click()}>Open a .sql file</button>
          <span className="t-sm text-[var(--faint)]">Migrations or <code className="mono">supabase db dump</code>. Read in this tab, never sent.</span>
          <input
            ref={file}
            type="file"
            accept=".sql,text/plain"
            className="sr-only"
            aria-label="Open a .sql file"
            onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; const t = await f.text(); setText(t); run(t, "file"); }}
          />
        </div>
      </div>

      <div ref={out} aria-live="polite" className="scroll-mt-28">
        {err && <p className="k16-err mt-5">{err}</p>}
        {res && (
          <div className="mt-6">
            <div className={`k16-verdict is-${res.worst === "crit" || res.worst === "high" ? "fail" : res.worst === "warn" || !res.tables.length ? "nolibs" : "pass"}`}>
              <p className="mono text-[var(--faint)]">
                {res.tables.length} public {res.tables.length === 1 ? "table" : "tables"} · {res.tables.filter((t) => t.rls).length} with RLS on
              </p>
              <p className="h3 mt-2">{head(res)}</p>
              {!res.findings.length && res.tables.length > 0 && (
                <p className="t-sm mt-2 text-[var(--soft)] max-w-[60ch]">
                  None of the patterns Supabase&apos;s linter calls unsafe. A policy can still allow more than you meant, so run the count below, or open Security Advisor in your Supabase dashboard.
                </p>
              )}
              <div className="mt-4">
                <button type="button" className="btn" onClick={() => { navigator.clipboard?.writeText(asText(res, live)).then(() => setCopied(true), () => {}); track("sbrls_copy"); }}>
                  {copied ? "Copied" : "Copy the result"}
                </button>
              </div>
            </div>

            {res.findings.length > 0 && <ul className="mt-4 grid gap-3">{res.findings.map((f) => <Item key={f.id + f.line + f.table} f={f} />)}</ul>}

            {res.tables.length > 0 && (
              <div className="fbr-box mt-6">
                <p className="h3">2. Optional: count what a visitor can see</p>
                <p className="mt-2 t-sm text-[var(--soft)] max-w-[64ch] leading-relaxed">
                  For each table above, your browser asks your project how many rows the public key can read. It sends
                  a HEAD request with <code className="mono">count=exact</code>: Postgres counts, no row comes back,
                  nothing is written, and none of it touches my server. Only check projects you own.
                </p>
                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  <label className="grid gap-1 t-sm">
                    <span className="font-semibold">Project URL</span>
                    <input className="sb-in mono" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://abcdefghijklmnopqrst.supabase.co" autoComplete="off" spellCheck={false} />
                  </label>
                  <label className="grid gap-1 t-sm">
                    <span className="font-semibold">Publishable or anon key</span>
                    <input className="sb-in mono" value={key} onChange={(e) => setKey(e.target.value)} placeholder="sb_publishable_..." autoComplete="off" spellCheck={false} />
                  </label>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <button type="button" className="btn-primary" disabled={busy} onClick={runLive}>
                    {busy ? `Counting ${live.length} of ${Math.min(res.tables.length, 40)}` : "Count rows"}
                  </button>
                  <span className="t-sm text-[var(--faint)]">Never paste a secret key here. The page refuses it.</span>
                </div>
                {liveErr && <p className="k16-err mt-4">{liveErr}</p>}
                {live.length > 0 && (
                  <>
                    <p className="mt-5 font-semibold">
                      {openLive.length
                        ? `${openLive.length} ${openLive.length === 1 ? "table gives" : "tables give"} rows to anyone with your public key`
                        : busy ? "Counting" : "No table gave rows to the public key"}
                    </p>
                    <ul className="k16-list mt-3">
                      {live.map((l) => (
                        <li key={l.table} className={`k16-row ${l.status === "open" ? "is-bad" : "is-ok"}`}>
                          <span className="k16-mark">{l.status === "open" ? "OPEN" : l.status === "blocked" || l.status === "empty" ? "ok" : "?"}</span>
                          <span className="min-w-0">
                            <span className="k16-name">{l.table}</span>
                            <span className="k16-meta">
                              {LIVE_TEXT[l.status]}{l.rows !== null && l.status === "open" ? `: ${l.rows.toLocaleString("en-IN")} rows` : ""}{l.code ? ` · HTTP ${l.code}` : ""}
                            </span>
                          </span>
                        </li>
                      ))}
                    </ul>
                    {!busy && (
                      <p className="mt-3 t-sm text-[var(--soft)] max-w-[64ch]">
                        &quot;0 rows visible&quot; can mean RLS filtered everything or the table is empty. &quot;Not found&quot; usually means the table is not
                        in the API or the name differs. Writes are never tested.
                      </p>
                    )}
                  </>
                )}
              </div>
            )}

            <div className="k16-next mt-6">
              <p className="h3">The database is one part. Keys and payments are the others.</p>
              <p className="mt-2 t-body text-[var(--soft)] max-w-[60ch]">
                Secret keys in the frontend, webhooks anyone can fake, admin routes with no login. Premortem reads your whole
                project for about 50 of them, in the browser like this page.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <a href="/premortem/" className="btn-primary" onClick={() => track("sbrls_next", { to: "premortem" })}>Scan the whole app</a>
                <Link href="/services?for=business#brief" className="btn" onClick={() => track("sbrls_next", { to: "brief" })}>Ask me to fix the policies</Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
