/**
 * Hand drawn doodles for the "work with me" and guides sections.
 *
 * Plain SVG, no JS. Ink is var(--ink) so they follow the theme, the coloured
 * wash sits a few px off the outline like a two colour print that slipped,
 * and #dd-rough (in DoodleDefs, mounted once in the layout) wobbles the lines
 * so they read as drawn by hand. Each one is its own scene on purpose. Moving
 * parts only move under prefers-reduced-motion: no-preference (globals.css).
 */

const VB = "0 0 240 160";

/* mounted once per page, from the layout */
export function DoodleDefs() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: "absolute" }}>
      <defs>
        <filter id="dd-rough" x="-4%" y="-4%" width="108%" height="108%">
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="3" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="dd-rough-b" x="-4%" y="-4%" width="108%" height="108%">
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="11" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  );
}

/* 01 cloud: a push goes up a dashed line into a cloud of pods, the helm wheel turns */
export function DoodleCloud() {
  const cloud =
    "M60 114 C36 114 28 90 46 80 C42 58 68 48 82 60 C90 36 126 32 138 54 C154 42 180 52 178 72 C200 72 206 104 182 114 Z";
  return (
    <svg viewBox={VB} className="dd dd-cloud" aria-hidden="true">
      <path d={cloud} className="wash" transform="translate(6 5)" />
      <g className="ink">
        <path d={cloud} />
        {[78, 106, 134].map((x, i) => (
          <rect key={x} x={x} y="80" width="20" height="20" rx="5" className={`pod pod-${i}`} />
        ))}
        <path d="M84 90 h8 M112 90 h8 M140 90 h8" />
        <g className="wheel">
          <circle cx="204" cy="34" r="9" />
          {[0, 60, 120, 180, 240, 300].map((a) => {
            const r = (a * Math.PI) / 180;
            return (
              <g key={a}>
                <line x1={204 + Math.cos(r) * 9} y1={34 + Math.sin(r) * 9} x2={204 + Math.cos(r) * 17} y2={34 + Math.sin(r) * 17} />
                <circle cx={204 + Math.cos(r) * 19.5} cy={34 + Math.sin(r) * 19.5} r="2.5" />
              </g>
            );
          })}
        </g>
        <circle cx="20" cy="150" r="4" />
        <circle cx="20" cy="126" r="4" />
        <path d="M20 146 V130" />
        <path d="M20 140 C34 140 34 128 40 122" />
      </g>
      <path d="M42 120 C48 116 52 116 56 112" className="flow" />
      <text x="58" y="146" className="hand">git push, and it&apos;s live</text>
    </svg>
  );
}

/* 02 phone: one app, a notification pops, two store tags hang off the side */
export function DoodlePhone() {
  return (
    <svg viewBox={VB} className="dd dd-phone" aria-hidden="true">
      <g className="float">
        <rect x="88" y="16" width="76" height="126" rx="14" className="wash" transform="rotate(-6 126 79)" />
        <g className="ink" transform="rotate(-6 126 79)">
          <rect x="84" y="12" width="76" height="126" rx="14" />
          <path d="M112 22 h20" />
          <rect x="96" y="38" width="22" height="22" rx="6" />
          <rect x="126" y="38" width="22" height="22" rx="6" />
          <rect x="96" y="68" width="22" height="22" rx="6" />
          <rect x="126" y="68" width="22" height="22" rx="6" />
          <path d="M98 104 h48 M98 114 h30" />
          <path d="M112 128 h20" />
        </g>
      </g>
      <g className="notif">
        <rect x="150" y="26" width="80" height="28" rx="14" className="wash" />
        <g className="ink">
          <rect x="146" y="22" width="80" height="28" rx="14" />
          <circle cx="161" cy="36" r="5" />
          <path d="M172 32 h42 M172 41 h28" />
        </g>
      </g>
      <g className="ink">
        <path d="M84 100 C70 100 66 96 62 92" />
        <path d="M84 116 C72 118 70 122 68 126" />
        <rect x="8" y="80" width="56" height="22" rx="11" />
        <rect x="4" y="116" width="66" height="22" rx="11" />
      </g>
      <text x="22" y="96" className="hand sm">Play</text>
      <text x="12" y="132" className="hand sm">App Store</text>
      <text x="170" y="148" className="hand">both stores</text>
    </svg>
  );
}

