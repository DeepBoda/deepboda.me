"use client";

import { useEffect, useMemo, useRef, useState } from "react";

/* The postmortem timeline above, replayed. Times and events are from the
   document. The curves only show shape, they are not measured values. */

const END = 40;

const EVENTS = [
  { t: 0, who: "system", s: "Market opens. Socket connections climb far faster than any previous day." },
  { t: 2, who: "system", s: "The real-time service saturates CPU on the host." },
  { t: 3, who: "system", s: "The API, sharing that host, starts timing out. Health checks begin failing." },
  { t: 6, who: "user", s: "First user report. Not an alert. A person." },
  { t: 9, who: "me", s: "I am on the box. Load average is unrecoverable, SSH is slow." },
  { t: 14, who: "me", s: "Real-time service killed manually. The rest of the host recovers within a minute." },
  { t: 22, who: "me", s: "Real-time restarted alone. Connections reconnect in a thundering herd and it saturates again." },
  { t: 31, who: "me", s: "Restarted with connection limits in place. Holds." },
  { t: 40, who: "system", s: "Full service, degraded streaming." },
];

/* shape of each signal over the 40 minutes, 0 to 1 */
const cpu = (t: number) => {
  if (t < 2) return 0.3 + 0.7 * (t / 2);
  if (t < 14) return 1;
  if (t < 15) return 1 - 0.65 * (t - 14);
  if (t < 22) return 0.35;
  if (t < 22.6) return 0.35 + 0.65 * ((t - 22) / 0.6);
  if (t < 31) return 1;
  if (t < 32) return 1 - 0.3 * (t - 31);
  return 0.68 - 0.06 * ((t - 32) / 8);
};
const conns = (t: number) => {
  if (t < 2) return 0.15 + 0.85 * Math.pow(t / 2, 1.6);
  if (t < 14) return 1;
  if (t < 14.3) return 1 - (t - 14) / 0.3;
  if (t < 22) return 0;
  if (t < 22.2) return (t - 22) / 0.2;
  if (t < 31) return 1;
  if (t < 31.5) return 1 - 0.4 * ((t - 31) / 0.5);
  return 0.6;
};

type State = "ok" | "down" | "flap" | "degraded" | "off";
const SERVICES: { name: string; at: (t: number) => State }[] = [
  { name: "API", at: (t) => (t < 3 ? "ok" : t < 14 ? "down" : t < 15 ? "flap" : "ok") },
  { name: "Web", at: (t) => (t < 3 ? "ok" : t < 14 ? "down" : t < 15 ? "flap" : "ok") },
  { name: "Admin", at: (t) => (t < 3 ? "ok" : t < 14 ? "down" : t < 15 ? "flap" : "ok") },
  {
    name: "Live prices",
    at: (t) => (t < 2 ? "ok" : t < 14 ? "down" : t < 22 ? "off" : t < 31 ? "flap" : "degraded"),
  },
];
const LABEL: Record<State, string> = { ok: "up", down: "down", flap: "recovering", degraded: "degraded", off: "killed" };

