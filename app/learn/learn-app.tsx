"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ALL_LESSONS, TRACKS, XP, levelFor, type Lesson, type Track } from "@/lib/learn";
import { postBySlug } from "@/lib/posts";
import { SITE } from "@/lib/content";
import Share from "../share";
import { TrackArt } from "../scene-art";
import { track as trackEvent } from "@/lib/track";

type Saved = { read: string[]; correct: string[]; days: string[] };
const KEY = "learn-v1";
const EMPTY: Saved = { read: [], correct: [], days: [] };

function load(): Saved {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || "null");
    if (s && Array.isArray(s.read) && Array.isArray(s.correct) && Array.isArray(s.days)) return s;
  } catch {}
  return EMPTY;
}

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function streakOf(days: string[]) {
  const set = new Set(days);
  const d = new Date();
  const key = (x: Date) =>
    `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
  if (!set.has(key(d))) d.setDate(d.getDate() - 1); // a streak survives until the day is over
  let n = 0;
  while (set.has(key(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

const lessonPerfect = (l: Lesson, correct: Set<string>) => l.questions.every((q) => correct.has(q.id));
const lessonDone = (l: Lesson, s: { read: Set<string>; correct: Set<string> }) =>
  s.read.has(l.slug) && lessonPerfect(l, s.correct);

export default function LearnApp() {
  const [saved, setSaved] = useState<Saved>(EMPTY);
  const [ready, setReady] = useState(false);
  const [openTrack, setOpenTrack] = useState<string | null>(null);
  const [openLesson, setOpenLesson] = useState<string | null>(null);
  const [extra, setExtra] = useState({ oncall: false, lab: false });
  const [toast, setToast] = useState("");
  const toastT = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setSaved(load());
    let oncall = false;
    let lab = false;
    try {
      oncall = Number(localStorage.getItem("oncall-best")) > 0;
      lab = Object.keys(JSON.parse(localStorage.getItem("opslab-best") || "{}")).length > 0;
    } catch {}
    setExtra({ oncall, lab });
    setReady(true);

    const openFromHash = () => {
      const slug = decodeURIComponent(window.location.hash.slice(1));
      const hit = ALL_LESSONS.find((l) => l.slug === slug);
      const track = TRACKS.find((t) => t.id === slug);
      if (hit) {
        setOpenTrack(hit.track);
        setOpenLesson(hit.slug);
        setTimeout(
          () => document.getElementById(`lesson-${hit.slug}`)?.scrollIntoView({ block: "center" }),
          60,
        );
      } else if (track) {
        setOpenTrack(track.id);
      }
    };
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => window.removeEventListener("hashchange", openFromHash);
  }, []);

  const update = useCallback((fn: (s: Saved) => Saved, gained: number) => {
    setSaved((prev) => {
      const next = fn(prev);
      const t = today();
      const withDay = next.days.includes(t) ? next : { ...next, days: [...next.days, t].slice(-60) };
      try {
        localStorage.setItem(KEY, JSON.stringify(withDay));
      } catch {}
      return withDay;
    });
    if (gained > 0) {
      trackEvent("learn_xp", { xp: gained });
      setToast(`+${gained} XP`);
      if (toastT.current) clearTimeout(toastT.current);
      toastT.current = setTimeout(() => setToast(""), 1600);
    }
  }, []);

  const sets = useMemo(
    () => ({ read: new Set(saved.read), correct: new Set(saved.correct) }),
    [saved],
  );

  const xp = useMemo(() => {
    let n = saved.read.length * XP.read + saved.correct.length * XP.correct;
    ALL_LESSONS.forEach((l) => {
      if (lessonPerfect(l, sets.correct)) n += XP.perfect;
    });
    return n;
  }, [saved, sets]);

  const level = levelFor(xp);
  const streak = streakOf(saved.days);
  const doneCount = ALL_LESSONS.filter((l) => lessonDone(l, sets)).length;

  const badges = [
    ...TRACKS.map((t) => ({
      id: t.id,
      name: t.tag,
      note: "Every lesson read, every answer right",
      tint: t.tint,
      got: t.lessons.every((l) => lessonDone(l, sets)),
    })),
    { id: "first", name: "First answer", note: "One question right", tint: "--l6", got: saved.correct.length > 0 },
    { id: "streak", name: "Three days", note: "Learned three days in a row", tint: "--l1", got: streak >= 3 },
    { id: "oncall", name: "Took a shift", note: "Played the On call game", tint: "--l4", got: extra.oncall },
    { id: "lab", name: "Broke the lab", note: "Finished a Break it, fix it scenario", tint: "--l2", got: extra.lab },
  ];
  const badgeCount = badges.filter((b) => b.got).length;

  const span = level.next ? level.next - level.min : 1;
  const pct = level.next ? Math.min(100, ((xp - level.min) / span) * 100) : 100;

  const reset = () => {
    if (!window.confirm("Clear all your progress on this device?")) return;
    try {
      localStorage.removeItem(KEY);
    } catch {}
    setSaved(EMPTY);
  };

  const segs = 12;
  const lit = Math.round((pct / 100) * segs);
  const current = TRACKS.find((t) => !t.lessons.every((l) => lessonDone(l, sets)))?.id ?? null;

  return (
    <div className="lr">
      {/* ---------- player card ---------- */}
      <section className="lr-player" aria-label="Your progress">
        <div className="lr-emblem" aria-hidden="true">
          <svg viewBox="0 0 80 88">
            <path d="M40 3 L75 16 V44 C75 66 60 80 40 85 C20 80 5 66 5 44 V16 Z" className="lr-emblem-o" />
            <path d="M40 11 L67 21 V44 C67 61 56 72 40 77 C24 72 13 61 13 44 V21 Z" className="lr-emblem-i" />
          </svg>
          <span className="lr-emblem-n">{level.index + 1}</span>
        </div>
        <div className="lr-player-main">
          <p className="mono t-xs lr-player-k">Player · level {level.index + 1}</p>
          <p className="lr-level">{level.name}</p>
          <div
            className="lr-segs mt-3"
            role="progressbar"
            aria-label="XP towards the next level"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(pct)}
          >
            {Array.from({ length: segs }, (_, k) => (
              <i key={k} data-on={ready && k < lit ? "1" : "0"} />
            ))}
          </div>
          <p className="mono t-xs lr-player-sub mt-2">
            {level.next ? `${xp} XP · ${level.next - xp} more for ${level.nextName}` : `${xp} XP · top level, nothing left to prove`}
          </p>
        </div>
        <dl className="lr-stats">
          {[
            ["XP", String(xp), "M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z"],
            ["Streak", `${streak}d`, "M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-6 1-9z"],
            ["Lessons", `${doneCount}/${ALL_LESSONS.length}`, "M4 5h7v14H4zM13 5h7v14h-7z"],
            ["Badges", `${badgeCount}/${badges.length}`, "M12 3l7 4v6c0 4-3 7-7 8-4-1-7-4-7-8V7z"],
          ].map(([k, v, d]) => (
            <div key={k} className="lr-stat">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>
              <dt className="mono t-xs">{k}</dt>
              <dd className="lr-stat-v">{ready ? v : "·"}</dd>
            </div>
          ))}
        </dl>
        <p className="lr-toast mono" aria-live="polite">
          {toast}
        </p>
      </section>

      {/* ---------- quest map ---------- */}
      <h2 className="sr-only">The five courses</h2>
      <ol className="qm mt-12">
        {TRACKS.map((t, i) => (
          <World
            key={t.id}
            n={i + 1}
            last={i === TRACKS.length - 1}
            side={i % 2 ? "right" : "left"}
            here={ready && current === t.id}
            track={t}
            open={openTrack === t.id}
            onToggle={() => setOpenTrack((o) => (o === t.id ? null : t.id))}
            openLesson={openLesson}
            setOpenLesson={setOpenLesson}
            sets={sets}
            update={update}
          />
        ))}
      </ol>

      {/* ---------- trophy shelf ---------- */}
      <section className="lr-shelf-wrap mt-16" aria-labelledby="badges-h">
        <div className="flex items-baseline justify-between gap-4 flex-wrap">
          <h2 id="badges-h" className="h3">Trophy shelf</h2>
          <p className="mono t-xs text-[var(--soft)]">{ready ? badgeCount : 0} of {badges.length} earned</p>
        </div>
        <ul className="lr-shelf mt-8">
          {badges.map((b) => {
            const got = ready && b.got;
            return (
              <li key={b.id} className="lr-trophy" data-got={got ? "1" : "0"} style={{ ["--tint" as string]: `var(${b.tint})` }}>
                <span className="lr-medal" aria-hidden="true">
                  <svg viewBox="0 0 64 70">
                    <polygon points="32,3 60,18 60,50 32,66 4,50 4,18" className="lr-medal-o" />
                    <polygon points="32,11 53,22 53,46 32,58 11,46 11,22" className="lr-medal-i" />
                    {got ? (
                      <path d="M21 34l8 8 14-16" className="lr-medal-mark" />
                    ) : (
                      <path d="M25 32v-4a7 7 0 0 1 14 0v4M23 32h18v12H23z" className="lr-medal-lock" />
                    )}
                  </svg>
                </span>
                <span className="lr-trophy-name">{b.name}</span>
                <span className="lr-trophy-note">{b.note}</span>
                <span className="sr-only">{got ? "Earned" : "Locked"}</span>
              </li>
            );
          })}
        </ul>
      </section>

      <div className="lr-foot mt-10">
        {ready && xp > 0 ? (
          <Share
            url={`${SITE.url}/learn`}
            title="Free DevOps courses, broken on purpose"
            text={`I reached ${level.name} (${xp} XP) on the free DevOps break-fix courses.`}
          />
        ) : (
          <span />
        )}
        <p className="t-xs text-[var(--faint)]">
          Progress stays in this browser. No account, nothing sent anywhere.{" "}
          {ready && (saved.read.length > 0 || saved.correct.length > 0) && (
            <button type="button" className="link-u" onClick={reset}>
              Reset
            </button>
          )}
        </p>
      </div>
    </div>
  );
}

function World({
  n,
  last,
  side,
  here,
  track,
  open,
  onToggle,
  openLesson,
  setOpenLesson,
  sets,
  update,
}: {
  n: number;
  last: boolean;
  side: "left" | "right";
  here: boolean;
  track: Track;
  open: boolean;
  onToggle: () => void;
  openLesson: string | null;
  setOpenLesson: (s: string | null) => void;
  sets: { read: Set<string>; correct: Set<string> };
  update: (fn: (s: Saved) => Saved, gained: number) => void;
}) {
  const done = track.lessons.filter((l) => lessonDone(l, sets)).length;
  const total = track.lessons.length;
  const complete = done === total;
  const qs = track.lessons.reduce((k, l) => k + l.questions.length, 0);
  const mins = track.lessons.reduce((k, l) => k + (parseInt(postBySlug(l.slug)?.read ?? "0", 10) || 0), 0);
  const started = track.lessons.some((l) => sets.read.has(l.slug) || l.questions.some((q) => sets.correct.has(q.id)));
  const label = complete ? "Replay" : started ? "Continue" : "Enter";
  const r = 47;
  const c = 2 * Math.PI * r;

  return (
    <li
      id={track.id}
      className="qm-world"
      data-side={side}
      data-open={open ? "1" : "0"}
      data-done={complete ? "1" : "0"}
      style={{ ["--tint" as string]: `var(${track.tint})` }}
    >
      <div className="qm-row">
        <button type="button" className="qm-node" onClick={onToggle} aria-expanded={open} aria-label={`${String(n).padStart(2, "0")}${here ? " You are here" : ""}, ${open ? "close" : label.toLowerCase()} this world: ${track.title}`}>
          <svg viewBox="0 0 100 100" className="qm-ring" aria-hidden="true">
            <circle cx="50" cy="50" r={r} className="qm-ring-bg" />
            <circle
              cx="50" cy="50" r={r}
              className="qm-ring-fg"
              strokeDasharray={c}
              strokeDashoffset={c * (1 - done / total)}
              transform="rotate(-90 50 50)"
            />
          </svg>
          <span className="qm-island"><TrackArt id={track.id} /></span>
          <span className="qm-num mono" aria-hidden="true">{String(n).padStart(2, "0")}</span>
          {here && <span className="qm-pin mono" aria-hidden="true">you are here</span>}
          {complete && (
            <span className="qm-flag" aria-hidden="true">
              <svg viewBox="0 0 24 24"><path d="M6 21V4M6 4h11l-2 4 2 4H6" /></svg>
            </span>
          )}
        </button>

        <div className="qm-info">
          <p className="mono t-xs qm-k">World {String(n).padStart(2, "0")} · {track.tag}</p>
          <h3 className="qm-title">{track.title}</h3>
          <p className="qm-blurb">{track.blurb}</p>
          <div className="qm-meta">
            <span className="qm-pips" role="img" aria-label={`${done} of ${total} lessons done`}>
              {track.lessons.map((l) => (
                <i key={l.slug} data-on={lessonDone(l, sets) ? "1" : "0"} />
              ))}
            </span>
            <span className="mono t-xs text-[var(--soft)]">
              {total} stages · {qs} questions · {mins} min
            </span>
          </div>
          <button type="button" className="qm-go" aria-expanded={open} onClick={onToggle} data-ev={open ? undefined : "learn_world_open"} data-ev-world={track.id}>
            {open ? "Close world" : label}
            <span aria-hidden="true">{open ? "↑" : "→"}</span>
          </button>
        </div>
      </div>

      {open && (
        <div className="qm-panel">
          <p className="t-sm">
            <span className="eyebrow mr-2">Clear it and you can</span>
            {track.outcome}
          </p>
          <ol className="lr-lessons mt-5">
            {track.lessons.map((l, i) => (
              <LessonRow
                key={l.slug}
                i={i}
                world={n}
                lesson={l}
                open={openLesson === l.slug}
                onToggle={() => setOpenLesson(openLesson === l.slug ? null : l.slug)}
                sets={sets}
                update={update}
              />
            ))}
          </ol>
          <div className="lr-practice mt-6">
            <span className="eyebrow">Boss fights</span>
            {track.practice.map((p) =>
              p.href.startsWith("http") ? (
                <a key={p.href} href={p.href} className="link-u" target="_blank" rel="noopener">
                  {p.label} ↗
                </a>
              ) : (
                <Link key={p.href} href={p.href} className="link-u">
                  {p.label}
                </Link>
              ),
            )}
          </div>
        </div>
      )}

      {!last && (
        <div className="qm-road" aria-hidden="true">
          <svg viewBox="0 0 1000 120" preserveAspectRatio="none">
            <path
              d={side === "left" ? "M120 0 C120 70, 880 50, 880 120" : "M880 0 C880 70, 120 50, 120 120"}
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </div>
      )}
    </li>
  );
}

function LessonRow({
  i,
  world,
  lesson,
  open,
  onToggle,
  sets,
  update,
}: {
  i: number;
  world: number;
  lesson: Lesson;
  open: boolean;
  onToggle: () => void;
  sets: { read: Set<string>; correct: Set<string> };
  update: (fn: (s: Saved) => Saved, gained: number) => void;
}) {
  const post = postBySlug(lesson.slug);
  const read = sets.read.has(lesson.slug);
  const right = lesson.questions.filter((q) => sets.correct.has(q.id)).length;
  const done = read && right === lesson.questions.length;

  const markRead = () => {
    if (read) return;
    update((s) => ({ ...s, read: [...s.read, lesson.slug] }), XP.read);
  };

  return (
    <li id={`lesson-${lesson.slug}`} className="lr-lesson" data-done={done ? "1" : "0"}>
      <button type="button" className="lr-lesson-row" aria-expanded={open} onClick={onToggle}>
        <span className="lr-check" aria-hidden="true">
          {done ? "✓" : `${world}-${i + 1}`}
        </span>
        <span className="lr-lesson-t">{lesson.short}</span>
        <span className="mono t-xs text-[var(--faint)] lr-lesson-meta">
          {post?.read} · {right}/{lesson.questions.length}
        </span>
      </button>

      {open && (
        <div className="lr-lesson-body">
          {post && <p className="text-[var(--mid)] leading-relaxed max-w-[62ch]">{post.summary}</p>}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Link href={`/writing/${lesson.slug}`} className="btn">
              Read the lesson
            </Link>
            <button type="button" className="btn" onClick={markRead} disabled={read} aria-pressed={read}>
              {read ? "Read ✓" : `I read it · +${XP.read} XP`}
            </button>
          </div>
          <Quiz lesson={lesson} sets={sets} update={update} />
        </div>
      )}
    </li>
  );
}

function Quiz({
  lesson,
  sets,
  update,
}: {
  lesson: Lesson;
  sets: { read: Set<string>; correct: Set<string> };
  update: (fn: (s: Saved) => Saved, gained: number) => void;
}) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);
  const [round, setRound] = useState<boolean[]>([]);
  const q = lesson.questions[i];

  const pick = (k: number) => {
    if (picked !== null) return;
    setPicked(k);
    const ok = k === q.answer;
    setRound((r) => [...r, ok]);
    if (ok && !sets.correct.has(q.id)) {
      const willBePerfect = lesson.questions.every((x) => x.id === q.id || sets.correct.has(x.id));
      update(
        (s) => ({ ...s, correct: [...s.correct, q.id] }),
        XP.correct + (willBePerfect ? XP.perfect : 0),
      );
    }
  };

  const next = () => {
    if (i + 1 < lesson.questions.length) {
      setI(i + 1);
      setPicked(null);
    } else {
      setFinished(true);
    }
  };

  const again = () => {
    setI(0);
    setPicked(null);
    setFinished(false);
    setRound([]);
  };

  if (finished) {
    const ok = round.filter(Boolean).length;
    return (
      <div className="lr-quiz mt-6" aria-live="polite">
        <p className="eyebrow">Checkpoint</p>
        <p className="h4 mt-2">
          {ok} of {lesson.questions.length} right
        </p>
        <p className="mt-2 text-[var(--mid)]">
          {ok === lesson.questions.length
            ? "Clean run. The next lesson is open whenever you are."
            : "Read the post again for the ones you missed, then retry. XP counts the first time you get each one right."}
        </p>
        <button type="button" className="btn mt-4" onClick={again}>
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="lr-quiz mt-6">
      <div className="flex items-center justify-between gap-3">
        <p className="eyebrow">Checkpoint</p>
        <p className="mono t-xs text-[var(--faint)]">
          {i + 1} / {lesson.questions.length}
        </p>
      </div>
      <p className="lr-q mt-3">{q.q}</p>
      <ul className="lr-opts mt-4">
        {q.options.map((o, k) => {
          const state =
            picked === null ? "" : k === q.answer ? "right" : k === picked ? "wrong" : "dim";
          return (
            <li key={o}>
              <button
                type="button"
                className="lr-opt"
                data-state={state}
                disabled={picked !== null}
                onClick={() => pick(k)}
              >
                <span className="mono lr-opt-k">{String.fromCharCode(65 + k)}</span>
                <span>{o}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {picked !== null && (
        <div className="lr-why mt-4" aria-live="polite">
          <p className="font-semibold">{picked === q.answer ? "Right." : "Not this one."}</p>
          <p className="mt-1.5 text-[var(--mid)] leading-relaxed">{q.why}</p>
          <button type="button" className="btn-primary mt-4" onClick={next}>
            {i + 1 < lesson.questions.length ? "Next question" : "Finish"}
          </button>
        </div>
      )}
    </div>
  );
}

