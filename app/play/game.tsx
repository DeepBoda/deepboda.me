"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CLUE_COST,
  LAYER_META,
  RANKS,
  ROUNDS,
  ROUND_COUNT,
  ROUND_SECONDS,
  type Layer,
  type Round,
} from "@/lib/oncall";
import { SITE } from "@/lib/content";
import Share from "../share";

type Dealt = Round & { order: number[] };
type Result = {
  id: string;
  layer: Layer;
  ok: boolean;
  timedOut: boolean;
  points: number;
  clue: boolean;
};

const BEST_KEY = "oncall-best";

function shuffle<T>(a: T[]) {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

function deal(): Dealt[] {
  return shuffle(ROUNDS)
    .slice(0, ROUND_COUNT)
    .map((r) => ({ ...r, order: shuffle(r.options.map((_, i) => i)) }));
}

function readBest() {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

function saveBest(n: number) {
  try {
    localStorage.setItem(BEST_KEY, String(n));
  } catch {}
}

function rankFor(score: number) {
  let r = RANKS[0];
  for (const x of RANKS) if (score >= x.min) r = x;
  return r;
}

/* counts up to the value instead of jumping */
function useCount(value: number) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const start = from.current;
    if (start === value) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      from.current = value;
      setShown(value);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / 600);
      const e = 1 - Math.pow(1 - p, 3);
      setShown(Math.round(start + (value - start) * e));
      if (p < 1) raf = requestAnimationFrame(step);
      else from.current = value;
    };
    raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      from.current = value;
    };
  }, [value]);
  return shown;
}