function path(fn: (t: number) => number, w: number, h: number) {
  let d = "";
  for (let i = 0; i <= 400; i++) {
    const t = (i / 400) * END;
    const x = (t / END) * w;
    const y = h - 4 - fn(t) * (h - 10);
    d += `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d;
}

const mmss = (t: number) => {
  const m = Math.floor(t);
  const s = Math.floor((t - m) * 60);
  return `T+${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
};

export default function IncidentReplay() {
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const box = useRef<HTMLDivElement>(null);
  const feed = useRef<HTMLOListElement>(null);
  const started = useRef(false);

  const W = 400;
  const H = 90;
  const cpuPath = useMemo(() => path(cpu, W, H), []);
  const connPath = useMemo(() => path(conns, W, H), []);

  /* starts by itself the first time it is properly on screen */
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !started.current) {
          started.current = true;
          setPlaying(true);
        }
      },
      { threshold: 0.55 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* 40 minutes in about 40 seconds at 1x */
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setT((v) => {
        const n = v + dt * speed;
        if (n >= END) {
          setPlaying(false);
          return END;
        }
        return n;
      });
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing, speed]);

  const shown = EVENTS.filter((e) => e.t <= t);
  const latest = shown[shown.length - 1];

  /* keep the newest event in view inside the feed, never scroll the page */
  useEffect(() => {
    const el = feed.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [shown.length]);

  const toggle = () => {
    if (t >= END) setT(0);
    setPlaying((p) => !p);
  };

  const x = (t / END) * W;
  const knew = t >= 6;

  return (
    <div ref={box} className="ir" role="region" aria-label="Incident replay">
      <div className="ir-top">
        <span className="ir-live" data-on={t < 31 && t > 0}>
          <span aria-hidden="true" />
          INC · market open
        </span>
        <span className="mono ir-clock" aria-live="off">{mmss(t)}</span>
      </div>

      <div className="ir-grid">
        <div className="min-w-0">
          <div className="ir-chart">
            <p className="ir-chart-h">
              <span>Host CPU</span>
              <span className="mono">{Math.round(cpu(t) * 100)}%</span>
            </p>
            <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
              <path d={cpuPath} className="ir-ghost" />
              <path d={cpuPath} className="ir-line" style={{ clipPath: `inset(0 ${W - x}px 0 0)` }} />
              <line x1={x} x2={x} y1="0" y2={H} className="ir-cursor" />
            </svg>
          </div>
          <div className="ir-chart mt-3">
            <p className="ir-chart-h">
              <span>Socket connections</span>
              <span className="mono">{conns(t) >= 0.99 ? "no ceiling" : conns(t) < 0.01 ? "0" : "capped"}</span>
            </p>
            <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
              <path d={connPath} className="ir-ghost" />
              <path d={connPath} className="ir-line is-b" style={{ clipPath: `inset(0 ${W - x}px 0 0)` }} />
              <line x1={x} x2={x} y1="0" y2={H} className="ir-cursor" />
            </svg>
          </div>

          <ul className="ir-svcs mt-3">
            {SERVICES.map((s) => {
              const st = s.at(t);
              return (
                <li key={s.name} data-s={st}>
                  <span className="ir-pill" aria-hidden="true" />
                  <span>{s.name}</span>
                  <span className="mono">{LABEL[st]}</span>
                </li>
              );
            })}
          </ul>

          <p className="ir-alerts mono mt-3" data-knew={knew}>
            {knew
              ? "first person to notice: a user, at T+6"
              : `alerts fired: 0 · nobody knows yet · ${Math.max(0, 6 - t).toFixed(1)} min to go`}
          </p>
        </div>

        <ol ref={feed} className="ir-feed" aria-live="polite" data-lenis-prevent>
          {shown.length === 0 && <li className="ir-wait">Press play. 40 minutes, about 40 seconds.</li>}
          {shown.map((e) => (
            <li key={e.t} data-who={e.who} data-latest={e === latest}>
              <span className="mono">T+{e.t}m</span>
              <span className="ir-who">{e.who === "me" ? "me" : e.who === "user" ? "user" : "host"}</span>
              <span className="ir-s">{e.s}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="ir-controls">
        <button type="button" onClick={toggle} className="ir-play" aria-label={playing ? "Pause" : "Play"}>
          {playing ? (
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><rect x="2" y="1" width="3.5" height="12" rx="1" fill="currentColor" /><rect x="8.5" y="1" width="3.5" height="12" rx="1" fill="currentColor" /></svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 1.5v11l9.5-5.5z" fill="currentColor" /></svg>
          )}
        </button>
        <input
          type="range"
          min={0}
          max={END}
          step={0.1}
          value={t}
          onChange={(e) => {
            setPlaying(false);
            setT(Number(e.target.value));
          }}
          aria-label="Minutes since the first failed request"
          className="ir-range"
          style={{ ["--p" as string]: t / END }}
        />
        <button type="button" className="ir-speed mono" onClick={() => setSpeed((s) => (s === 1 ? 2 : s === 2 ? 4 : 1))}>
          {speed}x
        </button>
      </div>
      <p className="ir-note">
        Times and events are the postmortem above, word for word. The curves
        show the shape of what happened, not measured values.
      </p>
    </div>
  );
}
