"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AREA_TINT, ERRORS, type ErrorArea } from "@/lib/errors";
import { SITE } from "@/lib/content";

const FIRST = 6;
const AREAS = Object.keys(AREA_TINT) as ErrorArea[];
const SKIP = new Set(["the", "and", "for", "that", "with", "from", "was", "not", "you", "error", "failed", "while"]);

const words = (s: string) =>
  s
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length > 1 && !SKIP.has(t) && !/^\d{5,}$/.test(t));

const INDEX = ERRORS.map((e) => ({ e, text: ` ${words(`${e.area} ${e.line} ${e.means} ${e.find ?? ""}`).join(" ")}` }));

/**
 * Paste the line, land on the answer. Every row is in the HTML before this
 * runs, so it also works as a plain list of links.
 */
export default function ErrorFinder() {
  const [q, setQ] = useState("");
  const [area, setArea] = useState<ErrorArea | null>(null);
  const [all, setAll] = useState(false);

  const hits = useMemo(() => {
    const ask = [...new Set(words(q))];
    const pool = INDEX.filter((r) => !area || r.e.area === area);
    if (!ask.length) return pool.map((r) => r.e);
    const scored = pool
      .map((r) => ({ e: r.e, n: ask.filter((t) => r.text.includes(` ${t}`)).length }))
      .filter((r) => r.n > 0)
      .sort((a, b) => b.n - a.n);
    const best = scored[0]?.n ?? 0;
    /* a pasted log line has plenty of words nobody indexed, so keep what is close to the best match */
    return scored.filter((r) => r.n >= Math.max(1, best * 0.6)).map((r) => r.e);
  }, [q, area]);

  const quiet = !q.trim() && !area;
  const shown = new Set(quiet && !all ? hits.slice(0, FIRST) : hits);
  const rows = q.trim() ? hits : ERRORS;

  return (
    <section id="errors" className="ef reveal" aria-labelledby="errors-h">
      <div className="ef-head">
        <h2 id="errors-h" className="h3">Something broken right now?</h2>
        <p className="mt-2 t-body text-[var(--mid)]">
          Paste the error, or type a few words of it. You land on the part that fixes it.
        </p>
        <label className="ef-box mt-5">
          <span className="ef-sign mono" aria-hidden="true">$</span>
          <span className="sr-only">Your error</span>
          <input
            type="search"
            value={q}
            onChange={(ev) => setQ(ev.target.value)}
            placeholder="502 connection refused"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            className="ef-input mono"
          />
        </label>
        <div className="ef-areas" role="group" aria-label="Only show">
          {AREAS.map((a) => (
            <button
              key={a}
              type="button"
              aria-pressed={area === a}
              onClick={() => setArea(area === a ? null : a)}
              className="ef-area"
              style={{ ["--tint" as string]: `var(${AREA_TINT[a]})` }}
            >
              {a}
            </button>
          ))}
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {q.trim() ? `${hits.length} ${hits.length === 1 ? "match" : "matches"}` : ""}
      </p>

      <ul className="ef-list">
        {rows.map((e) => (
          <li key={e.line} hidden={!shown.has(e)} style={{ ["--tint" as string]: `var(${AREA_TINT[e.area]})` }}>
            <Link href={e.to} className="ef-row" data-ev="error_finder" data-ev-line={e.line}>
              <span className="ef-dot" aria-hidden="true" />
              <span className="min-w-0">
                <span className="ef-line mono">{e.line}</span>
                <span className="ef-means">{e.means}</span>
              </span>
              <span className="ef-go" aria-hidden="true">&rarr;</span>
            </Link>
          </li>
        ))}
      </ul>

      {q.trim() && hits.length === 0 && (
        <p className="ef-none">
          I haven&rsquo;t broken that one yet.{" "}
          <a className="link-u text-[var(--ink)]" href={`mailto:${SITE.email}?subject=An error you don't have`}>
            Send me the line
          </a>{" "}
          and I&rsquo;ll try it in the lab.
        </p>
      )}
      {quiet && !all && (
        <button type="button" className="ef-more" onClick={() => setAll(true)}>
          Show all {ERRORS.length}
        </button>
      )}
    </section>
  );
}
