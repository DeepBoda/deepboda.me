"use client";

/* The moving parts of the Red Friday sale: the garland you can fix, the
   countdown to the real end time, and the copy button for the code. */

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { SALE } from "@/lib/sale";
import { playChime } from "./xmas-music";

const COLORS = ["#ff4757", "#ffc53d", "#2ee08a", "#5ab0ff"];
const N = 16;
const DEAD = 6;

/* bulbs hang from a wire that sags between hooks every 125 units */
const BULBS = Array.from({ length: N }, (_, i) => {
  const x = 31.25 + i * 62.5;
  const t = (x % 125) / 125;
  return { x, y: 10 + 56 * t * (1 - t), c: COLORS[i % 4], r: (i % 2 ? 1 : -1) * (6 + ((i * 7) % 9)) };
});

const WIRE = Array.from({ length: 8 }, (_, k) => `M${125 * k} 10 Q${125 * k + 62.5} 38 ${125 * (k + 1)} 10`).join(" ");

export function Garland() {
  const [fixed, setFixed] = useState(false);
  const fix = () => {
    if (fixed) return;
    setFixed(true);
    playChime();
  };
  return (
    <div className={`xm-garland${fixed ? " is-fixed" : ""}`}>
      <svg viewBox="0 0 1000 78" preserveAspectRatio="xMidYMin slice" aria-hidden={fixed ? "true" : undefined}>
        <path d={WIRE} className="xm-wire" />
        {BULBS.map((b, i) => {
          const dead = i === DEAD && !fixed;
          return (
            <g
              key={i}
              transform={`translate(${b.x} ${b.y}) rotate(${b.r})`}
              className={dead ? "xm-bulb is-dead" : "xm-bulb"}
              style={{ ["--c" as string]: b.c, ["--i" as string]: i }}
              {...(dead
                ? {
                    role: "button",
                    tabIndex: 0,
                    "aria-label": "Fix the dead bulb",
                    onClick: fix,
                    onKeyDown: (e: React.KeyboardEvent) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        fix();
                      }
                    },
                  }
                : {})}
            >
              {dead ? <circle r="22" cy="16" className="xm-hit" /> : null}
              <rect x="-4" y="0" width="8" height="7" rx="1.5" className="xm-cap" />
              <ellipse cx="0" cy="17" rx="7" ry="11" className="xm-glass" />
            </g>
          );
        })}
      </svg>
      <p className="xm-note" aria-live="polite">
        {fixed ? "Fixed. All lights on. Merry Christmas." : "One bulb is out. Tap it to fix the lights."}
      </p>
    </div>
  );
}

const pad = (n: number) => String(n).padStart(2, "0");

export function Countdown() {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const end = Date.parse(SALE.end);
    const tick = () => setLeft(Math.max(0, end - Date.now()));
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);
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
    <div className="xm-count" role="timer" aria-label={`Sale ends ${SALE.endText}`}>
      {parts.map(([v, l]) => (
        <span key={l} className="xm-cell">
          <b>{v}</b>
          <small>{l}</small>
        </span>
      ))}
    </div>
  );
}

export function CopyCode() {
  const [done, setDone] = useState(0);
  return (
    <button
      type="button"
      className="xm-code"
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
      <span className="xm-code-act">{done ? "Copied" : "Copy"}</span>
      {done ? (
        <span key={done} className="xm-burst" aria-hidden="true">
          {Array.from({ length: 10 }, (_, i) => (
            <i key={i} style={{ ["--a" as string]: `${i * 36}deg`, ["--c" as string]: COLORS[i % 4] }} />
          ))}
        </span>
      ) : null}
    </button>
  );
}

/* stop every sale animation that is off screen, so scrolling stays light */
export function SalePause() {
  const path = usePathname();
  useEffect(() => {
    const els = document.querySelectorAll(".xm-panel, .xm-box, .xm-gh, .xm-flight-head");
    if (!("IntersectionObserver" in window) || !els.length) return;
    const io = new IntersectionObserver((list) => {
      for (const e of list) e.target.toggleAttribute("data-off", !e.isIntersecting);
    });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [path]);
  return null;
}
