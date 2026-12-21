/* Hand drawn scenes for the home page doors, the /learn courses and the
   /checkup questions. Same ink and wash system as doodles.tsx: the ink wobbles
   through #dd-rough, the wash sits a few px off like a slipped print, colour
   comes from --tint on the parent. Nothing here moves unless the user allows
   motion (globals.css, "scene art"). */

const VB = "0 0 240 160";

/* ---------- doors on the home page ---------- */

/* a small shop with its awning, the window shows a heartbeat: the business is the app */
export function DoorShop() {
  return (
    <svg viewBox={VB} className="dd sa sa-shop" aria-hidden="true">
      <rect x="58" y="62" width="128" height="80" rx="4" className="wash" transform="translate(6 5)" />
      <g className="ink">
        <rect x="58" y="62" width="128" height="80" rx="4" />
        <path d="M50 62 L62 36 H182 L194 62" />
        <path d="M50 62 q12 14 24 0 q12 14 24 0 q12 14 24 0 q12 14 24 0 q12 14 24 0 q12 14 24 0" />
        <path d="M86 36 L80 62 M110 36 L106 62 M134 36 L134 62 M158 36 L162 62" />
        <rect x="70" y="84" width="60" height="38" rx="3" />
        <rect x="142" y="84" width="32" height="58" rx="2" />
        <circle cx="166" cy="114" r="1.6" />
        <path d="M34 142 H210" />
      </g>
      <path d="M74 104 h12 l5 -10 l7 20 l6 -14 l4 4 h22" className="ink-tint sa-beat" />
      <g className="sa-sign">
        <path d="M110 18 v10" className="ink" />
        <rect x="88" y="4" width="44" height="18" rx="4" className="wash" />
        <text x="110" y="18" textAnchor="middle" className="hand sm">open</text>
      </g>
    </svg>
  );
}

/* books with a sprout on top and a level up arrow: starting from zero is fine */
export function DoorLearn() {
  return (
    <svg viewBox={VB} className="dd sa sa-learn" aria-hidden="true">
      <rect x="62" y="112" width="104" height="22" rx="3" className="wash" transform="translate(5 4)" />
      <rect x="72" y="92" width="90" height="20" rx="3" className="wash" transform="translate(5 4)" />
      <g className="ink">
        <rect x="62" y="112" width="104" height="22" rx="3" />
        <path d="M72 112 v22 M154 118 h-30" />
        <rect x="72" y="92" width="90" height="20" rx="3" />
        <path d="M150 92 v20 M84 102 h40" />
        <rect x="80" y="72" width="74" height="20" rx="3" />
        <path d="M90 72 v20" />
        <path d="M30 140 H210" />
      </g>
      <g className="sa-sprout">
        <path d="M117 72 C117 60 117 52 117 44" className="ink" />
        <path d="M117 56 C104 56 98 46 100 38 C110 38 117 46 117 56 Z" className="ink-tint" />
        <path d="M117 48 C128 48 136 40 134 30 C124 30 117 38 117 48 Z" className="ink-tint" />
      </g>
      <g className="sa-up">
        <path d="M196 96 V44 M184 56 L196 44 L208 56" className="ink-tint" />
        <text x="196" y="116" textAnchor="middle" className="hand sm">+20 xp</text>
      </g>
    </svg>
  );
}

/* a phone buzzing on the nightstand at 02:44, with the coffee already made */
export function DoorOncall() {
  return (
    <svg viewBox={VB} className="dd sa sa-oncall" aria-hidden="true">
      <rect x="82" y="44" width="56" height="92" rx="10" className="wash" transform="translate(6 5)" />
      <g className="ink">
        <path d="M200 22 a16 16 0 1 0 14 24 a13 13 0 0 1 -14 -24 Z" />
        <path d="M168 20 v6 M165 23 h6 M222 64 v5 M219.5 66.5 h5" />
      </g>
      <g className="sa-buzz">
        <g className="ink">
          <rect x="82" y="44" width="56" height="92" rx="10" />
          <path d="M102 52 h16" />
        </g>
        <rect x="90" y="66" width="40" height="24" rx="5" className="wash" />
        <path d="M95 74 h30 M95 82 h20" className="ink-tint" />
        <text x="110" y="116" textAnchor="middle" className="hand sm">02:44</text>
        <path d="M70 70 q-8 10 0 20 M60 64 q-12 16 0 32 M150 70 q8 10 0 20 M160 64 q12 16 0 32" className="ink-tint sa-waves" />
      </g>
      <g className="ink">
        <path d="M22 108 h34 v22 a10 10 0 0 1 -10 10 h-14 a10 10 0 0 1 -10 -10 Z" />
        <path d="M56 114 h5 a6 6 0 0 1 0 12 h-5" />
        <path d="M30 98 q-4 -6 0 -12 M40 98 q-4 -6 0 -12" className="sa-steam" />
        <path d="M14 140 H226" />
      </g>
    </svg>
  );
}