export default function Game() {
  const [stage, setStage] = useState<"intro" | "play" | "done">("intro");
  const [rounds, setRounds] = useState<Dealt[]>([]);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [clue, setClue] = useState(false);
  const [left, setLeft] = useState(ROUND_SECONDS);
  const [results, setResults] = useState<Result[]>([]);
  const [best, setBest] = useState(0);
  const [newBest, setNewBest] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const nextBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => setBest(readBest()), []);

  const round = rounds[idx];
  const answered = picked !== null || timedOut;
  const score = results.reduce((s, r) => s + r.points, 0);
  const streak = useMemo(() => {
    let n = 0;
    for (let i = results.length - 1; i >= 0 && results[i].ok; i--) n++;
    return n;
  }, [results]);
  const shownScore = useCount(score);

  const scrollToGame = () => {
    const el = top.current;
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY - 84;
    if (Math.abs(window.scrollY - y) > 40) window.scrollTo({ top: y });
  };

  const start = () => {
    setRounds(deal());
    setIdx(0);
    setResults([]);
    setPicked(null);
    setTimedOut(false);
    setClue(false);
    setLeft(ROUND_SECONDS);
    setNewBest(false);
    setStage("play");
    requestAnimationFrame(scrollToGame);
  };

  const settle = useCallback(
    (choice: number | null) => {
      if (!round || answered) return;
      const ok = choice === round.answer;
      let points = 0;
      if (ok) {
        const bonus = Math.round((left / ROUND_SECONDS) * 50);
        points = 100 + bonus + Math.min(streak, 5) * 10 - (clue ? CLUE_COST : 0);
      }
      if (choice === null) setTimedOut(true);
      else setPicked(choice);
      setResults((r) => [
        ...r,
        { id: round.id, layer: round.layer, ok, timedOut: choice === null, points: Math.max(0, points), clue },
      ]);
    },
    [round, answered, left, streak, clue]
  );

  /* the clock. it pauses while the tab is hidden, so switching away to
     google something is not a lost round. */
  useEffect(() => {
    if (stage !== "play" || answered) return;
    let last = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      const dt = (now - last) / 1000;
      last = now;
      if (document.hidden) return;
      setLeft((s) => Math.max(0, s - dt));
    }, 100);
    return () => window.clearInterval(id);
  }, [stage, answered, idx]);

  useEffect(() => {
    if (stage === "play" && !answered && left <= 0) settle(null);
  }, [left, stage, answered, settle]);

  /* on phones the explanation lands below the fold, so bring it up */
  const reveal = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!answered) return;
    nextBtn.current?.focus({ preventScroll: true });
    if (window.innerWidth >= 1024) return;
    const el = reveal.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.top > window.innerHeight * 0.7) {
      window.scrollTo({ top: window.scrollY + r.top - 140, behavior: "smooth" });
    }
  }, [answered]);

  const next = useCallback(() => {
    if (idx + 1 >= rounds.length) {
      const prev = readBest();
      if (score > prev) {
        saveBest(score);
        setBest(score);
        setNewBest(prev > 0);
      }
      setStage("done");
      requestAnimationFrame(scrollToGame);
      return;
    }
    setIdx((i) => i + 1);
    setPicked(null);
    setTimedOut(false);
    setClue(false);
    setLeft(ROUND_SECONDS);
    requestAnimationFrame(scrollToGame);
  }, [idx, rounds.length, score]);

  /* 1 to 4 answers, H digs deeper, Enter moves on */
  useEffect(() => {
    if (stage !== "play") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && /input|textarea/i.test(t.tagName)) return;
      if (!answered && round && /^[1-4]$/.test(e.key)) {
        const pos = Number(e.key) - 1;
        if (pos < round.order.length) settle(round.order[pos]);
      } else if (!answered && (e.key === "h" || e.key === "H")) {
        setClue(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [stage, answered, round, settle]);

  /* ---------------- intro ---------------- */
  if (stage === "intro") {
    return (
      <div ref={top} className="oc-shell oc-intro">
        <div className="oc-intro-grid">
          <div>
            <p className="mono text-[var(--faint)]">pager · 02:44</p>
            <h2 className="h3-lg mt-3 max-w-[22ch]">
              You are on call. {ROUND_COUNT} alerts are coming.
            </h2>
            <ul className="oc-rules mt-6">
              <li><span>01</span>Read the alert and the evidence.</li>
              <li><span>02</span>Pick what actually broke. {ROUND_SECONDS} seconds each.</li>
              <li><span>03</span>Stuck? Dig deeper for one more clue, it costs {CLUE_COST} points.</li>
              <li><span>04</span>Fast answers and streaks score more.</li>
            </ul>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button type="button" onClick={start} className="btn-primary">
                Take the pager
                <span aria-hidden="true">&rarr;</span>
              </button>
              {best > 0 && (
                <span className="chip">Your best: {best}</span>
              )}
            </div>
            <p className="mt-5 t-sm text-[var(--faint)] max-lg:hidden">
              Keys: 1 to 4 to answer, H to dig deeper, Enter for the next alert.
            </p>
          </div>
          <div className="oc-layers-intro" aria-hidden="true">
            {(Object.keys(LAYER_META) as Layer[]).map((k, i) => (
              <div
                key={k}
                className="oc-slab"
                style={{ ["--tint" as string]: LAYER_META[k].tint, ["--i" as string]: i }}
              >
                <span className="mono">{LAYER_META[k].n}</span>
                {LAYER_META[k].name}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  /* ---------------- results ---------------- */
  if (stage === "done") {
    const rank = rankFor(score);
    const right = results.filter((r) => r.ok).length;
    const byId = Object.fromEntries(ROUNDS.map((r) => [r.id, r]));
    const text = `I scored ${score} on Deep Boda's on-call game, ${right} of ${results.length} right. Rank: ${rank.title}. Think you can sleep through a Sunday?`;
    return (
      <div ref={top} className="oc-shell oc-done">
        <div className="oc-done-head">
          <div>
            <p className="eyebrow">Shift over</p>
            <p className="oc-rank mt-3">{rank.title}</p>
            <p className="lede mt-3 max-w-[46ch]">{rank.line}</p>
          </div>
          <dl className="oc-final">
            <div>
              <dt>Score</dt>
              <dd className="oc-final-n">{shownScore}</dd>
            </div>
            <div>
              <dt>Right</dt>
              <dd>{right}/{results.length}</dd>
            </div>
            <div>
              <dt>Best</dt>
              <dd>{best}{newBest && <span className="oc-new">new</span>}</dd>
            </div>
          </dl>
        </div>

        <ol className="oc-recap mt-8">
          {results.map((r, i) => {
            const q = byId[r.id];
            const m = LAYER_META[r.layer];
            return (
              <li key={r.id} style={{ ["--tint" as string]: m.tint }}>
                <span className={`oc-mark ${r.ok ? "is-ok" : "is-bad"}`} aria-label={r.ok ? "right" : "wrong"}>
                  {r.ok ? "✓" : "✕"}
                </span>
                <span className="min-w-0">
                  <span className="mono text-[var(--faint)]">
                    {String(i + 1).padStart(2, "0")} · {m.name}
                  </span>
                  <span className="block font-medium text-[var(--ink)] mt-0.5">{q.alert}</span>
                  <span className="block t-sm text-[var(--soft)] mt-1">{q.fix[0]}</span>
                </span>
                <span className="oc-recap-end">
                  <span className="mono">{r.timedOut ? "timeout" : `+${r.points}`}</span>
                  {q.read && (
                    <Link href={q.read.href} className="link-u t-sm hit">
                      Read
                    </Link>
                  )}
                </span>
              </li>
            );
          })}
        </ol>

        <div className="oc-done-foot mt-8">
          <div>
            <p className="font-semibold">Send it to someone who carries a pager</p>
            <Share className="mt-3" url={`${SITE.url}/play`} text={text} title="On call" />
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={start} className="btn">
              Another shift
            </button>
            <Link href="/hire" className="btn-primary">
              Hire me
            </Link>
          </div>
        </div>
      </div>
    );
  }

  /* ---------------- a round ---------------- */
  if (!round) return null;
  const m = LAYER_META[round.layer];
  const pct = left / ROUND_SECONDS;
  const urgent = !answered && left <= 7;
  const last = idx + 1 >= rounds.length;

  return (
    <div ref={top} className="oc-shell" style={{ ["--tint" as string]: m.tint }}>
      {/* HUD */}
      <div className="oc-hud">
        <div className="oc-pips" aria-label={`Alert ${idx + 1} of ${rounds.length}`}>
          {rounds.map((r, i) => {
            const res = results[i];
            const state = res ? (res.ok ? "ok" : "bad") : i === idx ? "now" : "";
            return <span key={r.id} className="oc-pip" data-state={state} />;
          })}
        </div>
        <div className="oc-hud-r">
          {streak >= 2 && (
            <span className="oc-streak" key={streak}>
              {streak} in a row
            </span>
          )}
          <span className="oc-score" aria-live="polite">
            <span className="mono text-[var(--faint)]">score</span> {shownScore}
          </span>
          <span
            className={`oc-clock ${urgent ? "is-urgent" : ""}`}
            style={{ ["--p" as string]: pct }}
            role="timer"
            aria-label={`${Math.ceil(left)} seconds left`}
          >
            <span>{Math.ceil(left)}</span>
          </span>
        </div>
      </div>

      <div className="oc-board" key={round.id}>
        {/* left: what you can see */}
        <div className="min-w-0">
          <div className="oc-pager">
            <span className="oc-pager-dot" aria-hidden="true" />
            <div className="min-w-0">
              <p className="mono text-[var(--faint)]">
                {round.time} · {round.source} · layer {m.n} {m.name}
              </p>
              <p className="oc-alert mt-1.5">{round.alert}</p>
            </div>
          </div>

          <div className="oc-term mt-4" role="group" aria-label="Evidence">
            <div className="oc-term-bar" aria-hidden="true">
              <i /><i /><i />
              <span className="mono">evidence</span>
            </div>
            <pre className="oc-term-body">
              {round.evidence.map((l, i) => (
                <span key={i} className={l.startsWith("$") ? "is-cmd" : ""} style={{ ["--i" as string]: i }}>
                  {l || " "}
                  {"\n"}
                </span>
              ))}
              {clue &&
                round.clue.map((l, i) => (
                  <span key={`c${i}`} className="is-clue" style={{ ["--i" as string]: i }}>
                    {l || " "}
                    {"\n"}
                  </span>
                ))}
            </pre>
          </div>

          {!answered && !clue && (
            <button type="button" className="oc-dig mt-3" onClick={() => setClue(true)}>
              Dig deeper <span className="mono">-{CLUE_COST}</span>
            </button>
          )}
        </div>

        {/* right: the call */}
        <div className="min-w-0">
          <p className="oc-q">{round.question}</p>
          <ol className="oc-options mt-4">
            {round.order.map((oi, pos) => {
              const isAnswer = oi === round.answer;
              const isPicked = oi === picked;
              const state = !answered ? "" : isAnswer ? "ok" : isPicked ? "bad" : "dim";
              return (
                <li key={oi}>
                  <button
                    type="button"
                    disabled={answered}
                    data-state={state}
                    onClick={() => settle(oi)}
                    className="oc-opt"
                  >
                    <span className="oc-key mono" aria-hidden="true">{pos + 1}</span>
                    <span>{round.options[oi]}</span>
                  </button>
                </li>
              );
            })}
          </ol>

          {answered && (
            <div ref={reveal} className="oc-reveal mt-5" aria-live="polite">
              <p className={`oc-verdict ${results[idx]?.ok ? "is-ok" : "is-bad"}`}>
                {timedOut
                  ? "Out of time. The pager kept buzzing."
                  : results[idx]?.ok
                    ? `Right. +${results[idx].points}`
                    : "Not this one."}
              </p>
              <p className="mt-3 text-[var(--mid)] leading-relaxed">{round.why}</p>
              <p className="eyebrow mt-5">The fix</p>
              <ul className="oc-fix mt-2">
                {round.fix.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
                <button ref={nextBtn} type="button" onClick={next} className="btn-primary">
                  {last ? "End the shift" : "Next alert"}
                  <span aria-hidden="true">&rarr;</span>
                </button>
                {round.read && (
                  <Link href={round.read.href} className="link-u t-sm">
                    Full story: {round.read.label}
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
