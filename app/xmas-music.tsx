"use client";

/* Sound for the Red Friday panel. Nothing plays until someone taps:
   the carols button, or the dead bulb. All notes are made here with Web
   Audio, no files. The tunes are old carols, free to use. */

import { useEffect, useState } from "react";

const N: Record<string, number> = {
  G4: 392, A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25,
  F5: 698.46, G5: 783.99, C6: 1046.5, E6: 1318.51, G6: 1567.98, C7: 2093,
};

/* [note, beats] */
type Tune = { name: string; beat: number; notes: [string, number][]; bells?: boolean };

const JINGLE: [string, number][] = [
  ["E5", 1], ["E5", 1], ["E5", 2], ["E5", 1], ["E5", 1], ["E5", 2],
  ["E5", 1], ["G5", 1], ["C5", 1.5], ["D5", 0.5], ["E5", 4],
  ["F5", 1], ["F5", 1], ["F5", 1.5], ["F5", 0.5], ["F5", 1], ["E5", 1], ["E5", 1], ["E5", 0.5], ["E5", 0.5],
  ["E5", 1], ["D5", 1], ["D5", 1], ["E5", 1], ["D5", 2], ["G5", 2],
  ["E5", 1], ["E5", 1], ["E5", 2], ["E5", 1], ["E5", 1], ["E5", 2],
  ["E5", 1], ["G5", 1], ["C5", 1.5], ["D5", 0.5], ["E5", 4],
  ["F5", 1], ["F5", 1], ["F5", 1], ["F5", 1], ["F5", 1], ["E5", 1], ["E5", 1], ["E5", 0.5], ["E5", 0.5],
  ["G5", 1], ["G5", 1], ["F5", 1], ["D5", 1], ["C5", 4],
];

const DECK_LINE: [string, number][] = [
  ["G5", 1.5], ["F5", 0.5], ["E5", 1], ["D5", 1], ["C5", 1], ["D5", 1], ["E5", 1], ["C5", 1],
  ["D5", 0.5], ["E5", 0.5], ["F5", 0.5], ["D5", 0.5], ["E5", 1.5], ["D5", 0.5], ["C5", 1], ["B4", 1], ["C5", 2],
];

const WISH: [string, number][] = [
  ["G4", 1], ["C5", 1], ["C5", 0.5], ["D5", 0.5], ["C5", 0.5], ["B4", 0.5], ["A4", 1], ["A4", 1],
  ["A4", 1], ["D5", 1], ["D5", 0.5], ["E5", 0.5], ["D5", 0.5], ["C5", 0.5], ["B4", 1], ["G4", 1],
  ["G4", 1], ["E5", 1], ["E5", 0.5], ["F5", 0.5], ["E5", 0.5], ["D5", 0.5], ["C5", 1], ["A4", 1],
  ["G4", 0.5], ["G4", 0.5], ["A4", 1], ["D5", 1], ["B4", 1], ["C5", 3],
];

const TUNES: Tune[] = [
  { name: "Jingle Bells", beat: 0.36, notes: JINGLE, bells: true },
  { name: "Deck the Halls", beat: 0.4, notes: [...DECK_LINE, ...DECK_LINE] },
  { name: "We Wish You a Merry Christmas", beat: 0.42, notes: WISH },
];

let ctx: AudioContext | null = null;
let out: GainNode | null = null;
let noise: AudioBuffer | null = null;

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new AC();
    out = ctx.createGain();
    out.gain.value = 0.2;
    /* a short echo so it sounds like a music box in a room */
    const echo = ctx.createDelay();
    echo.delayTime.value = 0.19;
    const fb = ctx.createGain();
    fb.gain.value = 0.28;
    out.connect(ctx.destination);
    out.connect(echo);
    echo.connect(fb);
    fb.connect(echo);
    fb.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate * 0.2, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

