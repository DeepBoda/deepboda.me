"use client";

import { useEffect, useRef, useState } from "react";

/* Snow on a canvas, three depths deep. Near flakes are bigger, brighter and
   faster. A mouse moving past pushes the flakes aside and its speed blows a
   little wind across the whole sky. It only runs while the canvas is on
   screen, shown and the tab is visible, and draws one still frame for
   reduced motion. One canvas instead of dozens of animated DOM nodes. */
type SnowOpts = { n: number; page?: boolean };
function runSnow(cv: HTMLCanvasElement, { n, page = false }: SnowOpts) {
  const host = page ? null : cv.parentElement;
  const ctx = cv.getContext("2d");
  if (!ctx || (!page && !host)) return () => {};

  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(pointer: fine)").matches;
  type F = { x: number; y: number; z: number; r: number; v: number; ph: number; dx: number };
  const fl: F[] = [];
  let w = 0, h = 0, raf = 0, last = 0, seen = page, wind = 0, frame = 0, nap = 0;
  let color = "#fff";
  const m = { x: -9999, y: -9999, on: false };
  const shown = () => cv.getClientRects().length > 0;
  const tone = () => { color = getComputedStyle(cv).getPropertyValue("--snow").trim() || "#9db4d4"; };

  const flake = (y: number): F => {
    const z = 0.25 + 0.75 * Math.random() ** 1.7;
    const k = page ? 0.8 : 1;
    return { x: Math.random() * w, y, z, r: (0.6 + z * 2.6) * k, v: (14 + z * 44) * k, ph: Math.random() * 6.28, dx: 0 };
  };

  const size = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, page ? 1.5 : 2);
    w = page ? window.innerWidth : host!.clientWidth;
    h = page ? window.innerHeight : host!.clientHeight;
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const area = page ? (w * h) / (1440 * 900) : (w * h) / (1100 * 620);
    const count = Math.round(n * Math.min(1.3, Math.max(0.45, area)));
    while (fl.length < count) fl.push(flake(Math.random() * h));
    fl.length = count;
    tone();
  };

  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = color;
    for (const f of fl) {
      ctx.globalAlpha = (page ? 0.22 : 0.3) + f.z * (page ? 0.5 : 0.62);
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, 6.2832);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };

  const step = (t: number) => {
    raf = 0;
    if (++frame % 60 === 0) {
      tone();
      if (!shown()) { nap = window.setTimeout(start, 1500); return; }
    }
    const dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016);
    last = t;
    wind *= Math.pow(0.95, dt * 60);
    const R = 84;
    for (const f of fl) {
      f.ph += dt * (0.5 + f.z);
      f.dx *= Math.pow(0.9, dt * 60);
      if (m.on) {
        const ax = f.x - m.x, ay = f.y - m.y;
        const d2 = ax * ax + ay * ay;
        if (d2 < R * R && d2 > 0.01) {
          const d = Math.sqrt(d2), k = (1 - d / R) * f.z;
          f.dx += (ax / d) * k * 900 * dt;
          f.y += (ay / d) * k * 40 * dt;
        }
      }
      f.x += (Math.sin(f.ph) * 14 * f.z + wind * f.z + f.dx) * dt;
      f.y += f.v * dt;
      if (f.y > h + 6) Object.assign(f, flake(-6));
      if (f.x < -10) f.x = w + 10;
      else if (f.x > w + 10) f.x = -10;
    }
    draw();
    raf = requestAnimationFrame(step);
  };

  function start() {
    clearTimeout(nap);
    if (still || raf || !seen || document.hidden) return;
    last = 0;
    raf = requestAnimationFrame(step);
  }
  const stop = () => { cancelAnimationFrame(raf); raf = 0; clearTimeout(nap); };

  const move = (e: PointerEvent) => {
    let x = e.clientX, y = e.clientY;
    if (host) { const b = host.getBoundingClientRect(); x -= b.left; y -= b.top; }
    if (m.on) wind = Math.max(-140, Math.min(140, wind + (x - m.x) * (page ? 0.6 : 1.4)));
    m.x = x; m.y = y; m.on = true;
  };
  const leave = () => { m.on = false; };
  const vis = () => (document.hidden ? stop() : start());
  const target: HTMLElement | Window = host ?? window;

  size();
  draw();
  let ro: ResizeObserver | null = null, io: IntersectionObserver | null = null;
  const onResize = () => { size(); draw(); };
  if (host) {
    ro = new ResizeObserver(onResize);
    ro.observe(host);
    io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) start(); else stop(); });
    io.observe(host);
  } else {
    window.addEventListener("resize", onResize);
    start();
  }
  document.addEventListener("visibilitychange", vis);
  if (fine) {
    target.addEventListener("pointermove", move as EventListener, { passive: true });
    (host ?? document.documentElement).addEventListener("pointerleave", leave);
  }
  return () => {
    stop();
    ro?.disconnect();
    io?.disconnect();
    window.removeEventListener("resize", onResize);
    document.removeEventListener("visibilitychange", vis);
    target.removeEventListener("pointermove", move as EventListener);
    (host ?? document.documentElement).removeEventListener("pointerleave", leave);
  };
}

/* snow inside a panel */
export function WinterSky({ n = 110 }: { n?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => (ref.current ? runSnow(ref.current, { n }) : undefined), [n]);
  return <canvas ref={ref} className="wt-sky" aria-hidden="true" />;
}

/* light snow behind every page, under all the content */
export function SiteSnow() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => (ref.current ? runSnow(ref.current, { n: 60, page: true }) : undefined), []);
  return <canvas ref={ref} className="wt-snow wt-site-snow sale-on" aria-hidden="true" />;
}