/* an ID badge on a lanyard getting its approved stamp */
export function DoorHire() {
  return (
    <svg viewBox={VB} className="dd sa sa-hire" aria-hidden="true">
      <rect x="74" y="54" width="92" height="88" rx="8" className="wash" transform="translate(6 5)" />
      <g className="ink">
        <path d="M92 54 L112 8 M148 54 L128 8" />
        <rect x="74" y="54" width="92" height="88" rx="8" />
        <rect x="108" y="46" width="24" height="12" rx="3" />
        <circle cx="120" cy="84" r="12" />
        <path d="M100 116 c4 -10 12 -14 20 -14 s16 4 20 14" />
        <path d="M96 128 h48" />
      </g>
      <g className="sa-stamp">
        <circle cx="178" cy="112" r="22" className="ink-tint" />
        <path d="M167 112 l8 8 l14 -16" className="ink-tint" />
      </g>
      <text x="44" y="70" textAnchor="middle" className="hand sm">day one</text>
      <path d="M44 78 C46 92 56 100 68 102" className="flow" />
    </svg>
  );
}

/* ---------- one scene per course on /learn ---------- */

/* a ship wheel, three pods, one of them crashing and coming back */
function TrackK8s() {
  return (
    <svg viewBox={VB} className="dd sa sa-k8s" aria-hidden="true">
      <g className="ink">
        <g className="wheel">
          <circle cx="60" cy="70" r="16" />
          {[0, 60, 120, 180, 240, 300].map((a) => {
            const r = (a * Math.PI) / 180;
            return (
              <g key={a}>
                <line x1={60 + Math.cos(r) * 16} y1={70 + Math.sin(r) * 16} x2={60 + Math.cos(r) * 30} y2={70 + Math.sin(r) * 30} />
                <circle cx={60 + Math.cos(r) * 34} cy={70 + Math.sin(r) * 34} r="3.5" />
              </g>
            );
          })}
        </g>
        <rect x="120" y="44" width="30" height="30" rx="7" />
        <rect x="160" y="44" width="30" height="30" rx="7" />
        <path d="M200 130 a24 24 0 1 1 18 -10" />
        <path d="M218 128 l0 -10 l-10 2" />
      </g>
      <rect x="120" y="44" width="30" height="30" rx="7" className="pod" />
      <rect x="160" y="44" width="30" height="30" rx="7" className="pod pod-1" />
      <g className="sa-crash">
        <rect x="186" y="94" width="30" height="30" rx="7" className="ink" />
        <path d="M194 102 l14 14 M208 102 l-14 14" className="ink-tint" />
      </g>
      <text x="120" y="112" className="hand sm">restarts: 14</text>
    </svg>
  );
}

/* stacked containers on a crane hook, the top one is far too heavy */
function TrackContainers() {
  return (
    <svg viewBox={VB} className="dd sa sa-box" aria-hidden="true">
      <rect x="70" y="104" width="100" height="32" rx="3" className="wash" transform="translate(5 4)" />
      <g className="ink">
        <path d="M60 10 H200 M176 10 V30" />
        <path d="M176 30 c-8 0 -8 10 0 10 c6 0 6 -6 2 -8" />
        <rect x="70" y="104" width="100" height="32" rx="3" />
        <path d="M86 104 v32 M102 104 v32 M118 104 v32 M134 104 v32 M150 104 v32" />
        <rect x="84" y="72" width="72" height="32" rx="3" />
        <path d="M100 72 v32 M116 72 v32 M132 72 v32" />
        <path d="M40 140 H200" />
      </g>
      <g className="sa-swing">
        <path d="M178 40 L162 52 M178 40 L194 52" className="ink" />
        <rect x="150" y="52" width="56" height="26" rx="3" className="wash" />
        <rect x="150" y="52" width="56" height="26" rx="3" className="ink" />
        <text x="178" y="70" textAnchor="middle" className="hand sm">1.88 GB</text>
      </g>
    </svg>
  );
}

