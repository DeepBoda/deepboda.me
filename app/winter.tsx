/* New Year week, 27 Dec 2026 to 2 Jan 2027. Every piece carries .sale-on,
   which only shows while <html data-sale="on">. The head script in
   app/layout.tsx sets that until SALE.end, so it all disappears on its own
   afterwards. */

import Link from "next/link";
import { SALE, salePrice } from "@/lib/sale";
import { DEADLINES } from "@/lib/deadlines-2027";
import { Countdown, CopyCode, NewYearBurst, PackCode, SalePause, SaleSwitch, SnowGlobe, YearClock } from "./winter-live";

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
    <div className={`wt-snow sale-on ${className}`} aria-hidden="true">
      {Array.from({ length: n }, (_, i) => {
        const size = 2 + r() * 4;
        return (
          <i
            key={i}
            style={{
              left: `${(r() * 100).toFixed(2)}%`,
              width: size,
              height: size,
              opacity: 0.4 + r() * 0.5,
              animationDuration: `${(12 + r() * 14).toFixed(1)}s, ${(4 + r() * 3).toFixed(1)}s`,
              animationDelay: `-${(r() * 24).toFixed(1)}s, -${(r() * 4).toFixed(1)}s`,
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
    <>
    <SaleSwitch />
    <div className="wt-strip sale-on">
      <SalePause />
      <PackCode />
      <div className="wrap wt-strip-in">
        <span className="wt-flake" aria-hidden="true">✻</span>
        <p>
          <b>{SALE.name}:</b> every guide {SALE.off}% off, all 9 for {SALE.pack.sale}. <YearClock />{" "}
          <Link href="/shop" className="wt-strip-link" data-ev="sale_strip">
            See the guides<span aria-hidden="true"> →</span>
          </Link>
        </p>
      </div>
    </div>
    </>
  );
}

/* a drift of snow lying on top of the best card */
export function SnowCap({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 26" preserveAspectRatio="none" className={`wt-cap ${className}`} aria-hidden="true">
      <path d="M0 14 C14 4 30 10 44 6 C60 1 74 12 92 7 C110 2 124 11 140 6 C156 1 172 10 186 5 C192 3 196 6 200 8 L200 26 L0 26 Z" fill="#fff" />
      <path d="M0 14 C14 4 30 10 44 6 C60 1 74 12 92 7 C110 2 124 11 140 6 C156 1 172 10 186 5" fill="none" stroke="#d5e2f0" strokeWidth="1.5" />
    </svg>
  );
}

/* sale price next to the old one, old one alone once the sale is over */
export function Price({ price, className = "shop-price", pack = false }: { price: string; className?: string; pack?: boolean }) {
  const sp = salePrice(price, pack);
  if (!sp) return <span className={className}>{price}</span>;
  return (
    <span className={className}>
      <span className="sale-off">{price}</span>
      <span className="sale-on wt-price">
        <s>{price}</s> <b>{sp}</b>
      </span>
    </span>
  );
}

export function SaleTag({ pack = false }: { pack?: boolean }) {
  return (
    <span className="wt-tag sale-on" aria-hidden="true">
      {pack ? SALE.pack.sale : `−${SALE.off}%`}
    </span>
  );
}

/* three real dates from the 2027 page, so the sale has a reason */
const SOON = ["apple-developer-id", "k8s-135-eol", "node22-eol"]
  .map((id) => DEADLINES.find((d) => d.id === id))
  .filter((d): d is (typeof DEADLINES)[number] => Boolean(d));

const day = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

/* the big panel on top of /shop */
export function ShopSale() {
  return (
    <section className="wt-panel sale-on" aria-labelledby="wt-h">
      <Snow n={40} seed={3} className="wt-snow-in" />
      <i className="wt-moon" aria-hidden="true" />
      <NewYearBurst />
      <div className="wt-panel-in">
        <div className="wt-copy">
          <p className="wt-eyebrow">{SALE.name} · 27 Dec to 2 Jan</p>
          <h2 id="wt-h" className="wt-h">
            Start 2027 with <span>nothing broken.</span>
          </h2>
          <p className="wt-lede">
            Most teams are in a change freeze till 2 Jan. So is this price: every guide{" "}
            {SALE.off}% off, and all 9 in one pack for {SALE.pack.sale}, the year&apos;s own number.
            It drops by itself at checkout. Nothing to type. Free guides stay free.
          </p>
          <ul className="wt-soon" aria-label="Three things that break in 2027">
            {SOON.map((d) => (
              <li key={d.id}>
                <span className="mono">{day(d.date)}</span> {d.title}
              </li>
            ))}
          </ul>
          <Link href="/deadlines-2027" className="wt-soon-more" data-ev="sale_deadlines">
            Every 2027 deadline in one list<span aria-hidden="true"> →</span>
          </Link>
          <Countdown />
          <Link href="/shop/devops-a-to-z" className="wt-deal" data-ev="sale_everything">
            <span className="wt-deal-k">Everything Pack</span>
            <span className="wt-deal-h">All 9 guides, every lab, 5 cheat sheets</span>
            <span className="wt-deal-p">
              <s>{SALE.pack.price}</s> <b>{SALE.pack.sale}</b> <small>Team of 10: <s>$149</s> {salePrice("$149")}</small>
            </span>
          </Link>
          <div className="wt-row">
            <CopyCode />
            <a href="#guides" className="wt-go">
              Pick a guide<span aria-hidden="true"> ↓</span>
            </a>
          </div>
          <p className="wt-fine">
            Pay by card, PayPal or UPI. Checkout shows the price in your own currency. Ends {SALE.endText}.
          </p>
        </div>
        <SnowGlobe />
      </div>
    </section>
  );
}

/* the smaller box on each paid guide page */
export function GuideSale({ price, team, pack = false }: { price: string; team?: string; pack?: boolean }) {
  const sp = salePrice(price, pack);
  const tp = team ? salePrice(team) : null;
  if (!sp) return null;
  return (
    <div className="wt-box sale-on">
      <Snow n={16} seed={11} className="wt-snow-in" />
      <SnowCap className="wt-box-cap" />
      <div className="wt-box-in">
        <p className="wt-eyebrow">{SALE.name} · ends {SALE.endText}</p>
        <p className="wt-box-h">
          <s>{price}</s> <b>{sp}</b> <span>{pack ? "this week only, already on at checkout" : `${SALE.off}% off, already on at checkout`}</span>
        </p>
        {tp ? (
          <p className="wt-box-t">
            Team, up to 10 people: <s>{team}</s> <b>{tp}</b>
          </p>
        ) : null}
        <Countdown />
      </div>
    </div>
  );
}

/* frost on the corners of a card cover, it clears when you point at it */
export function CardFrost() {
  return <span className="wt-frost sale-on" aria-hidden="true" />;
}

/* the guide cover behind a frosty window, snow on the sill */
export function FrostHero({ img, name, lazy = false }: { img: string; name: string; lazy?: boolean }) {
  return (
    <div className="wt-hero sale-on">
      <div className="wt-hero-win">
        <img src={img} srcSet={`${img.replace(/\.webp$/, "-480w.webp")} 480w, ${img} 960w`} sizes="(max-width: 479px) calc(100vw - 48px), 428px" alt={`${name} cover`} width={960} height={540} {...(lazy ? { loading: "lazy" as const, decoding: "async" as const } : { fetchPriority: "high" as const })} />
        <span className="wt-frost wt-frost-big" aria-hidden="true" />
      </div>
      <SnowCap className="wt-hero-sill" />
      <p className="wt-hero-tag" aria-hidden="true">
        <span>Happy 2027</span>
        <b>New Year price inside</b>
      </p>
    </div>
  );
}

/* the sale on the home page, right under the hero */
export function HomeSale() {
  return (
    <section className="wrap wt-home sale-on" aria-labelledby="wt-home-h">
      <div className="wt-panel wt-panel-home">
        <Snow n={30} seed={9} className="wt-snow-in" />
        <i className="wt-moon" aria-hidden="true" />
        <div className="wt-home-in">
          <div className="wt-copy">
            <p className="wt-eyebrow">{SALE.name} · ends {SALE.endText}</p>
            <h2 id="wt-home-h" className="wt-h">
              Start 2027 with <span>nothing broken.</span>
            </h2>
            <p className="wt-lede">
              All 9 guides and every lab in one pack, <s>{SALE.pack.price}</s> <b>{SALE.pack.sale}</b>.
              Single guides {SALE.off}% off, from {salePrice("$12")}. The price drops by itself at checkout.
            </p>
            <Countdown />
            <div className="wt-row">
              <Link href="/shop/devops-a-to-z" className="wt-go" data-ev="home_sale_pack">
                Get the Everything Pack<span aria-hidden="true"> →</span>
              </Link>
              <Link href="/shop" className="wt-ghost" data-ev="home_sale_shop">
                See every guide
              </Link>
            </div>
          </div>
          <FrostHero img="/shop/everything.webp" name="DevOps A to Z: the Everything Pack" lazy />
        </div>
      </div>
    </section>
  );
}
