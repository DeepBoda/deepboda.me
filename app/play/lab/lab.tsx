"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { SCENARIOS, fresh, log, type Action, type NodeId, type Outcome, type Pod, type Scenario, type Sim } from "@/lib/ops-lab";

const W = 1000;
const H = 560;
const PW = 88;
const P = { users: [90, 280], lb: [300, 280], cache: [850, 170], db: [850, 400], ghost: [560, 522] } as const;

function podY(i: number, n: number) {
  if (n === 1) return 280;
  const top = n > 6 ? 70 : 100;
  const bot = n > 6 ? 470 : 460;
  return top + ((bot - top) * i) / (n - 1);
}

function compute(s: Sim) {
  const d = s.demand;
  if (!s.cert) {
    s.err = 1;
    s.p95 = null;
    s.pods.forEach((p) => (p.load = 0));
    return;
  }
  let err = d * s.stale;
  let served = 0;
  const to = d - err;
  const live = s.pods.filter((p) => p.st !== "boot");
  s.pods.forEach((p) => (p.load = 0));
  const groups: [Pod[], number][] =
    s.split === null ? [[live, to]] : [[live.filter((p) => p.ver === "v1"), to * (1 - s.split)], [live.filter((p) => p.ver === "v2"), to * s.split]];
  let util = 0;
  for (const [ps, traffic] of groups) {
    if (traffic <= 0) continue;
    if (!ps.length) { err += traffic; continue; }
    const per = traffic / ps.length;
    for (const p of ps) {
      p.load = per;
      if (p.st !== "ok" || (p.ver === "v2" && s.v2bug)) { err += per; continue; }
      const over = Math.max(0, per - p.cap);
      err += over;
      served += per - over;
      util = Math.max(util, per / p.cap);
    }
  }
  if (!s.dbUp) { err += served * 0.92; served *= 0.08; }
  else if (s.disk >= 100) { err += served * 0.3; }
  let lat = 90 + (util > 0.75 ? Math.min(3600, Math.pow(util - 0.75, 1.2) * 2400) : 0);
  if (s.f.rl) lat = Math.min(lat, 240);
  if ((s.f.cold || 0) > s.t) lat += 650;
  s.err = Math.min(1, err / d);
  s.p95 = Math.round(lat);
}

type Pkt = { pts: number[][]; seg: number; k: number; bad: boolean; hue: number };
type Burst = { x: number; y: number; t: number };

function spawn(s: Sim): Pkt {
  const u = P.users;
  const lb = P.lb;
  const pts: number[][] = [[u[0] + 30, u[1]], [lb[0], lb[1]]];
  if (!s.cert) return { pts: [[u[0] + 30, u[1]], [lb[0] - 70, lb[1]]], seg: 0, k: 0, bad: true, hue: 0 };
  if (Math.random() < s.stale) return { pts: [...pts, [P.ghost[0] - 60, P.ghost[1]]], seg: 0, k: 0, bad: true, hue: 0 };
  const live = s.pods.map((p, i) => ({ p, i })).filter(({ p }) => p.st !== "boot");
  let pool = live;
  if (s.split !== null && s.split > 0) {
    const v2 = Math.random() < s.split;
    pool = live.filter(({ p }) => (p.ver === "v2") === v2);
  }
  if (!pool.length) return { pts, seg: 0, k: 0, bad: true, hue: 0 };
  const { p, i } = pool[Math.floor(Math.random() * pool.length)];
  const y = podY(i, s.pods.length);
  pts.push([560 - PW, y]);
  const over = p.load > p.cap ? (p.load - p.cap) / p.load : 0;
  if (p.st !== "ok" || (p.ver === "v2" && s.v2bug) || Math.random() < over) return { pts, seg: 0, k: 0, bad: true, hue: 0 };
  const toDb = Math.random() < 0.55;
  const end = toDb ? P.db : P.cache;
  pts.push([560 + PW, y], [end[0] - 50, end[1]]);
  const bad = toDb && (!s.dbUp || (s.disk >= 100 && Math.random() < 0.55));
  return { pts, seg: 0, k: 0, bad, hue: toDb ? 1 : 2 };
}

