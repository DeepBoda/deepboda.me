/* One drawing per rule. Each should say what goes wrong before you read the card. */

const VB = "0 0 240 150";

/* 16 KB pages: the same lib that sits fine on 4 KB pages starts mid-page on a 16 KB phone */
function Pages() {
  const small = Array.from({ length: 8 }, (_, i) => 20 + i * 25);
  return (
    <svg viewBox={VB} className="dd fb-art" aria-hidden="true">
      <text x="20" y="14" className="hand sm muted">4 KB pages</text>
      {small.map((x) => (
        <rect key={x} x={x} y="20" width="25" height="24" className="ink" />
      ))}
      <rect x="70" y="24" width="75" height="16" rx="3" className="fb-lib" />
      <text x="88" y="36" className="hand sm fb-lib-t">.so</text>
      <g className="fb-ok">
        <circle cx="224" cy="32" r="8" />
        <path d="M220 32l3 3l5-6" />
      </g>

      <text x="20" y="74" className="hand sm muted">16 KB pages</text>
      <rect x="20" y="80" width="100" height="24" className="ink" />
      <rect x="120" y="80" width="100" height="24" className="ink" />
      <rect x="70" y="84" width="75" height="16" rx="3" className="fb-lib" />
      <text x="88" y="96" className="hand sm fb-lib-t">.so</text>
      <path d="M70 108v8M120 108v8" className="fb-tick-line" />
      <g className="fb-bad">
        <circle cx="224" cy="92" r="8" />
        <path d="M220.5 88.5l7 7M227.5 88.5l-7 7" />
      </g>
      <text x="20" y="138" className="hand fb-bad-t">doesn't line up</text>
    </svg>
  );
}

/* DEX: a fat dex over the 10 MB line goes through R8 and comes out under it */
function Dex() {
  return (
    <svg viewBox={VB} className="dd fb-art" aria-hidden="true">
      <path d="M12 52H228" className="fb-line" />
      <text x="186" y="46" className="hand sm muted">10 MB</text>
      <rect x="28" y="22" width="46" height="96" rx="5" className="wash" transform="translate(4 4)" />
      <rect x="28" y="22" width="46" height="96" rx="5" className="ink" />
      <path d="M36 40h30M36 52h22M36 64h28M36 76h18M36 88h26M36 100h20" className="ink fb-thin" />
      <text x="32" y="136" className="hand sm">classes.dex</text>
      <path d="M86 70h18" className="flow" />
      <path d="M106 40h36l-10 30l10 30h-36l10-30z" className="ink-tint" />
      <text x="114" y="75" className="hand sm">R8</text>
      <path d="M146 70h18" className="flow" />
      <rect x="172" y="72" width="40" height="46" rx="5" className="wash" transform="translate(4 4)" />
      <rect x="172" y="72" width="40" height="46" rx="5" className="ink" />
      <path d="M180 86h24M180 98h16M180 110h20" className="ink fb-thin" />
      <g className="fb-ok">
        <circle cx="212" cy="70" r="8" />
        <path d="M208 70l3 3l5-6" />
      </g>
    </svg>
  );
}

/* Developer ID: the old CA has an end date, G2 does not run out until 2031 */
function Chain() {
  return (
    <svg viewBox={VB} className="dd fb-art" aria-hidden="true">
      <circle cx="120" cy="20" r="11" className="ink-tint" />
      <text x="138" y="24" className="hand sm muted">Apple root</text>
      <path d="M112 30L66 62M128 30L174 62" className="ink" />

      <rect x="26" y="62" width="80" height="34" rx="6" className="ink" />
      <text x="36" y="84" className="hand sm">old CA</text>
      <g className="fb-cal">
        <rect x="78" y="54" width="34" height="22" rx="3" />
        <text x="82" y="70" className="hand sm">1 Feb</text>
      </g>
      <path d="M66 96v14" className="ink" />
      <rect x="40" y="110" width="52" height="26" rx="4" className="ink fb-faded" />
      <g className="fb-bad">
        <circle cx="96" cy="112" r="8" />
        <path d="M92.5 108.5l7 7M99.5 108.5l-7 7" />
      </g>

      <rect x="134" y="62" width="80" height="34" rx="6" className="wash" transform="translate(3 3)" />
      <rect x="134" y="62" width="80" height="34" rx="6" className="ink" />
      <text x="148" y="84" className="hand sm">G2 CA</text>
      <path d="M174 96v14" className="ink" />
      <rect x="148" y="110" width="52" height="26" rx="4" className="ink" />
      <g className="fb-ok">
        <circle cx="204" cy="112" r="8" />
        <path d="M200 112l3 3l5-6" />
      </g>
    </svg>
  );
}

export function RuleArt({ i }: { i: number }) {
  return <div className="fb-art-box">{[<Pages key="p" />, <Chain key="c" />, <Dex key="d" />][i]}</div>;
}

/* the hero: an update waits at a barrier that comes down on 1 Feb */
export function Gate() {
  return (
    <svg viewBox="0 0 280 190" className="dd rk-gate" aria-hidden="true">
      <path d="M8 164H272" className="ink" />
      <rect x="28" y="62" width="62" height="102" rx="11" className="wash" transform="translate(6 4)" />
      <g className="ink">
        <rect x="28" y="62" width="62" height="102" rx="11" />
        <path d="M50 70h18" />
        <path d="M38 138h42M44 150h30" />
      </g>
      <g className="rk-up">
        <path d="M59 124V90M46 103l13-13l13 13" className="ink-tint" />
      </g>
      <text x="16" y="184" className="hand sm">your next update</text>

      <rect x="222" y="92" width="26" height="72" rx="4" className="wash" transform="translate(4 4)" />
      <rect x="222" y="92" width="26" height="72" rx="4" className="ink" />
      <g className="rk-arm">
        <rect x="112" y="98" width="124" height="14" rx="5" className="rk-arm-bg" />
        <path d="M130 99l-8 12M154 99l-8 12M178 99l-8 12M202 99l-8 12" className="rk-stripe" />
        <rect x="112" y="98" width="124" height="14" rx="5" className="ink" />
        <circle cx="235" cy="105" r="6" className="rk-hinge" />
      </g>

      <g>
        <rect x="150" y="12" width="72" height="62" rx="7" className="rk-cal" />
        <path d="M150 30h72M168 6v12M204 6v12" className="ink" />
        <rect x="150" y="12" width="72" height="62" rx="7" className="ink" />
        <text x="186" y="27" textAnchor="middle" className="hand sm">Feb</text>
        <text x="186" y="64" textAnchor="middle" className="hand lg">1</text>
      </g>
    </svg>
  );
}
