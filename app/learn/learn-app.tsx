"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ALL_LESSONS, TRACKS, XP, levelFor, type Lesson, type Track } from "@/lib/learn";
import { postBySlug } from "@/lib/posts";
import { SITE } from "@/lib/content";
import Share from "../share";
import { TrackArt } from "../scene-art";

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

  return (
    <div className="lr">
      {/* ---------- HUD ---------- */}
      <section className="oc-shell lr-hud" style={{ ["--tint" as string]: "var(--l3)" }} aria-label="Your progress">
        <div className="lr-hud-main">
          <p className="eyebrow">Your level</p>
          <p className="lr-level mt-2">
            <span className="mono lr-level-n">L{level.index + 1}</span> {level.name}
          </p>
          <div
            className="lr-bar mt-4"
            role="progressbar"
            aria-label="XP towards the next level"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(pct)}
          >
            <span style={{ width: `${pct}%` }} />
          </div>
          <p className="mono t-xs text-[var(--soft)] mt-2">
            {level.next
              ? `${xp} XP · ${level.next - xp} to ${level.nextName}`
              : `${xp} XP · top level`}
          </p>
        </div>
        <dl className="lr-stats">
          {[
            ["XP", String(xp)],
            ["Streak", `${streak} ${streak === 1 ? "day" : "days"}`],
            ["Lessons", `${doneCount}/${ALL_LESSONS.length}`],
            ["Badges", `${badgeCount}/${badges.length}`],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="eyebrow">{k}</dt>
              <dd className="lr-stat-v">{ready ? v : "·"}</dd>
            </div>
          ))}
        </dl>
        <p className="lr-toast mono" aria-live="polite">
          {toast}
        </p>
      </section>

      {/* ---------- tracks ---------- */}
      <ol className="lr-tracks mt-8">
        {TRACKS.map((t, i) => (
          <TrackCard
            key={t.id}
            n={i + 1}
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

      {/* ---------- badges ---------- */}
      <section className="mt-14" aria-labelledby="badges-h">
        <h2 id="badges-h" className="h3">
          Badges
        </h2>
        <ul className="lr-badges mt-6">
          {badges.map((b) => (
            <li
              key={b.id}
              className="lr-badge"
              data-got={ready && b.got ? "1" : "0"}
              style={{ ["--tint" as string]: `var(${b.tint})` }}
            >
              <span className="lr-badge-medal" aria-hidden="true">
                <svg viewBox="0 0 40 40" width="40" height="40">
                  <polygon points="20,2 36,11 36,29 20,38 4,29 4,11" />
                  <path d="M13 20.5l5 5 9-11" />
                </svg>
              </span>
              <span className="lr-badge-name">{b.name}</span>
              <span className="lr-badge-note">{b.got ? b.note : `Locked · ${b.note.toLowerCase()}`}</span>
            </li>
          ))}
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

function TrackCard({
  n,
  track,
  open,
  onToggle,
  openLesson,
  setOpenLesson,
  sets,
  update,
}: {
  n: number;
  track: Track;
  open: boolean;
  onToggle: () => void;
  openLesson: string | null;
  setOpenLesson: (s: string | null) => void;
  sets: { read: Set<string>; correct: Set<string> };
  update: (fn: (s: Saved) => Saved, gained: number) => void;
}) {
  const done = track.lessons.filter((l) => lessonDone(l, sets)).length;
  const qs = track.lessons.reduce((k, l) => k + l.questions.length, 0);
  const mins = track.lessons.reduce((k, l) => k + (parseInt(postBySlug(l.slug)?.read ?? "0", 10) || 0), 0);
  const started = track.lessons.some((l) => sets.read.has(l.slug) || l.questions.some((q) => sets.correct.has(q.id)));
  const label = done === track.lessons.length ? "Review" : started ? "Continue" : "Start";

  return (
    <li id={track.id} className="layer-card lr-track" style={{ ["--tint" as string]: `var(${track.tint})` }}>
      <div className="lr-track-head">
        <div className="lr-track-main">
        <div className="lr-track-art"><TrackArt id={track.id} /></div>
        <div className="min-w-0">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="mono t-xs text-[var(--faint)]">Course {String(n).padStart(2, "0")}</span>
            <span className="chip">{track.tag}</span>
          </div>
          <h2 className="h4 mt-3">{track.title}</h2>
          <p className="mt-2 text-[var(--mid)] leading-relaxed max-w-[60ch]">{track.blurb}</p>
          <p className="mono t-xs text-[var(--soft)] mt-3">
            {track.lessons.length} lessons · {qs} questions · about {mins} min of reading
          </p>
        </div>
        </div>
        <div className="lr-track-side">
          <Ring value={done} total={track.lessons.length} />
          <button type="button" className="btn-primary" aria-expanded={open} onClick={onToggle}>
            {open ? "Close" : label}
          </button>
        </div>
      </div>

      {open && (
        <div className="lr-track-body">
          <p className="t-sm">
            <span className="eyebrow mr-2">You will be able to</span>
            {track.outcome}
          </p>
          <ol className="lr-lessons mt-5">
            {track.lessons.map((l, i) => (
              <LessonRow
                key={l.slug}
                i={i}
                lesson={l}
                open={openLesson === l.slug}
                onToggle={() => setOpenLesson(openLesson === l.slug ? null : l.slug)}
                sets={sets}
                update={update}
              />
            ))}
          </ol>
          <div className="lr-practice mt-6">
            <span className="eyebrow">Practise</span>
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
    </li>
  );
}

function Ring({ value, total }: { value: number; total: number }) {
  const r = 22;
  const c = 2 * Math.PI * r;
  const f = total ? value / total : 0;
  return (
    <span className="lr-ring" role="img" aria-label={`${value} of ${total} lessons done`}>
      <svg viewBox="0 0 56 56" width="56" height="56" aria-hidden="true">
        <circle cx="28" cy="28" r={r} className="lr-ring-bg" />
        <circle
          cx="28"
          cy="28"
          r={r}
          className="lr-ring-fg"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - f)}
          transform="rotate(-90 28 28)"
        />
      </svg>
      <span className="mono">
        {value}/{total}
      </span>
    </span>
  );
}

function LessonRow({
  i,
  lesson,
  open,
  onToggle,
  sets,
  update,
}: {
  i: number;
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
          {done ? "✓" : String(i + 1)}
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