/* one plucked music box note: a sine with two quiet overtones */
function pluck(bus: AudioNode, f: number, t: number, len = 1.4, vol = 1) {
  const c = audio();
  [[1, 1], [2, 0.22], [4.2, 0.06]].forEach(([m, g]) => {
    const o = c.createOscillator();
    const e = c.createGain();
    o.type = "sine";
    o.frequency.value = f * m;
    e.gain.setValueAtTime(0, t);
    e.gain.linearRampToValueAtTime(g * vol, t + 0.004);
    e.gain.exponentialRampToValueAtTime(0.0001, t + len / m);
    o.connect(e);
    e.connect(bus);
    o.start(t);
    o.stop(t + len / m + 0.05);
  });
}

/* a soft shake of sleigh bells */
function jingle(bus: AudioNode, t: number, vol = 0.12) {
  const c = audio();
  if (!noise) return;
  const s = c.createBufferSource();
  s.buffer = noise;
  const hp = c.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 6500;
  const e = c.createGain();
  e.gain.setValueAtTime(0, t);
  e.gain.linearRampToValueAtTime(vol, t + 0.005);
  e.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
  s.connect(hp);
  hp.connect(e);
  e.connect(bus);
  s.start(t);
  s.stop(t + 0.12);
}

/* fixed bulb: bells, a quick run up and one held chord */
export function playChime() {
  try {
    const c = audio();
    const bus = c.createGain();
    bus.gain.value = 0.9;
    bus.connect(out!);
    const t = c.currentTime + 0.03;
    [0, 0.07, 0.14, 0.21].forEach((d) => jingle(bus, t + d, 0.1));
    ["C6", "E6", "G6", "C7"].forEach((n, i) => pluck(bus, N[n], t + i * 0.09, 1.2, 0.8));
    ["C6", "E6", "G6"].forEach((n) => pluck(bus, N[n], t + 0.5, 2.6, 0.55));
  } catch {
    /* no audio on this browser, the lights still work */
  }
}

let bus: GainNode | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;

function playTune(i: number, onTune: (name: string) => void) {
  const c = audio();
  const tune = TUNES[i % TUNES.length];
  onTune(tune.name);
  let t = c.currentTime + 0.1;
  for (const [n, b] of tune.notes) {
    pluck(bus!, N[n], t, Math.min(1.6, b * tune.beat * 2.2));
    t += b * tune.beat;
  }
  if (tune.bells) {
    for (let x = c.currentTime + 0.1; x < t; x += tune.beat) jingle(bus!, x, 0.05);
  }
  timer = setTimeout(() => playTune(i + 1, onTune), (t - c.currentTime + 1.6) * 1000);
}

function stopAll() {
  if (timer) clearTimeout(timer);
  timer = null;
  if (bus && ctx) {
    const b = bus;
    b.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
    setTimeout(() => b.disconnect(), 400);
  }
  bus = null;
}

function startAll(from: number, onTune: (name: string) => void) {
  const c = audio();
  stopAll();
  bus = c.createGain();
  bus.connect(out!);
  playTune(from, onTune);
}

export function CarolsButton() {
  const [on, setOn] = useState(false);
  const [tune, setTune] = useState("");

  useEffect(() => {
    if (!on) return;
    /* stop when the tab is hidden, pick up again when it's back */
    const vis = () => (document.hidden ? stopAll() : startAll(0, setTune));
    document.addEventListener("visibilitychange", vis);
    return () => {
      document.removeEventListener("visibilitychange", vis);
      stopAll();
    };
  }, [on]);

  return (
    <button
      type="button"
      className={on ? "xm-music is-on" : "xm-music"}
      aria-pressed={on}
      data-ev="sale_music"
      onClick={() => {
        if (on) {
          setOn(false);
          setTune("");
        } else {
          startAll(0, setTune);
          setOn(true);
        }
      }}
    >
      <span className="xm-eq" aria-hidden="true">
        <i /><i /><i />
      </span>
      <span>{on ? "Pause carols" : "Play carols"}</span>
      {on && tune ? <small>{tune}</small> : null}
    </button>
  );
}
