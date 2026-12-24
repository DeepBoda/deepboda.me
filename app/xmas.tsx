/* Red Friday, 24 to 26 Dec 2026. Every piece carries .sale-on, which only
   shows while <html data-sale="on">. The head script in app/layout.tsx sets
   that until SALE.end, so it all disappears on its own afterwards. */

import Link from "next/link";
import { SALE, salePrice } from "@/lib/sale";
import { Countdown, CopyCode, Garland } from "./xmas-live";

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
      <div className="wrap xm-strip-in">
        <span className="xm-dots" aria-hidden="true">
          {COLORS.map((c, i) => (
            <i key={i} style={{ ["--c" as string]: c, ["--i" as string]: i }} />
          ))}
        </span>
        <p>
          <b>{SALE.name}:</b> every guide is {SALE.off}% off till 26 Dec.{" "}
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
      <Garland />
      <div className="xm-panel-in">
        <div className="xm-copy">
          <p className="xm-eyebrow">{SALE.name} · 24 to 26 Dec</p>
          <h2 id="xm-h" className="xm-h">
            Every guide, <span>{SALE.off}% off.</span>
          </h2>
          <p className="xm-lede">
            Christmas lands on a Friday this year, so I&apos;m calling it Red Friday.
            Three days only. Every paid guide is {SALE.off}% off and the code is
            already on at checkout. The free guides stay free.
          </p>
          <Countdown />
          <Link href="/shop/devops-a-to-z" className="xm-deal" data-ev="sale_everything">
            <span className="xm-deal-k">New · Everything Pack</span>
            <span className="xm-deal-h">All 9 guides, every lab, 5 cheat sheets</span>
            <span className="xm-deal-p"><s>$49</s> <b>$19.60</b> <small>Team of 10: <s>$149</s> $59.60</small></span>
          </Link>
          <div className="xm-row">
            <CopyCode />
            <a href="#guides" className="xm-go">
              Pick a guide<span aria-hidden="true"> ↓</span>
            </a>
          </div>
          <p className="xm-fine">
            In India Gumroad shows rupees: ₹1,116 becomes ₹446. Ends {SALE.endText}.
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
          <s>{price}</s> <b>{sp}</b> <span>{SALE.off}% off, already applied on Gumroad</span>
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
