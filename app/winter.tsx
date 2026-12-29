/* New Year week, 27 Dec 2026 to 2 Jan 2027. Every piece carries .sale-on,
   which only shows while <html data-sale="on">. The head script in
   app/layout.tsx sets that until SALE.end, so it all disappears on its own
   afterwards. */

import Link from "next/link";
import { SALE, salePrice } from "@/lib/sale";
import GeoSwap from "./geo-swap";
import { INR, INR_SALE, PAY_INR, offPct, rupees } from "@/lib/inr";
import { DEADLINES } from "@/lib/deadlines-2027";
import { Countdown, NewYearBurst, PackCode, SalePause, SaleSwitch, SnowGlobe, YearClock } from "./winter-live";
import { SiteSnow, Snowman, WinterSky } from "./winter-magic";

/* dollars everywhere, rupees in India (app/geo.css picks). Before rupee
   payments, or with no India text, the dollar text stays for everyone. */
function IN({ world, india }: { world: React.ReactNode; india: React.ReactNode }) {
  if (!PAY_INR || india == null) return <>{world}</>;
  return <GeoSwap world={world} india={india} />;
}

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

/* string lights along the top of a panel: a wire that sags between hooks,
   three bulbs in each loop, each twinkling on its own beat */
const BULB = ["#ffd36a", "#ff6b81", "#7cc4ff", "#8ff0b0"];
export function Lights({ loops = 7, h = 30, className = "" }: { loops?: number; h?: number; className?: string }) {
  const wire = Array.from({ length: loops }, (_, i) => {
    const a = (i / loops) * 1000, b = ((i + 1) / loops) * 1000;
    return `${i ? "" : `M${a} 2 `}Q${(a + b) / 2} 40 ${b} 2`;
  }).join(" ");
  const bulbs: { x: number; y: number; c: string; d: number }[] = [];
  for (let i = 0; i < loops; i++)
    for (const f of [0.22, 0.5, 0.78]) {
      const k = bulbs.length;
      bulbs.push({
        x: ((i + f) / loops) * 100,
        y: (1 - f) ** 2 * 2 + 2 * (1 - f) * f * 40 + f * f * 2,
        c: BULB[k % BULB.length],
        d: (k * 0.53) % 2.4,
      });
    }
  return (
    <div className={`wt-lights ${className}`} aria-hidden="true">
      <svg viewBox="0 0 1000 30" preserveAspectRatio="none">
        <path d={wire} fill="none" stroke="#24304a" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
      </svg>
      {bulbs.map((b, i) => (
        <i
          key={i}
          style={{
            left: `${b.x.toFixed(2)}%`,
            top: `${(((b.y - 1) * h) / 30).toFixed(1)}px`,
            ["--c" as string]: b.c,
            animationDelay: `-${b.d.toFixed(2)}s`,
          }}
        />
      ))}
    </div>
  );
}

/* the night behind a panel: northern lights, stars, now and then a
   shooting star, the moon and the snow */
function Sky({ n }: { n: number }) {
  return (
    <>
      <i className="wt-aurora" aria-hidden="true" />
      <i className="wt-stars" aria-hidden="true" />
      <i className="wt-shoot" aria-hidden="true" />
      <i className="wt-moon" aria-hidden="true" />
      <WinterSky n={n} />
      <Lights />
    </>
  );
}

/* one thin line on every page, a string of lights under it, and light
   snow behind the whole page */
export function SaleStrip() {
  return (
    <>
    <SaleSwitch />
    <SiteSnow />
    <div className="wt-strip-wrap sale-on">
      <div className="wt-strip">
        <SalePause />
        <PackCode />
        <div className="wrap wt-strip-in">
          <span className="wt-flake" aria-hidden="true">✻</span>
          <p>
            <b>{SALE.name}:</b> <IN world={`every guide ${SALE.off}% off, all 9 for ${SALE.pack.sale}.`} india={`up to ${INR_SALE.upTo}% off, all 9 for ${INR_SALE.pack}.`} /> <YearClock />{" "}
            <Link href="/shop" className="wt-strip-link" data-ev="sale_strip">
              See the guides<span aria-hidden="true"> →</span>
            </Link>
          </p>
        </div>
      </div>
      <Lights loops={12} h={14} className="wt-lights-strip" />
    </div>
    </>
  );
}