/* a phone, a key on a ring and a shield: releases live or die on the key */
function TrackStores() {
  return (
    <svg viewBox={VB} className="dd sa sa-store" aria-hidden="true">
      <rect x="58" y="20" width="62" height="118" rx="12" className="wash" transform="translate(6 5)" />
      <g className="ink">
        <rect x="58" y="20" width="62" height="118" rx="12" />
        <path d="M80 28 h18" />
        <rect x="70" y="44" width="16" height="16" rx="4" />
        <rect x="92" y="44" width="16" height="16" rx="4" />
        <rect x="70" y="66" width="16" height="16" rx="4" />
        <path d="M82 126 h14" />
      </g>
      <g className="sa-key">
        <circle cx="160" cy="58" r="14" className="ink" />
        <circle cx="160" cy="58" r="5" className="ink" />
        <path d="M174 58 H212 M200 58 v10 M210 58 v7" className="ink-tint" />
      </g>
      <path d="M170 94 l24 -9 l24 9 v18 c0 16 -11 25 -24 30 c-13 -5 -24 -14 -24 -30 Z" className="wash" />
      <path d="M170 94 l24 -9 l24 9 v18 c0 16 -11 25 -24 30 c-13 -5 -24 -14 -24 -30 Z" className="ink" />
      <path d="M184 112 l7 7 l13 -14" className="ink-tint sa-tick" />
    </svg>
  );
}

/* the alarm bell that rings too often, with a graph that only one line matters on */
function TrackSre() {
  return (
    <svg viewBox={VB} className="dd sa sa-sre" aria-hidden="true">
      <g className="sa-bell">
        <path d="M58 104 c0 -10 6 -14 6 -36 a22 22 0 0 1 44 0 c0 22 6 26 6 36 Z" className="wash" transform="translate(5 4)" />
        <path d="M58 104 c0 -10 6 -14 6 -36 a22 22 0 0 1 44 0 c0 22 6 26 6 36 Z" className="ink" />
        <path d="M78 112 a8 8 0 0 0 16 0 M86 34 v12" className="ink" />
        <path d="M38 58 q-8 14 0 28 M134 58 q8 14 0 28" className="ink-tint sa-waves" />
      </g>
      <g className="ink">
        <path d="M150 40 V132 H226" />
        <path d="M154 120 l12 -6 l10 4 l12 -10 l10 2 l12 -8 l12 2" />
      </g>
      <path d="M154 100 l12 -20 l10 26 l12 -44 l10 34 l12 -20 l12 4" className="ink-tint" />
      <text x="188" y="30" textAnchor="middle" className="hand sm">which one?</text>
    </svg>
  );
}

/* a cloud with a bill printing out of it, the meter only goes one way */
function TrackCloud() {
  const cloud = "M52 84 C30 84 26 60 44 54 C42 34 68 26 80 40 C88 20 122 18 130 40 C146 30 168 42 162 60 C182 60 186 84 166 84 Z";
  return (
    <svg viewBox={VB} className="dd sa sa-cost" aria-hidden="true">
      <path d={cloud} className="wash" transform="translate(6 5)" />
      <path d={cloud} className="ink" />
      <g className="sa-bill">
        <path d="M84 84 V140 l8 -5 l8 5 l8 -5 l8 5 l8 -5 l8 5 V84" className="ink" />
        <path d="M94 98 h30 M94 108 h22" className="ink" />
        <text x="110" y="128" textAnchor="middle" className="hand sm">₹ ↑</text>
      </g>
      <g className="ink">
        <path d="M188 132 a26 26 0 0 1 48 0" />
        <path d="M212 132 L226 112" className="sa-needle" />
      </g>
      <text x="212" y="100" textAnchor="middle" className="hand sm">bill</text>
    </svg>
  );
}

const TRACK_ART: Record<string, () => React.ReactElement> = {
  k8s: TrackK8s,
  containers: TrackContainers,
  stores: TrackStores,
  sre: TrackSre,
  cloud: TrackCloud,
};

export function TrackArt({ id }: { id: string }) {
  const Art = TRACK_ART[id];
  return Art ? <Art /> : null;
}

/* ---------- 20px line icons for the checkup questions ---------- */

