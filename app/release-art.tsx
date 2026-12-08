/* Icons for each release step, and one hand drawn scene per store lane.
   Generic drawings on purpose: no store logos, just the thing each step is. */

const ICONS: Record<string, React.ReactNode> = {
  "Xcode Cloud": <path d="M6 15h9a3.5 3.5 0 0 0 0-7a5 5 0 0 0-9.5 1.2A3 3 0 0 0 6 15z" />,
  Signing: (
    <>
      <circle cx="6.5" cy="10" r="3.2" />
      <path d="M9.7 10H17M14.5 10v3M17 10v2" />
    </>
  ),
  TestFlight: <path d="M2.5 9.5L17.5 3L12 17l-2.5-6zM9.5 11l8-8" />,
  "App Store": <path d="M4.5 7h11l-1 10h-9zM7.5 7V5.5a2.5 2.5 0 0 1 5 0V7" />,
  "Signed AAB": <path d="M3 6.5L10 3l7 3.5V14l-7 3.5L3 14zM3 6.5L10 10l7-3.5M10 10v7.5" />,
  "Upload key": (
    <>
      <circle cx="6" cy="12.5" r="2.8" />
      <path d="M8.8 12.5h4.7M12 12.5v2.2M15.5 9.5V3M13 5.5L15.5 3L18 5.5" />
    </>
  ),
  "Internal track": (
    <>
      <circle cx="7" cy="7" r="2.4" />
      <circle cx="13.6" cy="7.6" r="2" />
      <path d="M2.8 16c0-3 2-4.6 4.2-4.6s4.2 1.6 4.2 4.6M11.8 16c.2-2.4 1.1-3.6 2.3-3.6c1.6 0 2.8 1.4 3 3.6" />
    </>
  ),
  "Staged rollout": <path d="M4 16v-3M8 16v-6M12 16V7M16 16V4" strokeWidth="2.2" />,
  "Universal binary": (
    <>
      <rect x="5" y="5" width="10" height="10" rx="2" />
      <path d="M8 2.5V5M12 2.5V5M8 15v2.5M12 15v2.5M2.5 8H5M2.5 12H5M15 8h2.5M15 12h2.5" />
    </>
  ),
  "Developer ID": (
    <>
      <rect x="2.5" y="4.5" width="15" height="11" rx="2" />
      <circle cx="7" cy="9.3" r="1.8" />
      <path d="M4.6 13.2c.6-1.4 1.4-1.9 2.4-1.9s1.8.5 2.4 1.9M11.5 8.5h4M11.5 11.5h3" />
    </>
  ),
  Notarisation: <path d="M10 2.5L16 5v4.5c0 4-2.7 6.7-6 8c-3.3-1.3-6-4-6-8V5zM7.3 10l1.9 1.9l3.6-3.7" />,
  "Signed DMG": <path d="M3 12.5L5 5h10l2 7.5v3H3zM3 12.5h14M13.5 14h1" />,
};

export function StepIcon({ name }: { name: string }) {
  const icon = ICONS[name];
  if (!icon) return null;
  return (
    <svg viewBox="0 0 20 20" className="rs-ic" aria-hidden="true">
      {icon}
    </svg>
  );
}

const VB = "0 0 240 150";

/* iOS: a build leaves the cloud, flies to TestFlight, lands on the phone, review ticks it */
function Ios() {
  return (
    <svg viewBox={VB} className="dd ra" aria-hidden="true">
      <path d="M28 66h40a12 12 0 0 0 0-24a18 18 0 0 0-34 4a10 10 0 0 0-6 20z" className="wash" transform="translate(4 4)" />
      <path d="M28 66h40a12 12 0 0 0 0-24a18 18 0 0 0-34 4a10 10 0 0 0-6 20z" className="ink" />
      <path d="M74 60C98 36 118 72 140 48" className="flow" />
      <g className="ra-plane">
        <path d="M134 52l26-14l-9 25l-5-9zM146 54l14-16" className="ink" />
      </g>
      <rect x="178" y="24" width="46" height="86" rx="9" className="wash" />
      <g className="ink">
        <rect x="174" y="20" width="46" height="86" rx="9" />
        <path d="M190 27h14" />
        <rect x="183" y="40" width="12" height="12" rx="3" />
        <rect x="200" y="40" width="12" height="12" rx="3" />
        <rect x="183" y="58" width="12" height="12" rx="3" />
        <rect x="200" y="58" width="12" height="12" rx="3" />
        <path d="M188 98h18" />
      </g>
      <g className="ra-pop">
        <circle cx="219" cy="22" r="9" className="ra-badge" />
        <path d="M214.5 22l3 3l5.5-6" className="ra-tick" />
      </g>
      <text x="14" y="138" className="hand">TestFlight first, then review</text>
    </svg>
  );
}

/* Android: the upload key signs it, then it goes out to a few, more, everyone */
function Android() {
  const bars = [
    { x: 128, h: 22, l: "few" },
    { x: 162, h: 46, l: "more" },
    { x: 196, h: 74, l: "all" },
  ];
  return (
    <svg viewBox={VB} className="dd ra" aria-hidden="true">
      <rect x="26" y="20" width="48" height="88" rx="9" className="wash" transform="rotate(-5 50 64)" />
      <g className="ink" transform="rotate(-5 50 64)">
        <rect x="22" y="16" width="48" height="88" rx="9" />
        <circle cx="46" cy="24" r="2" />
        <path d="M32 40h28M32 50h20M32 60h24" />
        <path d="M38 96h16" />
      </g>
      <g className="ink">
        <circle cx="90" cy="34" r="7" />
        <path d="M97 34h16M109 34v6M113 34v4" />
      </g>
      {bars.map((b, i) => (
        <g key={b.x}>
          <rect x={b.x} y={108 - b.h} width="24" height={b.h} rx="4" className={`ra-bar ra-bar-${i}`} />
          <text x={b.x + 3} y="126" className="hand sm">{b.l}</text>
        </g>
      ))}
      <path d="M86 108H230" className="ink" />
      <text x="14" y="146" className="hand">upload key, then out in steps</text>
    </svg>
  );
}

/* macOS: one binary on a laptop, packed into a disk image, stamped by Apple */
function Mac() {
  return (
    <svg viewBox={VB} className="dd ra" aria-hidden="true">
      <rect x="40" y="24" width="110" height="70" rx="6" className="wash" />
      <g className="ink">
        <rect x="36" y="20" width="110" height="70" rx="6" />
        <path d="M24 90h134l-8 12H32z" />
        <rect x="76" y="34" width="30" height="36" rx="4" />
        <path d="M91 40v14M86 49l5 5l5-5M82 62h18" />
      </g>
      <g className="ra-stamp">
        <rect x="166" y="40" width="66" height="30" rx="6" className="ink-tint" />
        <text x="172" y="60" className="hand sm ra-stamp-t">notarised ✓</text>
      </g>
      <text x="14" y="134" className="hand">signed, notarised, stapled</text>
    </svg>
  );
}

export function LaneArt({ i }: { i: number }) {
  return <div className="ra-box">{[<Ios key="i" />, <Android key="a" />, <Mac key="m" />][i]}</div>;
}
