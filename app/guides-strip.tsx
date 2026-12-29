import Link from "next/link";
import Money from "@/app/money";
import GeoSwap from "@/app/geo-swap";
import { IfOwned, OwnedPill } from "@/app/owned";
import { PAY_INR } from "@/lib/inr";
import { SHOP } from "@/lib/shop";
import { DETAILS } from "@/lib/shop-details";
import { srcSet } from "@/lib/srcset";
import { DoodleNote } from "./doodles";
import { CardFrost } from "./winter";

/* The guides on the home page: the Everything Pack, the Apple one, and both free ones
   last, so the "no email" note on desktop points at a free one.
   Covers and prices come straight from lib/shop.ts so they never drift. */
const PICK = ["everything", "apple", "sampler", "play"];

export default function GuidesStrip() {
  const items = PICK.map((id) => SHOP.find((s) => s.id === id)).filter(
    (s): s is (typeof SHOP)[number] => Boolean(s)
  );
  const paid = SHOP.filter((s) => s.price !== "Free").length;
  const free = SHOP.length - paid;

  return (
    <section id="guides" className="section guides-sec" aria-labelledby="guides-h">
      <div className="wrap">
        <div className="guides-head">
          <div className="min-w-0">
            <p className="eyebrow reveal">Learn from my labs</p>
            <h2 id="guides-h" className="h2 mt-4 max-w-[19ch] reveal">
              I break things on purpose and write down what it printed.
            </h2>
            <p className="lede mt-5 max-w-[58ch] reveal">
              Guides for Linux, Kubernetes, Docker, Nginx, and getting apps through
              Play and the App Store. Every output in them came from a lab I
              ran, and the lab comes with the guide. {PAY_INR ? <GeoSwap world={`${free} are free.`} india={`${free} are ₹1.`} /> : `${free} are free.`}
            </p>
          </div>
          <DoodleNote>{PAY_INR ? <GeoSwap world="free ones need no email" india="₹1 ones, pay by UPI" /> : "free ones need no email"}</DoodleNote>
        </div>

        <ul className="guides-row mt-9">
          {items.map((s) => {
            const slug = DETAILS[s.id]?.slug;
            return (
              <li key={s.id} className="reveal" style={{ ["--tint" as string]: s.tint }}>
                <Link href={slug ? `/shop/${slug}` : "/shop"} className="guide-card tile">
                  {/* the cover as a printed guide on a desk: two sheets under
                      it, tilted in 3D, it straightens up when you hover */}
                  <span className={s.id === "everything" ? "guide-stage is-bundle" : "guide-stage"}>
                    <span className="guide-stack">
                      {s.id === "everything" && <span className="guide-sheet s3" />}
                      <span className="guide-sheet s2" />
                      <span className="guide-sheet s1" />
                      {s.price !== "Free" ? <CardFrost /> : null}
                      <img
                        src={s.img}
                        srcSet={srcSet(s.img, 480, 960)}
                        sizes="(max-width: 700px) 100vw, 420px"
                        alt={`Cover of ${s.name}`}
                        width={1280}
                        height={720}
                        loading="lazy"
                        decoding="async"
                        className="guide-img"
                      />
                    </span>
                  </span>
                  <span className="guide-meta">
                    <span className="guide-name">{s.name}</span>
                    <IfOwned id={s.id} yes={<OwnedPill label="Yours" />}>
                      <Money id={s.id} price={s.price} className={s.price === "Free" ? "guide-price is-free" : "guide-price"} inrClassName="guide-price" />
                    </IfOwned>
                  </span>
                  <span className="mono t-xs text-[var(--faint)]">{s.pages}</span>
                </Link>
              </li>
            );
          })}
        </ul>

        <p className="mt-7 reveal">
          <Link href="/shop" className="btn">
            All {SHOP.filter((g) => g.id !== "everything" && g.id !== "bundle").length} guides
            <span aria-hidden="true">&rarr;</span>
          </Link>
        </p>
      </div>
    </section>
  );
}
