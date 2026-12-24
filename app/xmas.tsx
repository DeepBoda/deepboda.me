/* Red Friday, 24 to 26 Dec 2026. Every piece carries .sale-on, which only
   shows while <html data-sale="on">. The head script in app/layout.tsx sets
   that until SALE.end, so it all disappears on its own afterwards. */

import Link from "next/link";
import { SALE, salePrice } from "@/lib/sale";
import { Countdown, CopyCode, Garland, SalePause } from "./xmas-live";
import { CarolsButton } from "./xmas-music";

/* small deterministic random, so server and browser draw the same snow */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

export function Snow({ n = 36, seed = 7, className = "" }: { n?: number; seed?: number; className?: string }) {
  const r = rng(seed);
  return (
    <div className={`xm-snow sale-on ${className}`} aria-hidden="true">
      {Array.from({ length: n }, (_, i) => {
        const size = 3 + r() * 5;
        return (
          <i
            key={i}
            style={{
              left: `${(r() * 100).toFixed(2)}%`,
              width: size,
              height: size,
              opacity: 0.45 + r() * 0.5,
              animationDuration: `${(9 + r() * 12).toFixed(1)}s, ${(3 + r() * 3).toFixed(1)}s`,
              animationDelay: `-${(r() * 20).toFixed(1)}s, -${(r() * 4).toFixed(1)}s`,
            }}
          />
        );
      })}
    </div>
  );
}

/* one thin line on every page, nothing more */
export function SaleStrip() {
  return (
    <div className="xm-strip sale-on">
      <SalePause />
      <Flight kind="strip" />
      <div className="wrap xm-strip-in">
        <span className="xm-dots" aria-hidden="true">
          {COLORS.map((c, i) => (
            <i key={i} style={{ ["--c" as string]: c, ["--i" as string]: i }} />
          ))}
        </span>
        <p>
          <b>{SALE.name}:</b> {SALE.off}% off every guide, or all 9 for $19.60.{" "}
          <Link href="/shop" className="xm-strip-link" data-ev="sale_strip">
            See the guides<span aria-hidden="true"> →</span>
          </Link>
        </p>
      </div>
    </div>
  );
}

const COLORS = ["#ff4757", "#ffc53d", "#2ee08a", "#5ab0ff", "#ff4757"];

export function SantaCap({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 50" className={`xm-cap-svg ${className}`} aria-hidden="true">
      <path d="M8 36 C12 12 36 0 57 14 C50 18 47 27 47 36 Z" fill="#d6283a" stroke="#7a0f1b" strokeWidth="1.5" />
      <rect x="3" y="33" width="50" height="13" rx="6.5" fill="#fff" stroke="#d9d9d9" />
      <circle cx="57" cy="14" r="6.5" fill="#fff" stroke="#d9d9d9" />
    </svg>
  );
}

/* the tree: every ornament is an error from one of the guides */
const ORN: [number, number, string, string][] = [
  [101, 96, "#ff4757", "502"],
  [142, 90, "#ffc53d", "OOM"],
  [90, 150, "#5ab0ff", "137"],
  [152, 146, "#ff4757", "504"],
  [76, 212, "#ffc53d", "16 KB"],
  [124, 198, "#5ab0ff", "127"],
  [168, 214, "#ff4757", "413"],
];

