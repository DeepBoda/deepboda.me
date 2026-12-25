"use client";

/* Jingle Bells on the shop pages during the sale. Browsers keep sound off
   until the visitor touches the page, so it starts on the first tap, click
   or key, with no button to find. A small speaker in the corner turns it
   off and the choice is remembered. Every note is made here, no files. */

import { useEffect, useState } from "react";
import { SALE } from "@/lib/sale";
import { BEAT, hz, makeNoise, makeRoom, song, voice, type Ev } from "./xmas-tune";

const KEY = "xm-music";

let ctx: AudioContext | null = null;
let out: GainNode | null = null;
let noise: AudioBuffer | null = null;

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new AC();
    const squash = ctx.createDynamicsCompressor();
    squash.threshold.value = -16;
    squash.ratio.value = 3;
    squash.connect(ctx.destination);
    out = ctx.createGain();
    out.gain.value = 0.45;
    out.connect(squash);
    out.connect(makeRoom(ctx, squash));
    noise = makeNoise(ctx);
  }
  return ctx;
}

/* fixed bulb: a shake of bells and a run up */
export function playChime() {
  try {
    const c = audio();
    void c.resume();
    const t = c.currentTime + 0.03;
    const evs: Ev[] = [0, 0.15, 0.3].map((d) => ({ t: d, v: "bell", g: 0.8 }));
    ["C6", "E6", "G6", "C7"].forEach((n, i) => evs.push({ t: i * 0.2, v: "glock", f: [hz(n)], g: 0.9 }));
    evs.forEach((e) => voice(c, out!, e, t + e.t * BEAT, noise));
  } catch {
    /* no audio on this browser, the lights still work */
  }
}

let bus: GainNode | null = null;
let timer: ReturnType<typeof setInterval> | null = null;
let tune: ReturnType<typeof song> | null = null;

function begin(c: AudioContext) {
  const b = c.createGain();
  b.gain.setValueAtTime(0, c.currentTime);
  b.gain.linearRampToValueAtTime(0.9, c.currentTime + 1.5);
  b.connect(out!);
  bus = b;
  const { evs, beats } = tune ?? (tune = song());
  let start = c.currentTime + 0.12;
  let i = 0;
  /* look a little ahead and book the notes that fall inside it */
  const tick = () => {
    const ahead = c.currentTime + 0.35;
    for (;;) {
      const e = evs[i];
      const when = start + e.t * BEAT;
      if (when > ahead) break;
      if (when > c.currentTime - 0.02) voice(c, b, e, when, noise);
      if (++i >= evs.length) {
        i = 0;
        start += beats * BEAT;
      }
    }
  };
  tick();
  timer = setInterval(tick, 90);
}

function startMusic(): Promise<boolean> {
  if (timer) return Promise.resolve(true);
  let c: AudioContext;
  try {
    c = audio();
  } catch {
    return Promise.resolve(false);
  }
  return c
    .resume()
    .then(() => {
      if (c.state !== "running") return false;
      if (!timer) begin(c);
      return true;
    })
    .catch(() => false);
}

function stopMusic() {
  if (timer) clearInterval(timer);
  timer = null;
  if (bus && ctx) {
    const b = bus;
    b.gain.cancelScheduledValues(ctx.currentTime);
    b.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
    setTimeout(() => b.disconnect(), 500);
  }
  bus = null;
}

const saleOn = () => document.documentElement.dataset.sale === "on";

export function ShopMusic() {
  const [state, setState] = useState<"wait" | "on" | "off">("wait");

  useEffect(() => {
    if (!saleOn()) return;
    let pref: string | null = null;
    try {
      pref = localStorage.getItem(KEY);
    } catch {}

    const left = Date.parse(SALE.end) - Date.now();
    const end = setTimeout(() => {
      stopMusic();
      setState("wait");
    }, Math.max(0, left));

    if (pref === "off") {
      setState("off");
      return () => clearTimeout(end);
    }

    let done = false;
    const kinds = ["pointerdown", "pointerup", "touchend", "keydown", "click"] as const;
    const unhook = () => kinds.forEach((k) => window.removeEventListener(k, go, true));
    function go() {
      if (done) return;
      void startMusic().then((ok) => {
        if (ok && !done) {
          done = true;
          unhook();
          setState("on");
        }
      });
    }
    kinds.forEach((k) => window.addEventListener(k, go, true));
    /* came here from another page of the site: the browser already allows sound */
    if ((navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation?.hasBeenActive) go();

    return () => {
      done = true;
      unhook();
      clearTimeout(end);
    };
  }, []);

  /* leaving the shop stops it */
  useEffect(() => () => stopMusic(), []);

  /* quiet while the tab is in the background */
  useEffect(() => {
    if (state !== "on") return;
    const vis = () => {
      if (!ctx) return;
      if (document.hidden) void ctx.suspend();
      else void ctx.resume();
    };
    document.addEventListener("visibilitychange", vis);
    return () => document.removeEventListener("visibilitychange", vis);
  }, [state]);

  if (state === "wait") return null;
  const on = state === "on";

  return (
    <button
      type="button"
      className="xm-mute"
      data-on={on ? "1" : "0"}
      aria-label={on ? "Turn off the Jingle Bells music" : "Play Jingle Bells"}
      title={on ? "Music off" : "Music on"}
      data-ev={on ? "sale_music_off" : "sale_music_on"}
      onClick={() => {
        if (on) {
          stopMusic();
          setState("off");
          try {
            localStorage.setItem(KEY, "off");
          } catch {}
        } else {
          try {
            localStorage.removeItem(KEY);
          } catch {}
          void startMusic().then((ok) => ok && setState("on"));
        }
      }}
    >
      {on ? (
        <span className="xm-eq" aria-hidden="true">
          <i /><i /><i />
        </span>
      ) : (
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
          <path d="M17 9l5 6M22 9l-5 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )}
    </button>
  );
}