const fmtT = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;
const OUT_TEXT: Record<Outcome, string> = { fix: "fixed it", partial: "helped, didn't fix", none: "no effect", worse: "made it worse", info: "evidence", pick: "your pick" };

function Spark({ data, max, color, label, value, unit }: { data: number[]; max: number; color: string; label: string; value: string; unit: string }) {
  const n = 60;
  const pts = data.slice(-n).map((v, i, a) => `${(i / (n - 1)) * 100 + (n - a.length) * (100 / (n - 1))},${30 - Math.min(1, v / max) * 28}`).join(" ");
  return (
    <div className="ow-metric">
      <div className="ow-metric-top">
        <span>{label}</span>
        <b style={{ color }}>{value}<small>{unit}</small></b>
      </div>
      <svg viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true">
        <polyline points={pts} fill="none" stroke={color} strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}

function World({ s, sc, onInspect, sel, canvas }: { s: Sim; sc: Scenario; onInspect: (n: NodeId) => void; sel: NodeId | null; canvas: React.RefObject<HTMLCanvasElement | null> }) {
  const tone = (bad: boolean, warn = false) => (bad ? "is-bad" : warn ? "is-warn" : "is-ok");
  const n = s.pods.length;
  const ph = n > 6 ? 42 : 58;
  const node = (id: NodeId, children: React.ReactNode) => (
    <g
      role="button"
      tabIndex={0}
      aria-label={`Inspect ${id}`}
      className={`ow-node ${sel === id ? "is-sel" : ""}`}
      onClick={() => onInspect(id)}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onInspect(id)}
    >
      {children}
    </g>
  );
  return (
    <div className="ow-world">
      <svg viewBox={`0 0 ${W} ${H}`} className="ow-svg">
        <defs>
          <pattern id="owgrid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M40 0H0V40" fill="none" stroke="rgba(255,255,255,.035)" />
          </pattern>
        </defs>
        <rect width={W} height={H} fill="url(#owgrid)" />
        <path d={`M${P.users[0] + 30} ${P.users[1]}H${P.lb[0] - 70}`} className="ow-edge" />
        {s.pods.map((_, i) => {
          const y = podY(i, n);
          return (
            <g key={i}>
              <path d={`M${P.lb[0] + 70} ${P.lb[1]}C420 ${P.lb[1]} 420 ${y} ${560 - PW} ${y}`} className="ow-edge" />
              <path d={`M${560 + PW} ${y}C740 ${y} 740 ${P.cache[1]} ${P.cache[0] - 50} ${P.cache[1]}`} className="ow-edge thin" />
              <path d={`M${560 + PW} ${y}C740 ${y} 740 ${P.db[1]} ${P.db[0] - 50} ${P.db[1]}`} className="ow-edge thin" />
            </g>
          );
        })}
        {s.stale > 0 && (
          <g className="ow-ghost">
            <path d={`M${P.lb[0] + 70} ${P.lb[1]}C420 ${P.lb[1]} 420 ${P.ghost[1]} ${P.ghost[0] - 60} ${P.ghost[1]}`} className="ow-edge bad" />
            <rect x={P.ghost[0] - 60} y={P.ghost[1] - 20} width="120" height="40" rx="8" />
            <text x={P.ghost[0]} y={P.ghost[1] + 5} textAnchor="middle">10.0.1.23 gone</text>
          </g>
        )}

        {node("users", (
          <g transform={`translate(${P.users[0]} ${P.users[1]})`}>
            <rect x="-56" y="-46" width="112" height="92" rx="14" className={`ow-box ${tone(s.err > 0.5, s.err > 0.01)}`} />
            {[-22, 0, 22].map((x) => (
              <g key={x} transform={`translate(${x} -6)`} className="ow-person">
                <circle cx="0" cy="-8" r="7" />
                <path d="M-11 14c0-9 5-13 11-13s11 4 11 13" />
              </g>
            ))}
            <text y="34" textAnchor="middle" className="ow-lab">users</text>
          </g>
        ))}

        {node("lb", (
          <g transform={`translate(${P.lb[0]} ${P.lb[1]})`}>
            <rect x="-70" y="-42" width="140" height="84" rx="14" className={`ow-box ${tone(!s.cert || s.stale > 0.5, s.stale > 0)}`} />
            <text y="-4" textAnchor="middle" className="ow-name">{sc.lbName}</text>
            <g transform="translate(-10 12)" className={s.cert ? "ow-lock" : "ow-lock bad"}>
              <rect x="0" y="6" width="20" height="15" rx="3" />
              <path d="M4 6V2a6 6 0 0 1 12 0v4" fill="none" />
            </g>
          </g>
        ))}

        {node("pods", (
          <g>
            {s.pods.map((p, i) => {
              const y = podY(i, n);
              const bad = p.st === "crash" || p.st === "oom" || (p.ver === "v2" && s.v2bug && p.load > 0);
              const hot = p.st === "ok" && p.load > p.cap;
              const st = p.st === "crash" ? "CrashLoop" : p.st === "oom" ? "OOMKilled" : p.st === "boot" ? "starting" : hot ? `${Math.round((p.load / p.cap) * 100)}% busy` : "ok";
              return (
                <g key={p.id} transform={`translate(560 ${y})`}>
                  <rect x={-PW} y={-ph / 2} width={PW * 2} height={ph} rx="10" className={`ow-box ${tone(bad, hot || p.st === "boot")}`} />
                  <text x={-PW + 12} y={n > 6 ? -2 : -4} className="ow-pod">{p.id}</text>
                  <text x={-PW + 12} y={n > 6 ? 15 : 18} className={`ow-st ${bad ? "bad" : hot || p.st === "boot" ? "warn" : ""}`}>{st}</text>
                  <text x={PW - 12} y={n > 6 ? -2 : -4} textAnchor="end" className={`ow-ver ${p.ver === "v2" ? "v2" : ""}`}>{p.ver === "v2" ? "2.4.0" : "2.3.9"}</text>
                  {p.st === "ok" && s.f.limit ? (
                    <rect x={PW - 56} y={ph / 2 - 10} width={Math.min(1, p.mem / s.f.limit) * 44} height="4" rx="2" className={p.mem / s.f.limit > 0.85 ? "ow-membar bad" : "ow-membar"} />
                  ) : null}
                </g>
              );
            })}
          </g>
        ))}

        {node("cache", (
          <g transform={`translate(${P.cache[0]} ${P.cache[1]})`}>
            <ellipse cx="0" cy="-26" rx="50" ry="12" className={`ow-box ${tone(false, (s.f.cold || 0) > s.t)}`} />
            <path d="M-50 -26v52c0 7 22 12 50 12s50-5 50-12v-52" className={`ow-box ${tone(false, (s.f.cold || 0) > s.t)}`} />
            <text y="10" textAnchor="middle" className="ow-name sm">redis</text>
          </g>
        ))}

        {node("db", (
          <g transform={`translate(${P.db[0]} ${P.db[1]})`}>
            <ellipse cx="0" cy="-34" rx="50" ry="12" className={`ow-box ${tone(!s.dbUp, s.disk >= 100)}`} />
            <path d="M-50 -34v68c0 7 22 12 50 12s50-5 50-12v-68" className={`ow-box ${tone(!s.dbUp, s.disk >= 100)}`} />
            <text y="4" textAnchor="middle" className="ow-name sm">postgres</text>
            <rect x="-44" y="60" width="88" height="8" rx="4" className="ow-disk" />
            <rect x="-44" y="60" width={(Math.min(100, s.disk) / 100) * 88} height="8" rx="4" className={s.disk >= 95 ? "ow-disk-fill bad" : s.disk >= 80 ? "ow-disk-fill warn" : "ow-disk-fill"} />
            <text y="88" textAnchor="middle" className="ow-lab">disk {Math.round(s.disk)}%</text>
          </g>
        ))}
      </svg>
      <canvas ref={canvas} className="ow-canvas" aria-hidden="true" />
    </div>
  );
}