export function Tree() {
  return (
    <svg viewBox="0 0 240 280" className="xm-tree" role="img" aria-label="A hand drawn Christmas tree. The ornaments are error codes: 502, OOM, 137, 504, 16 KB, 127 and 413. The star says exit 0.">
      <g filter="url(#dd-rough)">
        <path d="M120 128 C100 160 70 200 42 230 C90 236 150 236 198 230 C172 200 140 160 120 128 Z" className="xm-tier" />
        <path d="M120 78 C104 108 82 140 60 166 C100 172 140 172 180 166 C158 140 136 108 120 78 Z" className="xm-tier" />
        <path d="M120 38 C110 60 94 86 78 106 C106 112 134 112 162 106 C146 86 130 60 120 38 Z" className="xm-tier" />
        <path d="M84 102 C110 110 136 104 158 96 M68 160 C104 170 144 162 176 150 M52 222 C100 232 150 226 190 212" className="xm-tinsel" />
        <rect x="109" y="232" width="22" height="22" rx="2" className="xm-trunk" />
        <g className="xm-gift">
          <rect x="44" y="238" width="48" height="32" rx="3" fill="#d6283a" />
          <path d="M68 238 V270 M44 254 H92" stroke="#ffc53d" strokeWidth="4" />
        </g>
        <g className="xm-gift">
          <rect x="148" y="242" width="50" height="28" rx="3" fill="#1f8a55" />
          <path d="M173 242 V270 M148 256 H198" stroke="#fff" strokeWidth="4" />
        </g>
      </g>
      <text x="68" y="232" className="xm-gift-t">k8s</text>
      <text x="173" y="238" className="xm-gift-t">nginx</text>
      <g className="xm-star">
        <path d="M120 14 L126 30 L143 30 L129 40 L134 57 L120 47 L106 57 L111 40 L97 30 L114 30 Z" fill="#ffc53d" stroke="#fff3c4" strokeWidth="1.5" />
      </g>
      <text x="148" y="34" className="xm-tree-t">exit 0</text>
      {ORN.map(([x, y, c, t], i) => (
        <g key={t} className="xm-orn" style={{ ["--i" as string]: i, transformOrigin: `${x}px ${y - 10}px` }}>
          <line x1={x} y1={y - 10} x2={x} y2={y - 6} stroke="#f4efe6" strokeWidth="1.2" />
          <circle cx={x} cy={y} r="7" fill={c} stroke="#fff" strokeWidth="1" />
        </g>
      ))}
      {ORN.map(([x, y, , t]) => (
        <text key={t} x={x + (x > 120 ? 11 : -11)} y={y + 4} textAnchor={x > 120 ? "start" : "end"} className="xm-orn-t">{t}</text>
      ))}
    </svg>
  );
}

/* sale price next to the old one, old one alone once the sale is over */
export function Price({ price, className = "shop-price" }: { price: string; className?: string }) {
  const sp = salePrice(price);
  if (!sp) return <span className={className}>{price}</span>;
  return (
    <span className={className}>
      <span className="sale-off">{price}</span>
      <span className="sale-on xm-price">
        <s>{price}</s> <b>{sp}</b>
      </span>
    </span>
  );
}

export function SaleTag() {
  return (
    <span className="xm-tag sale-on" aria-hidden="true">
      −{SALE.off}%
    </span>
  );
}

/* the big panel on top of /shop */
export function ShopSale() {
  return (
    <section className="xm-panel sale-on" aria-labelledby="xm-h">
      <Snow n={44} seed={3} className="xm-snow-in" />
      <Moon />
      <Flight kind="panel" />
      <Garland />
      <div className="xm-panel-in">
        <div className="xm-copy">
          <p className="xm-eyebrow">{SALE.name} · 24 to 26 Dec</p>
          <h2 id="xm-h" className="xm-h">
            Every guide, <span>{SALE.off}% off.</span>
          </h2>
          <p className="xm-lede">
            Christmas is on a Friday this year, so this week is Red Friday.
            Three days, every paid guide {SALE.off}% off. The code is already on
            at checkout, nothing to type. Free guides stay free.
          </p>
          <Countdown />
          <Link href="/shop/devops-a-to-z" className="xm-deal" data-ev="sale_everything">
            <Bow className="xm-deal-bow" />
            <span className="xm-deal-k">New · Everything Pack</span>
            <span className="xm-deal-h">All 9 guides, every lab, 5 cheat sheets</span>
            <span className="xm-deal-p"><s>$49</s> <b>$19.60</b> <small>Team of 10: <s>$149</s> $59.60</small></span>
          </Link>
          <div className="xm-row">
            <CopyCode />
            <a href="#guides" className="xm-go">
              Pick a guide<span aria-hidden="true"> ↓</span>
            </a>
            <CarolsButton />
          </div>
          <p className="xm-fine">
            Pay by card, PayPal or UPI. Checkout shows the price in your own currency. Ends {SALE.endText}.
          </p>
        </div>
        <Tree />
      </div>
    </section>
  );
}

/* the smaller box on each paid guide page */
export function GuideSale({ price, team }: { price: string; team?: string }) {
  const sp = salePrice(price);
  const tp = team ? salePrice(team) : null;
  if (!sp) return null;
  return (
    <div className="xm-box sale-on">
      <Snow n={18} seed={11} className="xm-snow-in" />
      <SantaCap className="xm-box-cap" />
      <div className="xm-box-in">
        <p className="xm-eyebrow">{SALE.name} · ends {SALE.endText}</p>
        <p className="xm-box-h">
          <s>{price}</s> <b>{sp}</b> <span>{SALE.off}% off, already on at checkout</span>
        </p>
        {tp ? (
          <p className="xm-box-t">
            Team, up to 10 people: <s>{team}</s> <b>{tp}</b>
          </p>
        ) : null}
        <Countdown />
      </div>
    </div>
  );
}

