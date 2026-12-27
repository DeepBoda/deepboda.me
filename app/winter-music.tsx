"use client";

/* Auld Lang Syne on the shop pages during the New Year sale: the U.S. Marine
   Corps Band recording (public domain, a work of the US government).
   Browsers keep sound off until the visitor touches the page, so it starts
   on the first tap, click or key, with no button to find. A small speaker
   in the corner turns it off and the choice is remembered. */

import { useEffect, useState } from "react";
import { SALE } from "@/lib/sale";

/* same key as the Christmas music: whoever turned that off stays off */
const KEY = "xm-music";
const TRACK = "/audio/auld-lang-syne.m4a";
const LEVEL = 0.6;

/* the recording plays through Web Audio so it can fade in and keep the
   same volume everywhere (iPhones ignore the volume of a plain audio tag) */
let ctx: AudioContext | null = null;
let el: HTMLAudioElement | null = null;
let level: GainNode | null = null;
let playing = false;

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new AC();
  }
  return ctx;
}

function element() {
  if (!el) {
    el = new Audio(TRACK);
    el.loop = true;
    el.preload = "auto";
  }
  return el;
}

function wire(c: AudioContext) {
  if (level) return level;
  level = c.createGain();
  level.gain.value = 0;
  c.createMediaElementSource(element()).connect(level);
  level.connect(c.destination);
  return level;
}

function startMusic(): Promise<boolean> {
  if (playing) return Promise.resolve(true);
  let c: AudioContext;
  let g: GainNode;
  try {
    c = audio();
    g = wire(c);
  } catch {
    return Promise.resolve(false);
  }
  /* both calls have to happen inside the tap, before anything waits */
  const resumed = c.resume();
  const started = element().play();
  return Promise.all([resumed, started])
    .then(() => {
      if (c.state !== "running") {
        element().pause();
        return false;
      }
      if (!playing) {
        playing = true;
        g.gain.cancelScheduledValues(c.currentTime);
        g.gain.setValueAtTime(g.gain.value, c.currentTime);
        g.gain.linearRampToValueAtTime(LEVEL, c.currentTime + 1.5);
      }
      return true;
    })
    .catch(() => false);
}

function stopMusic() {
  if (!playing) return;
  playing = false;
  const e = el;
  if (level && ctx) {
    level.gain.cancelScheduledValues(ctx.currentTime);
    level.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
  }
  setTimeout(() => {
    if (!playing) e?.pause();
  }, 450);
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

    /* fetch the track a moment after the page settles, so the first tap
       starts it straight away */
    const warm = setTimeout(element, 2500);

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
      clearTimeout(warm);
    };
  }, []);

  /* leaving the shop stops it */
  useEffect(() => () => stopMusic(), []);

  /* quiet while the tab is in the background */
  useEffect(() => {
    if (state !== "on") return;
    const vis = () => {
      if (!el) return;
      if (document.hidden) el.pause();
      else if (playing) void el.play().catch(() => {});
    };
    document.addEventListener("visibilitychange", vis);
    return () => document.removeEventListener("visibilitychange", vis);
  }, [state]);

  if (state === "wait") return null;
  const on = state === "on";

  return (
    <button
      type="button"
      className="wt-mute"
      data-on={on ? "1" : "0"}
      aria-label={on ? "Turn off the Auld Lang Syne music" : "Play Auld Lang Syne"}
      title={`${on ? "Music off" : "Music on"} · Auld Lang Syne, U.S. Marine Corps Band`}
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
        <span className="wt-eq" aria-hidden="true">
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
