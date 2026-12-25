/* Jingle Bells, written out by hand from the 1857 tune (free to use):
   sleigh bells to start, the verse, the chorus twice, a little bell
   run at the end. Piano style bass on 1 and 3, soft chords on 2 and 4. */

export const BEAT = 0.43; /* seconds per beat, a gentle trot */

export type Ev = {
  t: number; /* in beats from the top */
  v: "mel" | "glock" | "bass" | "comp" | "bell";
  f?: number[];
  d?: number; /* length in beats */
  g?: number; /* loudness 0..1 */
};

const STEP: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

export function hz(name: string) {
  const m = /^([A-G])(#?)(\d)$/.exec(name);
  if (!m) throw new Error(`bad note ${name}`);
  const midi = 12 * (Number(m[3]) + 1) + STEP[m[1]] + (m[2] ? 1 : 0);
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/* "E5 E5 E5:2 | ..." -> bars of [note, beats]; r is a rest */
export function bars(line: string): [string, number][][] {
  return line.split("|").map((b) =>
    b.trim().split(/\s+/).map((tok) => {
      const [n, len] = tok.split(":");
      return [n, len ? Number(len) : 1] as [string, number];
    }),
  );
}

export const VERSE = bars(
  "G4 E5 D5 C5 | G4:3 G4:.5 G4:.5 | G4 E5 D5 C5 | A4:4 | " +
  "A4 F5 E5 D5 | B4:4 | G5 G5 F5 D5 | E5:4 | " +
  "G4 E5 D5 C5 | G4:4 | G4 E5 D5 C5 | A4:3 A4 | " +
  "A4 F5 E5 D5 | G5 G5 G5 G5 | A5 G5 F5 D5 | C5:2 r:2",
);

export const CHORUS = bars(
  "E5 E5 E5:2 | E5 E5 E5:2 | E5 G5 C5:1.5 D5:.5 | E5:4 | " +
  "F5 F5 F5:1.5 F5:.5 | F5 E5 E5 E5:.5 E5:.5 | E5 D5 D5 E5 | D5:2 G5:2 | " +
  "E5 E5 E5:2 | E5 E5 E5:2 | E5 G5 C5:1.5 D5:.5 | E5:4 | " +
  "F5 F5 F5 F5 | F5 E5 E5 E5:.5 E5:.5 | G5 G5 F5 D5 | C5:4",
);

export const VERSE_CH = "C C C F F G G7 C C C C F F G G7 C".split(" ");
export const CHORUS_CH = "C C C C F C D7 G7 C C C C F C G7 C".split(" ");

const CH: Record<string, { root: string; fifth: string; tones: string[] }> = {
  C: { root: "C3", fifth: "G2", tones: ["C4", "E4", "G4"] },
  F: { root: "F2", fifth: "C3", tones: ["C4", "F4", "A4"] },
  G: { root: "G2", fifth: "D3", tones: ["B3", "D4", "G4"] },
  G7: { root: "G2", fifth: "D3", tones: ["B3", "D4", "F4"] },
  D7: { root: "D3", fifth: "A2", tones: ["A3", "C4", "F#4"] },
};

export function song() {
  const evs: Ev[] = [];

  const melody = (at: number, b: [string, number][][], v: Ev["v"], g: number, up = 1) => {
    let t = at;
    for (const bar of b)
      for (const [n, len] of bar) {
        if (n !== "r") evs.push({ t, v, f: [hz(n) * up], d: len, g });
        t += len;
      }
  };

  const backing = (at: number, chords: string[], g = 1) =>
    chords.forEach((name, i) => {
      const c = CH[name];
      const t = at + i * 4;
      evs.push({ t, v: "bass", f: [hz(c.root)], d: 1.7, g });
      evs.push({ t: t + 1, v: "comp", f: c.tones.map(hz), d: 0.6, g });
      evs.push({ t: t + 2, v: "bass", f: [hz(c.fifth)], d: 1.7, g });
      evs.push({ t: t + 3, v: "comp", f: c.tones.map(hz), d: 0.6, g });
    });

  /* a shake on every half beat, strongest on 2 and 4 */
  const bells = (at: number, nBars: number, g = 1, fade = 0) => {
    for (let k = 0; k < nBars * 8; k++) {
      const beat = (k / 2) % 4;
      const accent = beat === 1 || beat === 3 ? 1 : k % 2 === 0 ? 0.55 : 0.35;
      const ramp = fade > 0 ? 0.25 + 0.75 * (k / (nBars * 8)) : fade < 0 ? 1 - 0.8 * (k / (nBars * 8)) : 1;
      evs.push({ t: at + k / 2, v: "bell", g: g * accent * ramp });
    }
  };

  /* intro: bells come in, then the G chord leads into the verse */
  bells(0, 2, 1, 1);
  backing(4, ["G7"], 0.8);

  /* verse, quieter bells */
  melody(8, VERSE, "mel", 0.9);
  backing(8, VERSE_CH, 0.9);
  bells(8, 16, 0.55);

  /* chorus */
  melody(72, CHORUS, "mel", 1);
  backing(72, CHORUS_CH);
  bells(72, 16, 1);

  /* chorus again, a bell on top an octave up */
  melody(136, CHORUS, "mel", 1);
  melody(136, CHORUS, "glock", 0.55, 2);
  backing(136, CHORUS_CH);
  bells(136, 16, 1);

  /* ending: hold C, a run up on the bells */
  evs.push({ t: 200, v: "bass", f: [hz("C3")], d: 4, g: 1 });
  evs.push({ t: 200, v: "comp", f: ["C4", "E4", "G4", "C5"].map(hz), d: 3, g: 0.8 });
  ["C6", "E6", "G6", "C7"].forEach((n, i) => evs.push({ t: 200 + i * 0.5, v: "glock", f: [hz(n)], d: 2, g: 0.7 }));
  bells(200, 1, 0.8, -1);

  evs.sort((a, b) => a.t - b.t);
  return { evs, beats: 208 };
}

/* ---------- the sounds ---------- */

export function makeNoise(c: BaseAudioContext) {
  const b = c.createBuffer(1, c.sampleRate, c.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
}

/* a small warm room: decaying noise as the echo of the space */
export function makeRoom(c: BaseAudioContext, out: AudioNode) {
  const len = Math.floor(c.sampleRate * 2.2);
  const ir = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = ir.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.4);
  }
  const send = c.createBiquadFilter();
  send.type = "lowpass";
  send.frequency.value = 4800;
  const room = c.createConvolver();
  room.buffer = ir;
  const wet = c.createGain();
  wet.gain.value = 0.26;
  send.connect(room);
  room.connect(wet);
  wet.connect(out);
  return send;
}

function osc(c: BaseAudioContext, type: OscillatorType, f: number) {
  const o = c.createOscillator();
  o.type = type;
  o.frequency.value = f;
  return o;
}

export function voice(c: BaseAudioContext, dest: AudioNode, e: Ev, t: number, noise: AudioBuffer | null) {
  const g = e.g ?? 1;
  const len = (e.d ?? 1) * BEAT;

  if (e.v === "mel") {
    /* soft electric piano: one sine bending another, bright at the
       start and settling into a round tone, plus a little shine */
    const f = e.f![0];
    const car = osc(c, "sine", f);
    const mod = osc(c, "sine", f);
    const depth = c.createGain();
    depth.gain.setValueAtTime(f * 1.6, t);
    depth.gain.setTargetAtTime(f * 0.18, t, 0.12);
    mod.connect(depth);
    depth.connect(car.frequency);
    const env = c.createGain();
    const hold = Math.max(0.1, len * 0.9);
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(0.3 * g, t + 0.006);
    env.gain.setTargetAtTime(0.11 * g, t + 0.006, 0.28);
    env.gain.setTargetAtTime(0, t + hold, 0.09);
    car.connect(env);
    const shine = osc(c, "sine", f * 2);
    const se = c.createGain();
    se.gain.setValueAtTime(0, t);
    se.gain.linearRampToValueAtTime(0.06 * g, t + 0.004);
    se.gain.setTargetAtTime(0, t + 0.004, 0.1);
    shine.connect(se);
    env.connect(dest);
    se.connect(dest);
    const end = t + hold + 0.6;
    [car, mod, shine].forEach((o) => {
      o.start(t);
      o.stop(end);
    });
    return;
  }

  if (e.v === "glock") {
    const f = e.f![0];
    const a = osc(c, "sine", f);
    const b = osc(c, "sine", f * 2.76); /* the clink of a metal bar */
    const ea = c.createGain();
    const eb = c.createGain();
    ea.gain.setValueAtTime(0, t);
    ea.gain.linearRampToValueAtTime(0.14 * g, t + 0.003);
    ea.gain.setTargetAtTime(0, t + 0.003, 0.32);
    eb.gain.setValueAtTime(0, t);
    eb.gain.linearRampToValueAtTime(0.035 * g, t + 0.002);
    eb.gain.setTargetAtTime(0, t + 0.002, 0.05);
    a.connect(ea);
    b.connect(eb);
    ea.connect(dest);
    eb.connect(dest);
    [a, b].forEach((o) => {
      o.start(t);
      o.stop(t + 1.8);
    });
    return;
  }

  if (e.v === "bass") {
    const f = e.f![0];
    const a = osc(c, "sine", f);
    const b = osc(c, "triangle", f);
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 650;
    const env = c.createGain();
    const hold = Math.max(0.1, len * 0.85);
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(0.19 * g, t + 0.008);
    env.gain.setTargetAtTime(0.08 * g, t + 0.008, 0.22);
    env.gain.setTargetAtTime(0, t + hold, 0.08);
    a.connect(env);
    b.connect(lp);
    lp.connect(env);
    env.connect(dest);
    [a, b].forEach((o) => {
      o.start(t);
      o.stop(t + hold + 0.5);
    });
    return;
  }

  if (e.v === "comp") {
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 2000;
    const env = c.createGain();
    const hold = Math.max(0.08, len * 0.8);
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(0.07 * g, t + 0.006);
    env.gain.setTargetAtTime(0.028 * g, t + 0.006, 0.12);
    env.gain.setTargetAtTime(0, t + hold, 0.07);
    lp.connect(env);
    env.connect(dest);
    for (const f of e.f!) {
      const o = osc(c, "triangle", f);
      o.connect(lp);
      o.start(t);
      o.stop(t + hold + 0.4);
    }
    return;
  }

  if (e.v === "bell" && noise) {
    /* sleigh bells: three tiny hits close together, like a shake */
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 7200;
    bp.Q.value = 1.1;
    const hp = c.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 4200;
    bp.connect(hp);
    hp.connect(dest);
    for (let k = 0; k < 3; k++) {
      const at = t + k * 0.013 + Math.random() * 0.004;
      const s = c.createBufferSource();
      s.buffer = noise;
      const env = c.createGain();
      env.gain.setValueAtTime(0, at);
      env.gain.linearRampToValueAtTime(0.28 * g * (1 - k * 0.28), at + 0.002);
      env.gain.setTargetAtTime(0, at + 0.002, 0.022);
      s.connect(env);
      env.connect(bp);
      s.start(at, Math.random() * 0.8, 0.14);
    }
    for (let k = 0; k < 2; k++) {
      const o = osc(c, "sine", 5200 + Math.random() * 3600);
      const env = c.createGain();
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(0.03 * g, t + 0.002);
      env.gain.setTargetAtTime(0, t + 0.002, 0.045);
      o.connect(env);
      env.connect(dest);
      o.start(t);
      o.stop(t + 0.3);
    }
  }
}