export default function Lab() {
  const [sid, setSid] = useState<string | null>(null);
  const [, setFrame] = useState(0);
  const [sel, setSel] = useState<NodeId | null>(null);
  const [best, setBest] = useState<Record<string, { t: number; f: number }>>({});
  const simRef = useRef<Sim>(fresh());
  const pendRef = useRef<Action | null>(null);
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const pkts = useRef<Pkt[]>([]);
  const bursts = useRef<Burst[]>([]);
  const logBox = useRef<HTMLDivElement | null>(null);
  const sc = SCENARIOS.find((x) => x.id === sid) || null;

  useEffect(() => {
    try {
      setBest(JSON.parse(localStorage.getItem("opslab-best") || "{}"));
    } catch {}
  }, []);

  const start = useCallback((id: string) => {
    const s = fresh();
    const scn = SCENARIOS.find((x) => x.id === id)!;
    scn.setup?.(s);
    log(s, "all checks green, normal traffic");
    simRef.current = s;
    pendRef.current = null;
    pkts.current = [];
    bursts.current = [];
    setSel(null);
    setSid(id);
  }, []);

  useEffect(() => {
    if (!sc) return;
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    let ui = 0;
    let spawnAcc = 0;
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = simRef.current;
      const running = s.phase === "calm" || s.phase === "live";
      if (running) {
        s.t += dt;
        if (s.phase === "calm" && s.t >= s.incidentAt) {
          s.phase = "live";
          sc.hit(s);
        }
        s.demand += (s.target - s.demand) * Math.min(1, dt * 0.5);
        sc.tick?.(s, dt);
        for (const p of s.pods) {
          if (p.st === "boot" || p.st === "oom") {
            p.t -= dt;
            if (p.t <= 0) { p.st = "ok"; p.mem = 150 + Math.random() * 40; }
          }
        }
        const a = pendRef.current;
        if (a && s.busy && s.t >= s.busy.end) {
          s.busy = null;
          pendRef.current = null;
          const out = a.run(s);
          s.used.push({ id: a.id, label: a.label, out, say: a.say });
          log(s, `${a.label}: ${OUT_TEXT[out]}`, out === "worse" ? "err" : out === "fix" ? "info" : "warn");
        }
        compute(s);
        if (s.phase === "live") {
          s.failed += s.demand * s.err * dt;
          const ok = sc.solved(s) && s.err < 0.01 && (s.p95 ?? 0) < 600;
          s.okFor = ok ? s.okFor + dt : 0;
          if (s.okFor >= 3) { s.phase = "won"; s.fixedAt = s.t; }
          else if (s.t - s.incidentAt > 180) s.phase = "lost";
          if (s.phase === "won") {
            const mttr = s.t - s.incidentAt;
            setBest((b) => {
              const cur = b[sc.id];
              const fail = Math.round(s.failed);
              if (cur && cur.f <= fail) return b;
              const nb = { ...b, [sc.id]: { t: Math.round(mttr), f: fail } };
              try { localStorage.setItem("opslab-best", JSON.stringify(nb)); } catch {}
              return nb;
            });
          }
        }
        acc += dt;
        if (acc >= 0.5) {
          acc = 0;
          const h = s.hist;
          h.err.push(s.err * 100);
          h.p95.push(s.p95 ?? 0);
          h.rps.push(s.cert ? s.demand * (1 - s.err) : 0);
          for (const k of ["err", "p95", "rps"] as const) if (h[k].length > 60) h[k].shift();
        }
        spawnAcc += dt * Math.min(40, s.demand / 7);
        while (spawnAcc >= 1) { spawnAcc -= 1; pkts.current.push(spawn(s)); }
      }

      const c = canvas.current;
      if (c) {
        const r = c.getBoundingClientRect();
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        if (c.width !== Math.round(r.width * dpr)) { c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr); }
        const g = c.getContext("2d");
        if (g) {
          const k = c.width / W;
          g.setTransform(k, 0, 0, k, 0, 0);
          g.clearRect(0, 0, W, H);
          const speed = 380 * dt;
          const keep: Pkt[] = [];
          for (const p of pkts.current) {
            let move = running ? speed : 0;
            while (move > 0 && p.seg < p.pts.length - 1) {
              const [x1, y1] = p.pts[p.seg];
              const [x2, y2] = p.pts[p.seg + 1];
              const len = Math.hypot(x2 - x1, y2 - y1) || 1;
              const left = len * (1 - p.k);
              if (move < left) { p.k += move / len; move = 0; }
              else { move -= left; p.seg++; p.k = 0; }
            }
            if (p.seg >= p.pts.length - 1) {
              const [x, y] = p.pts[p.pts.length - 1];
              if (p.bad) bursts.current.push({ x, y, t: 0 });
              continue;
            }
            const [x1, y1] = p.pts[p.seg];
            const [x2, y2] = p.pts[p.seg + 1];
            const x = x1 + (x2 - x1) * p.k;
            const y = y1 + (y2 - y1) * p.k;
            g.beginPath();
            g.arc(x, y, 4.2, 0, Math.PI * 2);
            g.fillStyle = p.bad ? "#ff6b7a" : p.hue === 2 ? "#f5c451" : "#5eead4";
            g.shadowColor = g.fillStyle;
            g.shadowBlur = 8;
            g.fill();
            keep.push(p);
          }
          pkts.current = keep.slice(-260);
          g.shadowBlur = 0;
          bursts.current = bursts.current.filter((b) => {
            b.t += dt;
            if (b.t > 0.45) return false;
            g.beginPath();
            g.arc(b.x, b.y, 5 + b.t * 40, 0, Math.PI * 2);
            g.strokeStyle = `rgba(255,107,122,${1 - b.t / 0.45})`;
            g.lineWidth = 2;
            g.stroke();
            return true;
          });
        }
      }

      ui += dt;
      if (ui > 0.12) { ui = 0; setFrame((f) => f + 1); }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [sc]);

  useEffect(() => {
    const b = logBox.current;
    if (b) b.scrollTop = b.scrollHeight;
  });

  if (!sc) {
    return (
      <div className="ow-pick">
        {SCENARIOS.map((x, i) => (
          <button key={x.id} type="button" className="ow-card" onClick={() => start(x.id)}>
            <span className="ow-card-n mono">{String(i + 1).padStart(2, "0")}</span>
            <span className="ow-card-tag mono">{x.tag}</span>
            <span className="ow-card-t">{x.title}</span>
            <span className="ow-card-b">{x.blurb}</span>
            <span className="ow-card-f mono">
              <span aria-label={`difficulty ${x.level} of 3`}>{"●".repeat(x.level)}{"○".repeat(3 - x.level)}</span>
              {best[x.id] ? <span>best {fmtT(best[x.id].t)}, {best[x.id].f.toLocaleString("en-IN")} failed</span> : <span>not played</span>}
            </span>
          </button>
        ))}
      </div>
    );
  }

  const s = simRef.current;
  const since = s.phase === "calm" ? 0 : (s.fixedAt ?? s.t) - s.incidentAt;
  const status = s.phase === "won" ? "RECOVERED" : s.phase === "lost" ? "STILL DOWN" : s.err > 0.5 ? "DOWN" : s.err > 0.01 || (s.p95 ?? 0) > 1000 ? "DEGRADED" : "HEALTHY";
  const paging = s.phase === "live" && (s.err > 0.01 || (s.p95 ?? 0) > 1500 || sc.id === "ship");
  const act = (a: Action) => {
    if (s.busy || s.phase !== "live") return;
    s.busy = { id: a.id, label: a.label, start: s.t, end: s.t + a.secs };
    pendRef.current = a;
    log(s, `$ ${a.cmd}`);
    a.start?.(s);
  };
  const inspect = (n: NodeId) => {
    setSel(n);
    s.term = sc.inspect[n]?.(s) ?? [`$ # ${n} looks normal from here`, "nothing unusual"];
  };
  const idx = SCENARIOS.findIndex((x) => x.id === sc.id);
  const next = SCENARIOS[(idx + 1) % SCENARIOS.length];

  return (
    <div className="ow">
      <div className="ow-bar">
        <button type="button" className="ow-back mono" onClick={() => setSid(null)}>← scenarios</button>
        <span className="ow-title">{sc.title}</span>
        <span className={`ow-status mono s-${status.split(" ")[0].toLowerCase()}`} aria-live="polite">{status}</span>
        <span className="ow-clock mono">{s.phase === "calm" ? "normal traffic" : fmtT(since)}</span>
      </div>

      {paging && s.phase === "live" && (
        <div className={`ow-page mono ${sc.id === "ship" ? "calm" : ""}`} role="status">
          <span className="ow-page-dot" /> {sc.id === "ship" ? "RELEASE" : "PAGE"} · {sc.alert}
        </div>
      )}

      <div className="ow-grid">
        <div className="ow-main">
          <World s={s} sc={sc} onInspect={inspect} sel={sel} canvas={canvas} />
          <p className="ow-hint mono">tap any box to inspect it · green dots are good requests, red ones fail where they burst</p>
          <div className="ow-acts">
            {sc.actions.map((a) => {
              const busy = s.busy?.id === a.id;
              const done = s.used.find((u) => u.id === a.id);
              const pct = busy && s.busy ? Math.min(1, (s.t - s.busy.start) / (s.busy.end - s.busy.start)) : 0;
              return (
                <button
                  key={a.id}
                  type="button"
                  className={`ow-act ${busy ? "is-busy" : ""} ${done ? `was-${done.out}` : ""}`}
                  disabled={!!s.busy || s.phase !== "live"}
                  onClick={() => act(a)}
                  style={{ ["--pct" as string]: pct }}
                >
                  <span className="ow-act-l">{a.label}</span>
                  <span className="ow-act-c mono">$ {a.cmd}</span>
                  <span className="ow-act-s mono">{busy ? "running" : done ? OUT_TEXT[done.out] : `${a.secs}s`}</span>
                </button>
              );
            })}
          </div>
        </div>

        <aside className="ow-side">
          <div className="ow-metrics">
            <Spark data={s.hist.rps} max={Math.max(450, s.demand)} color="#5eead4" label="good req/s" value={String(Math.round(s.cert ? s.demand * (1 - s.err) : 0))} unit="" />
            <Spark data={s.hist.err} max={100} color="#ff6b7a" label="errors" value={(s.err * 100).toFixed(s.err < 0.1 ? 1 : 0)} unit="%" />
            <Spark data={s.hist.p95} max={3000} color="#f5c451" label="p95 latency" value={s.p95 === null ? "n/a" : String(s.p95)} unit={s.p95 === null ? "" : "ms"} />
            <div className="ow-metric ow-failed">
              <div className="ow-metric-top">
                <span>failed requests</span>
                <b>{Math.round(s.failed).toLocaleString("en-IN")}</b>
              </div>
            </div>
          </div>
          <div className="ow-term" aria-label="Terminal">
            <div className="ow-term-bar mono">{sel ? `inspect: ${sel}` : "terminal"}</div>
            <pre className="mono" data-lenis-prevent>{s.term.length ? s.term.join("\n") : "$ # tap a box in the diagram, or run a command below"}</pre>
          </div>
          <div className="ow-logs mono" ref={logBox} aria-label="Logs" data-lenis-prevent>
            {s.logs.map((l, i) => (
              <div key={i} className={`ow-log ${l.l}`}>
                <span>{fmtT(l.t)}</span> {l.s}
              </div>
            ))}
          </div>
        </aside>
      </div>

      {(s.phase === "won" || s.phase === "lost") && (
        <div className="ow-result-wrap"><div className="ow-result" role="dialog" aria-modal="true" aria-label="Result" data-lenis-prevent>
          <p className="mono ow-result-k">{s.phase === "won" ? "recovered" : "still down after 3:00"}</p>
          <h3>
            {s.phase === "won"
              ? sc.id === "ship"
                ? `${Math.round(s.failed).toLocaleString("en-IN")} failed checkouts.`
                : `Back in ${fmtT(since)}. ${Math.round(s.failed).toLocaleString("en-IN")} requests failed.`
              : "The night got long."}
          </h3>
          <ul className="ow-used">
            {s.used.map((u, i) => (
              <li key={i} className={`is-${u.out}`}>
                <span className="mono">{OUT_TEXT[u.out]}</span>
                <b>{u.label}.</b> {u.say}
              </li>
            ))}
          </ul>
          <p className="ow-lesson">{sc.lesson}</p>
          <div className="ow-result-btns">
            <button type="button" className="btn" autoFocus onClick={() => start(sc.id)}>Play again</button>
            <button type="button" className="btn-primary" onClick={() => start(next.id)}>Next: {next.title}</button>
            <button type="button" className="ow-x mono" onClick={() => setSid(null)}>all scenarios</button>
            {sc.read && <Link className="link-u ow-read" href={sc.read[0]}>Read: {sc.read[1]}</Link>}
          </div>
        </div></div>
      )}
    </div>
  );
}