const SAYS = ["Happy 2027!", "All 9 guides, $20.27.", "Brr. Prod is cold too.", "Ends 2 Jan. Don't wait.", "I never crash. I melt."];

/* A snowman who waves now and then, follows the pointer with his eyes and
   hops and says something when you tap him. */
export function Snowman({ className = "" }: { className?: string }) {
  const eyes = useRef<SVGGElement>(null);
  const box = useRef<HTMLButtonElement>(null);
  const [hi, setHi] = useState(0);
  const [say, setSay] = useState("");

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0, px = 0, py = 0;
    const look = () => {
      raf = 0;
      const el = box.current, g = eyes.current;
      if (!el || !g) return;
      const b = el.getBoundingClientRect();
      if (b.bottom < 0 || b.top > window.innerHeight) return;
      const cx = b.left + b.width / 2, cy = b.top + b.height * 0.24;
      const dx = px - cx, dy = py - cy, d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / 260);
      g.setAttribute("transform", `translate(${((dx / d) * 2.6 * k).toFixed(2)} ${((dy / d) * 2 * k).toFixed(2)})`);
    };
    const move = (e: PointerEvent) => {
      px = e.clientX; py = e.clientY;
      if (!raf) raf = requestAnimationFrame(look);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    if (!hi) return;
    const t = setTimeout(() => setSay(""), 2600);
    return () => clearTimeout(t);
  }, [hi]);

  const tap = () => {
    setHi((n) => n + 1);
    setSay(SAYS[hi % SAYS.length]);
  };

  return (
    <div className={`sm ${say ? "is-hi" : ""} ${className}`}>
      <span className="sm-say" aria-live="polite">{say}</span>
      <button ref={box} type="button" className="sm-btn" onClick={tap} data-ev="sale_snowman">
        <span className="sr-only">Say hi to the snowman</span>
        <svg viewBox="0 0 160 204" aria-hidden="true" key={say ? `h${hi}` : "idle"}>
          <defs>
            <radialGradient id="sm-snow" cx="36%" cy="30%" r="75%">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="0.6" stopColor="#eaf1fa" />
              <stop offset="1" stopColor="#bfd0e6" />
            </radialGradient>
          </defs>
          <ellipse cx="80" cy="196" rx="52" ry="7" fill="rgba(8,16,36,.28)" />
          <g className="sm-body">
            <g className="sm-arm-l">
              <path d="M52 92 L18 72 M30 79 L24 64 M27 77 L13 79" stroke="#6b4024" strokeWidth="3.6" strokeLinecap="round" fill="none" />
            </g>
            <g className="sm-arm">
              <path d="M108 92 L142 70 M131 77 L136 62 M133 76 L148 80" stroke="#6b4024" strokeWidth="3.6" strokeLinecap="round" fill="none" />
            </g>
            <circle cx="80" cy="150" r="45" fill="url(#sm-snow)" />
            <circle cx="80" cy="93" r="32" fill="url(#sm-snow)" />
            <circle cx="80" cy="140" r="3.4" fill="#1d2230" />
            <circle cx="80" cy="158" r="3.4" fill="#1d2230" />
            <circle cx="80" cy="88" r="3" fill="#1d2230" />
            <circle cx="80" cy="101" r="3" fill="#1d2230" />
            <circle cx="80" cy="113" r="3" fill="#1d2230" />
            <circle cx="80" cy="49" r="25" fill="url(#sm-snow)" />
            <g className="sm-tail">
              <path d="M90 72 L101 72 L107 104 L96 106 Z" fill="#d63b4f" />
              <path d="M92 82 L102 81 M94 92 L104 91" stroke="#f5d1d7" strokeWidth="2.4" />
            </g>
            <path d="M55 68 Q80 82 105 68 L105 77 Q80 91 55 77 Z" fill="#e24a5e" />
            <path d="M62 73 L66 80 M74 76 L77 84 M86 76 L84 84 M98 73 L95 80" stroke="#f5d1d7" strokeWidth="2.2" />
            <circle cx="66" cy="55" r="4" fill="#ff98a8" opacity=".5" />
            <circle cx="94" cy="55" r="4" fill="#ff98a8" opacity=".5" />
            <g ref={eyes}>
              <g className="sm-blink">
                <circle cx="71" cy="44" r="3.3" fill="#1d2230" />
                <circle cx="89" cy="44" r="3.3" fill="#1d2230" />
                <circle cx="72.2" cy="42.8" r="1" fill="#fff" />
                <circle cx="90.2" cy="42.8" r="1" fill="#fff" />
              </g>
            </g>
            <path d="M80 50 L101 54.5 L80 57 Z" fill="#f08a24" />
            <path d="M84 51.5 L86 55.5 M90 52.6 L91 55.9" stroke="#c96a12" strokeWidth="1" />
            {[[69, 60], [74, 63.5], [80, 64.6], [86, 63.5], [91, 60]].map(([x, y]) => (
              <circle key={x} cx={x} cy={y} r="1.6" fill="#1d2230" />
            ))}
            <g className="sm-hat">
              <rect x="53" y="25" width="54" height="6" rx="3" fill="#1d2230" />
              <rect x="62" y="-3" width="36" height="30" rx="3" fill="#1d2230" />
              <rect x="62" y="17" width="36" height="6" fill="#d63b4f" />
              <circle cx="92" cy="20" r="3.4" fill="#2e6b52" />
              <circle cx="95" cy="17.6" r="1.6" fill="#e24a5e" />
            </g>
          </g>
        </svg>
      </button>
    </div>
  );
}
