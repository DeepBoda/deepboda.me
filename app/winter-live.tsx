"use client";

/* The moving parts of the New Year sale: the snow globe you shake, the
   countdown to the real end time, the clock to midnight on 31 Dec, the one
   burst of fireworks on 1 Jan, the copy button, and the pack links that pick
   up the PACK2027 code while the sale is on. */

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { SALE } from "@/lib/sale";

const pad = (n: number) => String(n).padStart(2, "0");
const DAY = 86400000;

function useNow(every = 1000) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const t = setInterval(tick, every);
    return () => clearInterval(t);
  }, [every]);
  return now;
}

export function Countdown() {
  const now = useNow();
  const left = now === null ? null : Math.max(0, Date.parse(SALE.end) - now);
  /* same boxes before the clock starts, so nothing moves when it does */
  const s = left === null ? -1 : Math.floor(left / 1000);
  const parts: [string, string][] = s < 0
    ? [["-", "days"], ["--", "hrs"], ["--", "min"], ["--", "sec"]]
    : [
        [String(Math.floor(s / 86400)), "days"],
        [pad(Math.floor((s % 86400) / 3600)), "hrs"],
        [pad(Math.floor((s % 3600) / 60)), "min"],
        [pad(s % 60), "sec"],
      ];
  return (
    <div className="wt-count" role="timer" aria-label={`Sale ends ${SALE.endText}`}>
      {parts.map(([v, l]) => (
        <span key={l} className="wt-cell">
          <b>{v}</b>
          <small>{l}</small>
        </span>
      ))}
    </div>
  );
}

/* the small clock in the strip: days left, then the hours to midnight on
   31 Dec (India time), then a happy new year */