/* 03 SaaS: a dashboard, the line goes up, the plan toggle flips to yearly */
export function DoodleSaas() {
  return (
    <svg viewBox={VB} className="dd dd-saas" aria-hidden="true">
      <rect x="24" y="20" width="200" height="116" rx="10" className="wash" />
      <g className="ink">
        <rect x="18" y="14" width="200" height="116" rx="10" />
        <path d="M18 32 H218" />
        <circle cx="30" cy="23" r="2.6" />
        <circle cx="40" cy="23" r="2.6" />
        <circle cx="50" cy="23" r="2.6" />
        <path d="M58 32 V130" />
        <path d="M27 46 h22 M27 58 h18 M27 70 h22 M27 82 h14" />
        <path d="M70 118 H208" />
        <rect x="150" y="40" width="54" height="20" rx="10" />
        <g className="knob">
          <circle cx="161" cy="50" r="6.5" className="knob-dot" />
        </g>
        <path d="M128 52 v17 l5 -5 l4 9 l4 -2 l-4 -9 h7 z" className="cursor" />
      </g>
      <path
        d="M74 112 L98 100 L122 104 L146 86 L170 80 L198 58"
        pathLength={1}
        className="ink-tint chartline"
      />
      <circle cx="198" cy="58" r="4" className="dot" />
      <text x="72" y="154" className="hand">signup, then the paid plan</text>
    </svg>
  );
}

/* 04 API: a plug, a socket, requests crossing the gap */
export function DoodleApi() {
  return (
    <svg viewBox={VB} className="dd dd-api" aria-hidden="true">
      <rect x="27" y="63" width="46" height="36" rx="8" className="wash" />
      <rect x="165" y="59" width="50" height="44" rx="8" className="wash" />
      <g className="ink">
        <rect x="22" y="58" width="46" height="36" rx="8" />
        <path d="M68 68 h14 M68 84 h14" />
        <path d="M22 76 C10 76 8 90 2 104" />
        <rect x="160" y="54" width="50" height="44" rx="8" />
        <path d="M168 66 v8 M168 80 v8" />
        <path d="M210 76 C224 76 228 62 238 56" />
      </g>
      {[0, 1, 2].map((i) => (
        <rect key={i} x={88 + i * 24} y="72" width="14" height="8" rx="3" className={`pkt pkt-${i}`} />
      ))}
      <text x="100" y="48" className="hand lg">{"{ }"}</text>
      <text x="92" y="128" className="hand">200 OK</text>
      <text x="40" y="152" className="hand sm muted">auth, rate limits, jobs off the request</text>
    </svg>
  );
}

/* 05 AI: a card under a viewfinder, the scan line reads it, the bubble answers */
export function DoodleAi() {
  return (
    <svg viewBox={VB} className="dd dd-ai" aria-hidden="true">
      <rect x="42" y="40" width="116" height="76" rx="8" className="wash" transform="rotate(-4 100 78)" />
      <g className="ink" transform="rotate(-4 100 78)">
        <rect x="38" y="36" width="116" height="76" rx="8" />
        <circle cx="60" cy="60" r="10" />
        <path d="M78 56 h62 M78 66 h46 M50 86 h90 M50 98 h66" />
      </g>
      <g className="vf">
        <path d="M24 38 V24 H38 M154 24 H168 V38 M168 112 V126 H154 M38 126 H24 V112" />
      </g>
      <path d="M28 30 H164" className="scan" />
      <path d="M172 84 h52 a8 8 0 0 1 8 8 v24 a8 8 0 0 1 -8 8 h-40 l-10 9 v-9 h-2 a8 8 0 0 1 -8 -8 v-24 a8 8 0 0 1 8 -8 z" className="wash" transform="translate(4 4)" />
      <path d="M172 84 h52 a8 8 0 0 1 8 8 v24 a8 8 0 0 1 -8 8 h-40 l-10 9 v-9 h-2 a8 8 0 0 1 -8 -8 v-24 a8 8 0 0 1 8 -8 z" className="ink" />
      <text x="174" y="102" className="hand sm">name ✓</text>
      <text x="174" y="118" className="hand sm">phone ✓</text>
      <text x="22" y="152" className="hand">reads it from a photo</text>
    </svg>
  );
}

/* 06 audit: a cloud bill as a receipt, one line struck, the total circled */
function zigzag(x0: number, x1: number, y: number, teeth: number) {
  const w = (x1 - x0) / teeth;
  let d = "";
  for (let i = 0; i < teeth; i++) {
    d += ` L${(x1 - w * (i + 0.5)).toFixed(1)} ${y + 6} L${(x1 - w * (i + 1)).toFixed(1)} ${y}`;
  }
  return d;
}
export function DoodleAudit() {
  const receipt = `M56 14 H150 V126${zigzag(56, 150, 126, 9)} Z`;
  return (
    <svg viewBox={VB} className="dd dd-audit" aria-hidden="true">
      <path d={receipt} className="wash" transform="translate(5 4)" />
      <g className="ink">
        <path d={receipt} />
        <path d="M66 30 h40 M126 30 h14" />
        <path d="M66 44 h48 M126 44 h14" />
        <path d="M66 58 h34 M126 58 h14" />
        <path d="M66 72 h44 M126 72 h14" />
        <path d="M66 86 h30 M126 86 h14" />
        <path d="M62 98 H144" strokeDasharray="3 4" />
        <path d="M66 110 h24 M124 110 h18" />
      </g>
      <path d="M62 58 L146 59" className="ink-tint strike" pathLength={1} />
      <ellipse cx="133" cy="110" rx="17" ry="10" className="ink-tint circ" pathLength={1} />
      <g className="mag">
        <g className="ink">
          <circle cx="186" cy="52" r="20" />
          <path d="M200 66 L220 88" strokeWidth="5" />
        </g>
      </g>
      <path d="M176 124 C166 124 158 120 154 114" className="ink" />
      <path d="M154 114 l1 7 M154 114 l7 1" className="ink" />
      <text x="164" y="140" className="hand">fix this first</text>
    </svg>
  );
}

