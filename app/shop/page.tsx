import Crumbs from "@/app/crumbs";
import type { Metadata } from "next";
import { SITE } from "@/lib/content";
import Link from "next/link";
import Money from "@/app/money";
import GeoSwap from "@/app/geo-swap";
import { IfOwned, OwnedPill } from "@/app/owned";
import { PAY_INR } from "@/lib/inr";
import { SHOP, STORE } from "@/lib/shop";
import { DETAILS } from "@/lib/shop-details";
import { srcSet } from "@/lib/srcset";
import { CardFrost, SaleTag, ShopSale, SnowCap } from "@/app/winter";
import PremortemStrip from "@/app/premortem-strip";

export const metadata: Metadata = {
  title: "Docker, Nginx and Kubernetes fix guides",
  description:
    "Kubernetes, Docker and Nginx fix guides, a Gateway API runbook, Apple signing and notarization, a free Play Store guide. Real lab errors, lab included.",
  alternates: { canonical: `${SITE.url}/shop` },
  openGraph: {
    title: "Shop: field guides from things I broke on purpose",
    url: `${SITE.url}/shop`,
    images: ["/og/shop.png"],
  },
  twitter: { card: "summary_large_image", images: ["/og/shop.png"] },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Field guides by Deep Boda",
  itemListElement: [
    ...SHOP.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: p.name,
      url: `${SITE.url}/shop/${DETAILS[p.id].slug}`,
    })),
    { "@type": "ListItem", position: SHOP.length + 1, name: "Premortem: app checker, Pro and Agency plans", url: `${SITE.url}/premortem/` },
  ],
};

export default function Shop() {
  return (
    <main id="top">
      <Crumbs name="Shop" path="/shop" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <section
        className="wrap page-head pb-10 grid-bg glow"
        style={{ ["--tint" as string]: "var(--l3)" }}
      >
        <ShopSale />
        <p className="eyebrow reveal">Shop</p>
        <h1 className="h2 mt-4 max-w-[18ch] reveal">
          Field guides from things I broke on purpose.
        </h1>
        <p className="lede mt-5 max-w-[58ch] reveal">
          I broke Kubernetes, Docker, nginx and an Android release on my Mac,
          one failure at a time, and copied the exact error every time. Not what the blogs say it
          says. Each guide is flowcharts plus the real output behind them, and
          the lab comes with it so you can break it yourself.
        </p>
        <p className="mt-6 mono text-[var(--soft)] reveal">
          Checkout on Gumroad · cards, PayPal and UPI · price shown in your currency
        </p>
      </section>

      <div className="wrap pb-16">
        <PremortemStrip place="shop" />
        <ul className="shop-grid" id="guides">
          {SHOP.map((p, i) => (
            <li key={p.id} className={p.best ? "shop-best" : undefined}>
              <Link
                href={`/shop/${DETAILS[p.id].slug}`}
                className={i === 0 ? "shop-card tile" : "shop-card tile reveal"}
                style={{ ["--tint" as string]: p.tint }}
              >
                {p.price !== "Free" ? <SaleTag pack={p.id === "everything"} id={p.id} /> : null}
                {p.best ? <SnowCap className="sale-on wt-cap-card" /> : null}
                <span className="shop-cover">
                {p.price !== "Free" ? <CardFrost /> : null}
                <img
                  src={p.img}
                  srcSet={srcSet(p.img, 480, 960)}
                  sizes={p.best ? "(max-width: 700px) 100vw, 960px" : "(max-width: 700px) 100vw, 400px"}
                  alt={`Cover of ${p.name}`}
                  width={960}
                  height={540}
                  loading={i === 0 ? "eager" : "lazy"}
                  fetchPriority={i === 0 ? "high" : undefined}
                  decoding="async"
                  className="shop-img"
                />
                </span>
                <div className="shop-body">
                  <p className="mono t-xs text-[var(--faint)]">
                    {p.best ? "Best value · " : ""}
                    {p.pages}
                  </p>
                  <h2 className="h3 mt-2">{p.name}</h2>
                  <p className="mt-3 text-[var(--mid)] leading-relaxed">{PAY_INR && p.inrWhat ? <GeoSwap world={p.what} india={p.inrWhat} /> : p.what}</p>
                  <p className="eyebrow mt-5">Found in the lab</p>
                  <ul className="shop-found mt-2">
                    {p.found.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                  <div className="shop-buy mt-auto pt-6">
                    <IfOwned
                      id={p.id}
                      yes={
                        <>
                          <OwnedPill />
                          <span className="btn">
                            Download<span aria-hidden="true">→</span>
                          </span>
                        </>
                      }
                    >
                      <Money id={p.id} price={p.price} pack={p.id === "everything"} />
                      <span className={p.best ? "btn-primary" : "btn"}>
                        {p.price === "Free" ? "Get it" : "Buy"}
                        <span aria-hidden="true">→</span>
                      </span>
                    </IfOwned>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>

        <p className="mt-10 text-[var(--mid)] max-w-[62ch]">
          Got one error and no time for a whole guide?{" "}
          <Link className="link-u text-[var(--ink)]" href="/writing#errors">Paste it here</Link>, the
          fix is free.
        </p>
        <p className="mt-4 text-[var(--mid)] max-w-[62ch]">
          Something wrong in a guide, or a tool changed and a page is out of
          date? Reply to your receipt email or write to{" "}
          <a className="link-u text-[var(--ink)]" href={`mailto:${SITE.email}`}>{SITE.email}</a>.
          Updates are free. No refunds, because it&apos;s a download you keep, except{" "}
          <Link href="/refund-policy" className="link-u text-[var(--ink)]">payment errors</Link>, so
          look inside a guide before you buy.
          <span className={PAY_INR ? "out-only" : undefined}>
            {" "}Everything is also on{" "}
            <a className="link-u text-[var(--ink)]" href={STORE} target="_blank" rel="noopener">
              my Gumroad page
            </a>
            .
          </span>
        </p>
      </div>
    </main>
  );
}