export function YearClock() {
  const now = useNow();
  if (now === null) return <span className="wt-clock" />;
  const ny = Date.parse(SALE.newYear);
  const end = Date.parse(SALE.end);
  let text: string;
  if (end - now < DAY) text = now >= ny ? "Last day. Happy 2027." : "Last day.";
  else if (now >= ny) text = "Happy 2027.";
  else if (ny - now < DAY) {
    const s = Math.floor((ny - now) / 1000);
    text = `2027 in ${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
  } else {
    const d = Math.floor((end - now) / DAY);
    text = d === 1 ? "1 day left." : `${d} days left.`;
  }
  return <span className="wt-clock mono">{text}</span>;
}

export function CopyCode() {
  const [done, setDone] = useState(0);
  return (
    <button
      type="button"
      className="wt-code"
      data-ev="sale_copy"
      onClick={() => {
        navigator.clipboard?.writeText(SALE.code).then(() => {
          const id = Date.now();
          setDone(id);
          setTimeout(() => setDone((d) => (d === id ? 0 : d)), 1800);
        });
      }}
    >
      <span className="mono">{SALE.code}</span>
      <span className="wt-code-act">{done ? "Copied" : "Copy"}</span>
    </button>
  );
}

/* small deterministic random, so server and browser draw the same flakes */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

const r = rng(27);
const FLAKES = Array.from({ length: 34 }, () => ({
  x: 18 + r() * 64,
  y: 22 + r() * 56,
  s: 2 + r() * 3,
  d: 7 + r() * 9,
  k: r(),
}));

/* a snow globe with the Everything Pack toolbox inside. Shake it and the
   snow goes up and settles again. */
export function SnowGlobe() {
  const [shakes, setShakes] = useState(0);
  const shake = () => setShakes((n) => n + 1);
  return (
    <div className="wt-globe-wrap">
      <button
        type="button"
        className={shakes ? "wt-globe is-shaken" : "wt-globe"}
        onClick={shake}
        data-ev="sale_globe"
      >
        <span className="sr-only">Shake the snow globe</span>
        <span className="wt-globe-in" key={`g${shakes}`}>
        <svg viewBox="0 0 240 270" className="wt-globe-svg" aria-hidden="true">
          <defs>
            <radialGradient id="wt-glass" cx="38%" cy="30%" r="75%">
              <stop offset="0" stopColor="#2c4a7a" />
              <stop offset="0.7" stopColor="#13213f" />
              <stop offset="1" stopColor="#0b1428" />
            </radialGradient>
            <clipPath id="wt-in">
              <circle cx="120" cy="112" r="94" />
            </clipPath>
          </defs>
          <circle cx="120" cy="112" r="98" fill="url(#wt-glass)" />
          <g clipPath="url(#wt-in)">
            <path d="M20 168 C60 150 100 162 130 154 C168 146 196 158 222 152 L222 220 L20 220 Z" fill="#eef4fb" />
            <path d="M24 174 C70 162 110 172 150 164" stroke="#cfdcec" strokeWidth="2" fill="none" />
            <g className="wt-box">
              <rect x="74" y="112" width="92" height="50" rx="5" fill="#c8365a" stroke="#7d1f38" strokeWidth="2" />
              <rect x="74" y="112" width="92" height="13" rx="4" fill="#e0567a" />
              <path d="M104 112 V100 Q104 94 110 94 H130 Q136 94 136 100 V112" fill="none" stroke="#2a2f3a" strokeWidth="5" strokeLinecap="round" />
              <rect x="88" y="133" width="64" height="16" rx="2" fill="#fff8e6" />
              <text x="120" y="145" textAnchor="middle" className="wt-tb-t">A to Z</text>
              <path d="M74 112 C86 104 104 106 116 110 C130 104 150 104 166 112 Z" fill="#fff" />
            </g>
            <path d="M44 150 L54 122 L64 150 Z M48 140 L54 126 L60 140" fill="#2e6b52" />
            <path d="M176 152 L186 128 L196 152 Z" fill="#2e6b52" />
            <path d="M42 150 L54 126 L66 150 C58 146 50 146 42 150 Z" fill="#fff" opacity=".85" />
            <text x="120" y="62" textAnchor="middle" className="wt-globe-yr">2027</text>
          </g>
          <ellipse cx="88" cy="58" rx="26" ry="14" transform="rotate(-28 88 58)" fill="#fff" opacity=".13" />
          <circle cx="120" cy="112" r="98" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="2" />
          <path d="M42 196 C62 214 178 214 198 196 L210 236 C190 252 50 252 30 236 Z" fill="#6b4024" stroke="#3d2414" strokeWidth="2" />
          <path d="M36 220 C80 234 160 234 204 220" stroke="#8a5632" strokeWidth="3" fill="none" />
          <rect x="88" y="222" width="64" height="16" rx="3" fill="#e8c87a" />
          <text x="120" y="234" textAnchor="middle" className="wt-plate">deepboda.in</text>
        </svg>
        <span className="wt-globe-snow" aria-hidden="true">
          {FLAKES.map((f, i) => (
            <i
              key={i}
              style={{
                left: `${f.x}%`,
                top: `${f.y}%`,
                width: f.s,
                height: f.s,
                ["--d" as string]: `${f.d.toFixed(1)}s`,
                ["--k" as string]: f.k.toFixed(2),
                animationDelay: `-${(f.k * f.d).toFixed(1)}s`,
              }}
            />
          ))}
        </span>
        </span>
      </button>
      <p className="wt-globe-note" aria-live="polite">
        {shakes ? "All 9 guides inside. $20.27 this week." : "Tap the globe to shake it."}
      </p>
    </div>
  );
}

/* one burst of fireworks over the shop panel on 1 Jan (India time), once */
export function NewYearBurst() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const ny = Date.parse(SALE.newYear);
    const now = Date.now();
    if (now < ny || now > ny + DAY) return;
    try {
      if (localStorage.getItem("ny-burst")) return;
      localStorage.setItem("ny-burst", "1");
    } catch {
      return;
    }
    setShow(true);
    const t = setTimeout(() => setShow(false), 4200);
    return () => clearTimeout(t);
  }, []);
  if (!show) return null;
  const spots: [number, number, string][] = [
    [22, 28, "#ffd36a"],
    [62, 18, "#7fd3ff"],
    [82, 40, "#ff8fb0"],
  ];
  return (
    <div className="wt-fw" aria-hidden="true">
      {spots.map(([x, y, c], k) => (
        <span key={k} className="wt-fw-b" style={{ left: `${x}%`, top: `${y}%`, ["--c" as string]: c, ["--k" as string]: k }}>
          {Array.from({ length: 12 }, (_, i) => (
            <i key={i} style={{ ["--a" as string]: `${i * 30}deg` }} />
          ))}
        </span>
      ))}
    </div>
  );
}

/* PACK2027 only works from a link, so the pack's Personal buy links get it
   while the sale is on. Before and after, the links stay as they are. */
const PERSONAL = "0rS_Z238ICwN3uDRhb9ZIQ";

export function PackCode() {
  const path = usePathname();
  useEffect(() => {
    if (Date.now() >= Date.parse(SALE.end)) return;
    const fix = () => {
      document.querySelectorAll<HTMLAnchorElement>(`a[href*="/l/${SALE.pack.slug}?"]`).forEach((a) => {
        if (!a.href.includes(PERSONAL) || a.href.includes(SALE.pack.code)) return;
        a.href = a.href.replace(`/l/${SALE.pack.slug}?`, `/l/${SALE.pack.slug}/${SALE.pack.code}?`);
      });
    };
    fix();
    const t = setTimeout(fix, 800);
    return () => clearTimeout(t);
  }, [path]);
  return null;
}

/* the head script decides on the first page. Moving around the site does not
   reload it, so this keeps data-sale right on every page change: never on
   the 2027 deadlines page, never after the end. */
export const NO_SALE = /^\/deadlines-2027/;

export function SaleSwitch() {
  const path = usePathname();
  useEffect(() => {
    const on = Date.now() < Date.parse(SALE.end) && !NO_SALE.test(path);
    if (on) document.documentElement.setAttribute("data-sale", "on");
    else document.documentElement.removeAttribute("data-sale");
  }, [path]);
  return null;
}

/* stop every sale animation that is off screen, so scrolling stays light */
export function SalePause() {
  const path = usePathname();
  useEffect(() => {
    const els = document.querySelectorAll(".wt-panel, .wt-box, .wt-hero");
    if (!("IntersectionObserver" in window) || !els.length) return;
    const io = new IntersectionObserver((list) => {
      for (const e of list) e.target.toggleAttribute("data-off", !e.isIntersecting);
    });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [path]);
  return null;
}