const ICONS: Record<string, React.ReactNode> = {
  /* someone else can ship: two heads, one arrow between */
  people: (
    <>
      <circle cx="6" cy="7" r="2.4" />
      <circle cx="14" cy="7" r="2.4" />
      <path d="M2 16c0-2.8 1.8-4.2 4-4.2s4 1.4 4 4.2M10 16c0-2.8 1.8-4.2 4-4.2s4 1.4 4 4.2" />
    </>
  ),
  /* a backup coming back: circular arrow round a disk */
  restore: (
    <>
      <path d="M16.5 10a6.5 6.5 0 1 1-2-4.7M16.8 3v3.6h-3.6" />
      <ellipse cx="10" cy="9" rx="3" ry="1.3" />
      <path d="M7 9v2.5c0 .7 1.3 1.3 3 1.3s3-.6 3-1.3V9" />
    </>
  ),
  /* you hear first: a bell */
  bell: <path d="M5 14c0-1 1-1.6 1-5a4 4 0 0 1 8 0c0 3.4 1 4 1 5zM8.5 16.5a1.6 1.6 0 0 0 3 0" />,
  /* padlock with a little calendar tick */
  lock: (
    <>
      <rect x="4" y="9" width="12" height="8.5" rx="2" />
      <path d="M6.8 9V6.5a3.2 3.2 0 0 1 6.4 0V9M10 12.3v2" />
    </>
  ),
  /* account in your name: a key and a person */
  owner: (
    <>
      <circle cx="6.5" cy="10" r="3" />
      <path d="M9.5 10H17M14.5 10v2.6M17 10v2" />
    </>
  ),
  /* the bill: a receipt */
  bill: <path d="M5 2.5h10v15l-1.7-1.2l-1.6 1.2l-1.7-1.2l-1.6 1.2l-1.7-1.2L5 17.5zM7.5 6.5h5M7.5 9.5h5M7.5 12.5h3" />,
  /* ship without going dark: a rocket */
  rocket: (
    <>
      <path d="M10 2.5c3 2 4.3 5 4.3 8.2L12 13H8l-2.3-2.3C5.7 7.5 7 4.5 10 2.5z" />
      <circle cx="10" cy="7.8" r="1.5" />
      <path d="M8 13l-1 4l3-1.8l3 1.8l-1-4" />
    </>
  ),
  /* secrets kept out of chats: a speech bubble with a key */
  chat: (
    <>
      <path d="M3 4.5h14v9H9l-4 3v-3H3z" />
      <circle cx="8" cy="9" r="1.6" />
      <path d="M9.6 9H14M12.5 9v1.5" />
    </>
  ),
  /* test site walled off: two boxes and a wall */
  wall: (
    <>
      <rect x="2.5" y="6" width="5.5" height="8" rx="1.2" />
      <rect x="12" y="6" width="5.5" height="8" rx="1.2" />
      <path d="M10 3v14" strokeDasharray="2 2" />
    </>
  ),
  /* store signing key: a phone with a key */
  phonekey: (
    <>
      <rect x="4" y="2.5" width="8" height="15" rx="2" />
      <path d="M7 15h2" />
      <circle cx="14.5" cy="8" r="1.8" />
      <path d="M14.5 9.8V14M14.5 12.2h1.6" />
    </>
  ),
};

export function CheckIcon({ name }: { name: string }) {
  const icon = ICONS[name];
  if (!icon) return null;
  return (
    <svg viewBox="0 0 20 20" className="ck-ic" aria-hidden="true">
      {icon}
    </svg>
  );
}

/* ---------- /learn title screen: the whole map at a glance ---------- */

export function QuestHero() {
  const road = "M30 250 C90 250 90 190 150 190 S230 240 280 200 S320 110 380 120 S470 170 500 110 S520 40 560 50";
  const stops: [number, number, string][] = [
    [150, 190, "--l3"],
    [280, 200, "--l2"],
    [380, 120, "--l1"],
    [470, 150, "--l4"],
    [560, 50, "--l5"],
  ];
  return (
    <svg viewBox="0 0 600 290" className="dd sa sa-quest" aria-hidden="true">
      <path d="M40 120 C30 100 50 84 70 92 C76 72 104 70 110 88 C126 84 134 102 122 112 Z" className="wash" style={{ ["--tint" as string]: "var(--l5)" }} />
      <path d="M40 120 C30 100 50 84 70 92 C76 72 104 70 110 88 C126 84 134 102 122 112 Z" className="ink sa-drift" />
      <path d={road} className="sa-road-base" />
      <path d={road} className="flow sa-road" />
      {stops.map(([x, y, t], i) => (
        <g key={i} style={{ ["--tint" as string]: `var(${t})` }} className={`sa-stop sa-stop-${i}`}>
          <circle cx={x} cy={y} r="17" className="wash" transform="translate(3 3)" />
          <circle cx={x} cy={y} r="17" className="ink" />
          <text x={x} y={y + 6} textAnchor="middle" className="hand">{i + 1}</text>
        </g>
      ))}
      <g className="sa-flag-g">
        <path d="M560 33 V4" className="ink" />
        <path d="M560 4 h30 l-7 9 l7 9 h-30" className="ink-tint" style={{ ["--tint" as string]: "var(--accent)" }} />
      </g>
      <g className="sa-hero">
        <circle cx="34" cy="222" r="8" className="ink" />
        <path d="M34 230 v16 M34 236 l-9 6 M34 236 l9 -4 M34 246 l-7 10 M34 246 l7 10" className="ink" />
      </g>
      <text x="24" y="282" className="hand sm muted">you, today</text>
      <text x="546" y="30" textAnchor="end" className="hand sm muted">platform lead</text>
    </svg>
  );
}