/* Santa, his sleigh and three reindeer, flying right. Hand drawn in the
   same ink as the tree. */
export function Sleigh() {
  return (
    <svg viewBox="0 0 300 96" className="xm-sleigh-svg" aria-hidden="true">
      <defs>
        <linearGradient id="xm-trail" x1="0" x2="1">
          <stop offset="0" stopColor="#ffd36a" stopOpacity="0" />
          <stop offset="1" stopColor="#ffd36a" stopOpacity="0.9" />
        </linearGradient>
      </defs>
      <path d="M-170 80 C-110 72 -50 88 12 78" className="xm-trail" />
      {[-40, -82, -126].map((x, i) => (
        <circle key={x} cx={x} cy={i % 2 ? 76 : 82} r={i === 0 ? 2.4 : 1.8} className="xm-spark" style={{ ["--i" as string]: i }} />
      ))}
      <g>
        <path d="M138 46 L176 52 L220 45 L262 37" className="xm-rein" />
        <path d="M104 40 Q150 54 178 50 M104 40 Q170 42 222 43 M104 40 Q210 34 264 35" className="xm-rein xm-rein-thin" />
        {[
          [180, 56, 1],
          [224, 48, 0.97],
          [268, 40, 0.94],
        ].map(([x, y, s], i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(${s})`} className="xm-deer" style={{ ["--i" as string]: i }}>
            <g className="xm-legs">
              <path d="M-11 3 L-22 9 M-8 4 L-19 12 M10 3 L21 6 M8 4 L18 11" />
            </g>
            <ellipse rx="15" ry="7" className="xm-deer-b" />
            <circle cx="-15" cy="-3" r="2.6" fill="#fff" />
            <path d="M9 -3 Q15 -9 18 -15" className="xm-neck" />
            <ellipse cx="22" cy="-16" rx="6.5" ry="4.2" transform="rotate(18 22 -16)" className="xm-deer-b" />
            <circle cx="28" cy="-13.5" r="1.8" fill="#2a1a10" />
            <path d="M19 -19 L16 -29 M17 -25 L12 -27 M21 -19 L23 -30 M22 -26 L27 -28" className="xm-antler" />
            <path d="M-2 -6 L-2 7" stroke="#d6283a" strokeWidth="2" />
            <circle cx="-2" cy="8.5" r="1.9" fill="#ffc53d" />
          </g>
        ))}
        <path d="M22 30 C16 12 30 4 40 8 C50 4 56 16 50 30 Z" fill="#1f6b45" stroke="#0e3a24" strokeWidth="1.4" />
        <rect x="26" y="5" width="10" height="9" rx="1" fill="#ffc53d" />
        <path d="M31 5 V14" stroke="#d6283a" strokeWidth="1.6" />
        <rect x="38" y="1" width="9" height="10" rx="1" fill="#5ab0ff" />
        <path d="M38 6 H47" stroke="#fff" strokeWidth="1.6" />
        <path d="M64 52 C62 34 70 26 82 26 C94 26 100 36 100 52 Z" fill="#d6283a" stroke="#7a0f1b" strokeWidth="1.4" />
        <rect x="64" y="42" width="36" height="5" fill="#1d1d1d" />
        <rect x="79" y="41" width="6" height="7" rx="1" fill="#ffc53d" />
        <circle cx="84" cy="20" r="7" fill="#f4c9a8" />
        <path d="M76 20 C76 33 92 33 92 20 C88 24 80 24 76 20 Z" fill="#fff" stroke="#d9d9d9" strokeWidth="0.8" />
        <path d="M76 16 C78 4 92 2 100 10 C94 10 92 14 92 16 Z" fill="#d6283a" stroke="#7a0f1b" strokeWidth="1.2" />
        <rect x="75" y="13" width="18" height="5" rx="2.5" fill="#fff" />
        <circle cx="101" cy="11" r="3.2" fill="#fff" />
        <g className="xm-wave">
          <path d="M94 32 L106 20" stroke="#d6283a" strokeWidth="5" strokeLinecap="round" />
          <circle cx="107" cy="19" r="3.4" fill="#fff" />
        </g>
        <path d="M18 28 C10 44 16 66 42 66 L112 66 C126 66 134 56 138 44 C132 46 126 50 120 52 L58 52 C44 52 36 40 34 28 Z" fill="#c81e33" stroke="#6e0d18" strokeWidth="1.6" />
        <path d="M44 60 L112 60" stroke="#ffc53d" strokeWidth="1.6" strokeDasharray="5 4" />
        <path d="M34 66 L30 78 M98 66 L102 78" stroke="#ffc53d" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M6 78 H118 Q138 78 140 62 Q142 54 133 55" fill="none" stroke="#ffc53d" strokeWidth="3.5" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/* the sleigh crossing a box, dropping gifts on the way */
export function Flight({ kind }: { kind: "panel" | "head" | "strip" }) {
  return (
    <div className={`xm-flight xm-flight-${kind} sale-on`} aria-hidden="true">
      <div className="xm-path">
        <div className="xm-sleigh">
          <Sleigh />
          {kind === "strip"
            ? null
            : ["#ff4757", "#5ab0ff", "#2ee08a"].map((c, i) => (
                <i key={c} className="xm-drop" style={{ ["--c" as string]: c, ["--k" as string]: i }} />
              ))}
        </div>
      </div>
    </div>
  );
}

export function Bow({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 64" className={`xm-bow ${className}`} aria-hidden="true">
      <path d="M50 30 C34 6 8 6 10 22 C12 36 34 36 50 30 Z" className="xm-bow-l" />
      <path d="M50 30 C66 6 92 6 90 22 C88 36 66 36 50 30 Z" className="xm-bow-l" />
      <path d="M46 32 L32 60 L40 56 L44 62 L50 34 Z" className="xm-bow-t" />
      <path d="M54 32 L68 60 L60 56 L56 62 L50 34 Z" className="xm-bow-t" />
      <path d="M47 28 C38 16 22 14 19 21 M53 28 C62 16 78 14 81 21" fill="none" stroke="rgba(0,0,0,.18)" strokeWidth="2" />
      <ellipse cx="50" cy="30" rx="7.5" ry="6.5" className="xm-bow-k" />
    </svg>
  );
}

/* ribbon over a shop card cover, it slides off on hover */
export function CardRibbon() {
  return (
    <span className="xm-cwrap sale-on" aria-hidden="true">
      <i className="xm-cr-v" />
      <i className="xm-cr-h" />
      <Bow className="xm-cr-bow" />
    </span>
  );
}

/* the guide cover as a wrapped present, it unwraps itself once */
export function GiftHero({ img, name, lazy = false }: { img: string; name: string; lazy?: boolean }) {
  return (
    <div className="xm-gh sale-on">
      <div className="xm-gh-glow" aria-hidden="true" />
      <div className="xm-gh-3d">
        <div className="xm-gh-box">
          <img src={img} alt={`${name} cover`} width={960} height={540} {...(lazy ? { loading: "lazy" as const, decoding: "async" as const } : { fetchPriority: "high" as const })} />
          <i className="xm-rib xm-rib-v" aria-hidden="true" />
          <i className="xm-rib xm-rib-h" aria-hidden="true" />
        </div>
        <Bow className="xm-gh-bow" />
        <p className="xm-gh-tag" aria-hidden="true">
          <span>To: you</span>
          <span>From: Deep</span>
          <b>{SALE.off}% off inside</b>
        </p>
      </div>
      {["#ff4757", "#2ee08a", "#5ab0ff"].map((c, i) => (
        <i key={c} className={`xm-float xm-float-${i}`} style={{ ["--c" as string]: c }} aria-hidden="true" />
      ))}
    </div>
  );
}

export function Moon() {
  return <i className="xm-moon sale-on" aria-hidden="true" />;
}

/* the sale on the home page, right under the hero */
export function HomeSale() {
  return (
    <section className="wrap xm-home sale-on" aria-labelledby="xm-home-h">
      <div className="xm-panel xm-panel-home">
        <Snow n={34} seed={9} className="xm-snow-in" />
        <Moon />
        <Flight kind="panel" />
        <Garland />
        <div className="xm-home-in">
          <div className="xm-copy">
            <p className="xm-eyebrow">{SALE.name} · ends {SALE.endText}</p>
            <h2 id="xm-home-h" className="xm-h">
              Every guide, <span>{SALE.off}% off.</span>
            </h2>
            <p className="xm-lede">
              All 9 guides and every lab in one pack, <s>$49</s> <b>$19.60</b>.
              Single guides from $4.80. The code is already on at checkout.
            </p>
            <Countdown />
            <div className="xm-row">
              <Link href="/shop/devops-a-to-z" className="xm-go" data-ev="home_sale_pack">
                Get the Everything Pack<span aria-hidden="true"> →</span>
              </Link>
              <Link href="/shop" className="xm-ghost" data-ev="home_sale_shop">
                See every guide
              </Link>
            </div>
          </div>
          <GiftHero img="/shop/everything.webp" name="DevOps A to Z: the Everything Pack" lazy />
        </div>
      </div>
    </section>
  );
}