/* a loose hand drawn arrow with a note, for pointing at things */
export function DoodleNote({ children }: { children: React.ReactNode }) {
  return (
    <span className="dd-note" aria-hidden="true">
      <span className="dd-note-t">{children}</span>
      <svg viewBox="0 0 90 60" className="dd dd-arrow">
        <path d="M8 6 C14 34 40 50 78 46" className="ink" />
        <path d="M78 46 l-10 -8 M78 46 l-11 6" className="ink" />
      </svg>
    </span>
  );
}

/* A handwritten note with a loose arrow. dir says where the arrow points.
   Used to mark up the existing figures the way you would with a pen. */
const ARROWS: Record<string, [string, string]> = {
  "down-left": ["M52 4 C48 20 32 30 10 33", "M10 33 l9 -7 M10 33 l11 3"],
  down: ["M22 2 C30 12 30 24 22 36", "M22 36 l-7 -6 M22 36 l8 -4"],
  right: ["M4 22 C18 8 38 30 56 16", "M56 16 l-10 -2 M56 16 l-4 9"],
};
export function HandNote({
  children,
  dir = "down",
  className = "",
}: {
  children: React.ReactNode;
  dir?: "down-left" | "down" | "right";
  className?: string;
}) {
  const [shaft, head] = ARROWS[dir];
  return (
    <span className={`hn hn-${dir} ${className}`} aria-hidden="true">
      <span className="hn-t">{children}</span>
      <svg viewBox="0 0 60 40" className="hn-a">
        <path d={shaft} />
        <path d={head} />
      </svg>
    </span>
  );
}

/* die cut stickers for the stat cards, one drawing per number */
export function StatSticker({ k }: { k: number }) {
  return (
    <span className={`stk stk-${k}`} aria-hidden="true">
      <svg viewBox="0 0 48 48">
        {k === 0 && (
          <g>
            <path d="M6 38 L16 30 L22 33 L32 20 L42 10" className="stk-ink" />
            <path d="M42 10 l-8 1 M42 10 l-1 8" className="stk-ink" />
            <circle cx="16" cy="30" r="2.6" className="stk-dot" />
            <circle cx="32" cy="20" r="2.6" className="stk-dot" />
          </g>
        )}
        {k === 1 && (
          <g>
            {[[12, 22], [24, 17], [36, 22]].map(([x, y], i) => (
              <g key={i}>
                <circle cx={x} cy={y} r="5" className={i === 1 ? "stk-fill" : "stk-ink"} />
                <path d={`M${x - 8} ${y + 18} C${x - 8} ${y + 9} ${x + 8} ${y + 9} ${x + 8} ${y + 18}`} className="stk-ink" />
              </g>
            ))}
          </g>
        )}
        {k === 2 && (
          <g>
            <path d="M8 24 H40" className="stk-ink" />
            <path d="M40 24 l-6 -4 M40 24 l-6 4" className="stk-ink" />
            {[8, 18, 28].map((x) => (
              <rect key={x} x={x - 3} y="19" width="8" height="10" rx="2" className="stk-fill" />
            ))}
            <path d="M36 14 C30 5 16 5 10 13" className="stk-ink" />
            <path d="M10 13 l1 -7 M10 13 l7 0" className="stk-ink" />
          </g>
        )}
        {k === 3 && (
          <g>
            <rect x="5" y="12" width="12" height="22" rx="3" className="stk-ink" />
            <rect x="20" y="10" width="12" height="22" rx="3" className="stk-fill" />
            <rect x="34" y="18" width="10" height="14" rx="1.5" className="stk-ink" />
            <path d="M32 36 H46" className="stk-ink" />
          </g>
        )}
      </svg>
    </span>
  );
}

/* a circle drawn in one pass around a numeral, never quite closed */
export function RoughNum({ n, tilt }: { n: number; tilt: number }) {
  return (
    <span className="rnum" aria-hidden="true">
      <svg viewBox="0 0 44 44" style={{ rotate: `${tilt}deg` }}>
        <path d="M23 5 C34 5 40 13 39 23 C38 34 30 40 20 39 C10 38 4 30 5 20 C6 11 14 5 26 7" />
      </svg>
      <span>{n}</span>
    </span>
  );
}