/* a drift of snow along the top of the footer, with a snowman on it */
export function FootSnow() {
  return (
    <div className="wt-foot sale-on">
      <svg viewBox="0 0 400 30" preserveAspectRatio="none" className="wt-foot-bank" aria-hidden="true">
        <path d="M0 0 L400 0 L400 12 C384 20 364 13 344 18 C318 25 296 12 270 17 C240 23 216 11 188 16 C160 22 132 10 104 16 C78 22 52 12 30 18 C18 21 8 16 0 14 Z" fill="#eef4fb" /><path d="M400 12 C384 20 364 13 344 18 C318 25 296 12 270 17 C240 23 216 11 188 16 C160 22 132 10 104 16 C78 22 52 12 30 18 C18 21 8 16 0 14" fill="none" stroke="#c8d8ec" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>
      <Snowman className="wt-foot-sm" />
    </div>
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

export function SaleTag({ pack = false, id }: { pack?: boolean; id?: string }) {
  return (
    <span className="wt-tag sale-on" aria-hidden="true">
      <IN world={pack ? SALE.pack.sale : `−${SALE.off}%`} india={id && offPct(id) ? `−${offPct(id)}%` : null} />
    </span>
  );
}

/* three real dates from the 2027 page, so the sale has a reason */
const SOON = ["apple-developer-id", "k8s-135-eol", "node22-eol"]
  .map((id) => DEADLINES.find((d) => d.id === id))
  .filter((d): d is (typeof DEADLINES)[number] => Boolean(d));

const day = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

/* short names for the three dates on the panel */
const SHORT: Record<string, string> = {
  "apple-developer-id": "Apple Developer ID CA expires",
  "k8s-135-eol": "Kubernetes 1.35 end of life",
  "node22-eol": "Node 22 end of life",
};

/* the panel on top of /shop. Sized to sit whole on a laptop screen. */
export function ShopSale() {
  return (
    <section className="wt-panel wt-panel-shop sale-on" aria-labelledby="wt-h">
      <Sky n={120} />
      <NewYearBurst />
      <div className="wt-panel-in">
        <div className="wt-copy">
          <p className="wt-eyebrow">{SALE.name} · 27 Dec to 2 Jan</p>
          <h2 id="wt-h" className="wt-h">
            Start 2027 with <span>nothing broken.</span>
          </h2>
          <p className="wt-lede">
            <IN
              world={`Most teams are frozen till 2 Jan. So is this price: every guide ${SALE.off}% off, all 9 in one pack for ${SALE.pack.sale}. It drops by itself at checkout.`}
              india={`Most teams are frozen till 2 Jan. So is this price: up to ${INR_SALE.upTo}% off, all 9 in one pack for ${INR_SALE.pack}, single guides from ${INR_SALE.from}. The price you see is the price you pay.`}
            />
          </p>
          <div className="wt-offer">
            <Link href="/shop/devops-a-to-z" className="wt-deal" data-ev="sale_everything">
              <span className="wt-deal-k">Everything Pack · all 9 guides</span>
              <span className="wt-deal-p">
                <IN
                  world={<><s>{SALE.pack.price}</s> <b>{SALE.pack.sale}</b> <small>Team of 10: <s>$149</s> {salePrice("$149")}</small></>}
                  india={<><s>{INR_SALE.packWas}</s> <b>{INR_SALE.pack}</b> <small>Team of 10: <s>{INR_SALE.teamWas}</s> {INR_SALE.team}</small></>}
                />
              </span>
            </Link>
            <Countdown />
          </div>
          <div className="wt-row">
            <Link href="/shop/devops-a-to-z" className="wt-go" data-ev="sale_pack_btn">
              Get the pack<span aria-hidden="true">&nbsp;→</span>
            </Link>
            <a href="#guides" className="wt-ghost">
              Pick one guide<span aria-hidden="true">&nbsp;↓</span>
            </a>
          </div>
          <p className="wt-soon">
            <span className="wt-soon-k">Breaking in 2027</span>
            {SOON.map((d) => (
              <span key={d.id} className="wt-chip">
                <span className="mono">{day(d.date)}</span> {SHORT[d.id] ?? d.title}
              </span>
            ))}
            <Link href="/deadlines-2027" className="wt-soon-more" data-ev="sale_deadlines">
              Every 2027 date<span aria-hidden="true"> →</span>
            </Link>
          </p>
          <p className="wt-fine"><IN world="Card, PayPal or UPI, in your own currency." india="UPI or card, in rupees." /> Ends {SALE.endText}.</p>
        </div>
        <div className="wt-scene">
          <SnowGlobe />
          <Snowman />
        </div>
      </div>
    </section>
  );
}

/* the smaller box on each paid guide page */
export function GuideSale({ price, team, pack = false, id }: { price: string; team?: string; pack?: boolean; id?: string }) {
  const sp = salePrice(price, pack);
  const tp = team ? salePrice(team) : null;
  if (!sp) return null;
  /* rupee version for India: round price struck out, the real one charged */
  const r = PAY_INR && id ? INR[id] : undefined;
  const rt = PAY_INR && id ? INR[`${id}-team`] : undefined;
  return (
    <div className="wt-box sale-on">
      <WinterSky n={36} />
      <SnowCap className="wt-box-cap" />
      <div className="wt-box-in">
        <p className="wt-eyebrow">{SALE.name} · ends {SALE.endText}</p>
        <p className="wt-box-h">
          <IN
            world={<><s>{price}</s> <b>{sp}</b> <span>{pack ? "this week only, already on at checkout" : `${SALE.off}% off, already on at checkout`}</span></>}
            india={r?.was ? <><s>{rupees(r.was)}</s> <b>{rupees(r.inr)}</b> <span>{offPct(id!)}% off, this is the price you pay</span></> : null}
          />
        </p>
        {tp ? (
          <p className="wt-box-t">
            Team, up to 10 people:{" "}
            <IN world={<><s>{team}</s> <b>{tp}</b></>} india={rt?.was ? <><s>{rupees(rt.was)}</s> <b>{rupees(rt.inr)}</b></> : null} />
          </p>
        ) : null}
        <Countdown />
      </div>
    </div>
  );
}

/* on free guide pages: the pack, for the people who just took a freebie */
export function FreePackCard() {
  return (
    <div className="wt-box wt-free sale-on">
      <WinterSky n={36} />
      <SnowCap className="wt-box-cap" />
      <div className="wt-box-in">
        <p className="wt-eyebrow">{SALE.name} · ends 2 Jan</p>
        <p className="wt-box-h">
          <span className="wt-free-k">Want the rest?</span> All 9 guides and every lab <IN world={<><s>{SALE.pack.price}</s> <b>{SALE.pack.sale}</b></>} india={<><s>{INR_SALE.packWas}</s> <b>{INR_SALE.pack}</b></>} />
        </p>
        <p className="wt-free-t">
          Kubernetes, Docker, nginx, Linux, Gateway API, Apple, Play and the Flutter 16 KB kit, in one download you keep.
        </p>
        <div className="wt-free-row">
          <Link href="/shop/devops-a-to-z" className="wt-go" data-ev="free_pack_card">
            See the Everything Pack<span aria-hidden="true">&nbsp;→</span>
          </Link>
          <Countdown />
        </div>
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
        <Sky n={100} />
        <div className="wt-home-in">
          <div className="wt-copy">
            <p className="wt-eyebrow">{SALE.name} · ends 2 Jan</p>
            <h2 id="wt-home-h" className="wt-h">
              Start 2027 with <span>nothing broken.</span>
            </h2>
            <p className="wt-lede">
              <IN
                world={<>All 9 guides and every lab in one pack, <s>{SALE.pack.price}</s> <b>{SALE.pack.sale}</b>. Single guides {SALE.off}% off, from {salePrice("$12")}. The price drops by itself at checkout.</>}
                india={<>All 9 guides and every lab in one pack, <s>{INR_SALE.packWas}</s> <b>{INR_SALE.pack}</b>. Up to {INR_SALE.upTo}% off, single guides from {INR_SALE.from}. Pay with UPI, the price you see is the price you pay.</>}
              />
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
          <div className="wt-home-art">
            <FrostHero img="/shop/everything.webp" name="DevOps A to Z: the Everything Pack" lazy />
            <Snowman />
          </div>
        </div>
      </div>
    </section>
  );
}
