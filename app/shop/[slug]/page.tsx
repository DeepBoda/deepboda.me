import type { Metadata } from "next";
import Link from "next/link";
import PayButton from "@/app/pay-button";
import GeoSwap from "@/app/geo-swap";
import { OwnedGate } from "@/app/owned";
import Money from "@/app/money";
import { INR, PAY_INR, rupees } from "@/lib/inr";
import { notFound } from "next/navigation";
import { SITE } from "@/lib/content";
import { SHOP } from "@/lib/shop";
import { DETAILS } from "@/lib/shop-details";
import { pageTitle, sortedPosts } from "@/lib/posts";
import { PEEKS } from "@/lib/peeks";
import { srcSet } from "@/lib/srcset";
import PeekPages from "./peek";
import { FreePackCard, FrostHero, GuideSale, Price } from "@/app/winter";

/* Blog posts that cover the same ground as each guide, shown as a free read. */
const READ_TAGS: Record<string, string[]> = {
  k8s: ["Kubernetes"],
  sampler: ["Kubernetes"],
  gateway: ["Kubernetes", "Nginx"],
  docker: ["Docker"],
  nginx: ["Nginx"],
  play: ["Flutter", "Android"],
  apple: ["Apple"],
  bundle: ["Kubernetes", "Docker", "Nginx"],
  everything: ["Kubernetes", "Docker", "Nginx", "Linux", "Flutter"],
  kb16: ["Flutter", "Android"],
};

function Downloads({ files }: { files: { label: string; href: string; size: string }[] }) {
  return (
    <>
      {files.map((f, i) => (
        <a key={f.href} href={f.href} download className={i === 0 ? "btn-primary" : "btn"}>
          {f.label}
          <span className="mono t-xs opacity-70">{f.size}</span>
        </a>
      ))}
    </>
  );
}

export const dynamicParams = false;

export function generateStaticParams() {
  return SHOP.map((p) => ({ slug: DETAILS[p.id].slug }));
}

function find(slug: string) {
  const item = SHOP.find((p) => DETAILS[p.id]?.slug === slug);
  return item ? { item, d: DETAILS[item.id] } : null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const f = find(slug);
  if (!f) return {};
  const url = `${SITE.url}/shop/${slug}`;
  const img = `/og/shop-${f.item.id}.jpg`;
  return {
    title: pageTitle(f.d.seoTitle),
    description: (f.d.seoDesc ?? f.item.what).slice(0, 160),
    alternates: { canonical: url },
    openGraph: { title: f.d.seoTitle, url, images: [img], type: "website" },
    twitter: { card: "summary_large_image", images: [img] },
  };
}

export default async function ShopItemPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const f = find(slug);
  if (!f) notFound();
  const { item, d } = f;
  const free = item.price === "Free";
  const files = free ? item.files : undefined;
  const url = `${SITE.url}/shop/${slug}`;
  const others = SHOP.filter((p) => p.id !== item.id);
  const readTags = READ_TAGS[item.id] ?? [];
  const reads = sortedPosts().filter((p) => p.tags.some((t) => readTags.includes(t))).slice(0, 3);

  /* a paid guide is a product with a price. a free one is just a document. */
  const thing = {
    "@context": "https://schema.org",
    "@id": `${url}#guide`,
    name: item.name,
    description: item.what,
    image: `${SITE.url}${item.img}`,
    url,
  };
  const jsonLd = [
    free
      ? {
          ...thing,
          "@type": "DigitalDocument",
          isAccessibleForFree: true,
          encodingFormat: "application/pdf",
          author: { "@id": `${SITE.url}/#person` },
        }
      : {
          ...thing,
          "@type": "Product",
          sku: slug,
          brand: { "@type": "Brand", name: SITE.name },
          offers: [{
            "@type": "Offer",
            url,
            price: item.price.replace("$", ""),
            priceCurrency: "USD",
            availability: "https://schema.org/InStock",
            seller: { "@id": `${SITE.url}/#person` },
            hasMerchantReturnPolicy: {
              "@type": "MerchantReturnPolicy",
              applicableCountry: ["IN", "US", "GB", "CA", "AU", "DE"],
              returnPolicyCategory: "https://schema.org/MerchantReturnNotPermitted",
              merchantReturnLink: `${SITE.url}/refund-policy`,
            },
          },
          ...(item.team
            ? [{
                "@type": "Offer",
                name: item.team.label,
                url,
                price: item.team.price.replace("$", ""),
                priceCurrency: "USD",
                availability: "https://schema.org/InStock",
                seller: { "@id": `${SITE.url}/#person` },
              }]
            : [])],
        },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE.url },
        { "@type": "ListItem", position: 2, name: "Shop", item: `${SITE.url}/shop` },
        { "@type": "ListItem", position: 3, name: item.name, item: url },
      ],
    },
  ];

  /* India pays in rupees through Razorpay; everyone else in dollars on Gumroad. */
  const inr = PAY_INR ? INR[item.id] : undefined;
  const inrTeam = inr && item.team ? INR[`${item.id}-team`] : undefined;
  const buyWorld = (
    <>
      <Price price={item.price} pack={item.id === "everything"} />
      <a href={item.buy} className="btn-primary" target="_blank" rel="noopener" data-ev="buy_click" data-ev-guide={item.id}>
        {item.team ? "Buy Personal" : "Buy on Gumroad"}
        <span aria-hidden="true">→</span>
      </a>
      {item.team ? (
        <a href={item.team.buy} className="btn" target="_blank" rel="noopener" data-ev="buy_click" data-ev-guide={`${item.id}_team`}>
          Team of 10, <Price price={item.team.price} className="" />
        </a>
      ) : null}
      <span className="mono t-xs text-[var(--soft)]">Cards, PayPal and UPI · price shown in your currency</span>
    </>
  );
  const buyWorldBottom = (
    <>
      <a href={item.buy} className="btn-primary" target="_blank" rel="noopener">
        Buy for <Price price={item.price} className="" pack={item.id === "everything"} />
        <span aria-hidden="true">→</span>
      </a>
      {item.team ? (
        <a href={item.team.buy} className="btn" target="_blank" rel="noopener">
          Team, up to 10 people: <Price price={item.team.price} className="" />
        </a>
      ) : null}
    </>
  );

  return (
    <main id="top">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <section
        className={free ? "wrap page-head pb-8 grid-bg glow" : "wrap page-head pb-8 grid-bg glow sp-gift"}
        style={{ ["--tint" as string]: item.tint }}
      >
        <div className="sp-copy">
        <p className="eyebrow reveal">
          <Link href="/shop" className="hit link-u">Shop</Link>
          <span aria-hidden="true"> / </span>
          {item.pages}
        </p>
        <h1 className="h2 mt-4 max-w-[22ch] reveal">{item.name}</h1>
        <div className="mt-5 max-w-[62ch] grid gap-4 reveal">
          {d.intro.map((t, i) => {
            const india = inr ? d.inrIntro?.[i] : undefined;
            return india && india !== t ? (
              [<p key={t} className="lede out-only">{t}</p>, <p key={india} className="lede in-only">{india}</p>]
            ) : (
              <p key={t} className="lede">{t}</p>
            );
          })}
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-4 reveal">
          <OwnedGate id={item.id}>
          {files && inr ? (
            <GeoSwap
              world={
                <>
                  <Price price={item.price} pack={item.id === "everything"} />
                  <Downloads files={files} />
                  <span className="mono t-xs text-[var(--soft)]">{d.note}</span>
                </>
              }
              india={
                <>
                  <span className="shop-price">{rupees(inr.inr)}</span>
                  <PayButton product={item.id} className="btn-primary" label={<>Get it for {rupees(inr.inr)} <span aria-hidden="true">→</span></>} />
                  <span className="mono t-xs text-[var(--soft)]">UPI · the PDF and the lab, right after you pay</span>
                </>
              }
            />
          ) : files ? (
            <>
              <Price price={item.price} pack={item.id === "everything"} />
              <Downloads files={files} />
              <span className="mono t-xs text-[var(--soft)]">{d.note}</span>
            </>
          ) : inr ? (
            <GeoSwap
              world={
                <>
                  {buyWorld}
                  <a href="?inr=1" className="basis-full t-sm link-u text-[var(--mid)]">Paying with an Indian UPI or card? Pay in rupees</a>
                </>
              }
              india={
                <>
                  <span className="shop-price">{rupees(inr.inr)}</span>
                  <PayButton product={item.id} className="btn-primary" label={<>{item.team ? "Buy Personal" : "Buy now"} <span aria-hidden="true">→</span></>} />
                  {inrTeam ? <PayButton product={`${item.id}-team`} label={`Team of 10, ${rupees(inrTeam.inr)}`} /> : null}
                  <span className="mono t-xs text-[var(--soft)]">UPI, cards and net banking · in rupees</span>
                </>
              }
            />
          ) : (
            buyWorld
          )}
          </OwnedGate>
        </div>
        {free ? null : <GuideSale price={item.price} team={item.team?.price} pack={item.id === "everything"} id={item.id} />}
        {free ? null : (
          <p className="mt-4 t-sm text-[var(--mid)] reveal">
            You get the PDF and the lab files. Download right after you pay. Updates are free. It's a download you keep, so there are no refunds, except{" "}
            <Link href="/refund-policy" className="link-u text-[var(--ink)]">payment errors</Link>. Read the real pages below first.
          </p>
        )}
        {d.next ? (
          <p className="mt-4 t-sm text-[var(--mid)] max-w-[62ch] leading-relaxed reveal">
            {d.next.text}{" "}
            <Link href={`/shop/${DETAILS[d.next.id].slug}`} className="link-u text-[var(--ink)]">
              See the full guide, <Money id={d.next.id} price={SHOP.find((p) => p.id === d.next?.id)?.price ?? ""} className="" />
            </Link>
          </p>
        ) : null}
        {free ? <FreePackCard /> : null}
        {files && item.buy ? (
          <p className={`mt-4 t-sm text-[var(--soft)] reveal${inr ? " out-only" : ""}`}>
            Prefer Gumroad?{" "}
            <a href={item.buy} className="link-u" target="_blank" rel="noopener">It is free there too</a>.
          </p>
        ) : null}
        </div>
        {free ? null : <FrostHero img={item.img} name={item.name} />}
      </section>

      <div className={free ? "wrap pb-16" : "wrap pb-16 has-gift"} style={{ ["--tint" as string]: item.tint }}>
        <img
          src={item.img}
          alt={`${item.name} cover`}
          width={960}
          height={540}
          fetchPriority="high"
          className="shop-hero reveal"
        />

        {d.demo ? (
          <section className="mt-12 max-w-[86ch]">
            <h2 className="h3">{d.demo.title}</h2>
            <pre className="mt-5 overflow-x-auto rounded-xl border border-[var(--hair)] bg-[var(--bg-raised)] px-4 py-3.5 t-sm leading-[1.75]" tabIndex={0}>
              <code className="mono">{d.demo.code}</code>
            </pre>
            <p className="mt-4 text-[var(--mid)] leading-relaxed max-w-[68ch]">{d.demo.after}</p>
          </section>
        ) : null}

        {PEEKS[item.id] ? <PeekPages pages={PEEKS[item.id]} id={item.id} heading="Look inside" /> : null}

        <div className="shop-cols mt-12">
          <section>
            <h2 className="h3">What's inside</h2>
            <ul className="shop-found mt-4">
              {d.inside.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="h3">Found in the lab</h2>
            <ul className="shop-found mt-4">
              {d.measured.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <p className="eyebrow mt-8">Tested on</p>
            <p className="mt-2 mono t-sm text-[var(--mid)]">{d.tested}</p>
            {d.repo ? (
              <p className="mt-3 t-sm">
                <a href={d.repo} className="link-u" target="_blank" rel="noopener">Run the lab yourself on GitHub</a>
              </p>
            ) : null}
            <p className="eyebrow mt-6">For</p>
            <p className="mt-2 text-[var(--mid)]">{d.forWho}</p>
            {!free && d.note ? (
              <p className="mt-6 t-sm text-[var(--soft)] max-w-[56ch]">{d.note}</p>
            ) : null}
          </section>
        </div>

        <div className="mt-12 flex flex-wrap items-center gap-4">
          <OwnedGate id={item.id} compact>
          {files && inr ? (
            <GeoSwap
              world={<Downloads files={files} />}
              india={<PayButton product={item.id} className="btn-primary" label={<>Get it for {rupees(inr.inr)} <span aria-hidden="true">→</span></>} />}
            />
          ) : files ? (
            <Downloads files={files} />
          ) : inr ? (
            <GeoSwap
              world={buyWorldBottom}
              india={
                <>
                  <PayButton product={item.id} className="btn-primary" label={<>Buy for {rupees(inr.inr)} <span aria-hidden="true">→</span></>} />
                  {inrTeam ? <PayButton product={`${item.id}-team`} label={`Team, up to 10 people: ${rupees(inrTeam.inr)}`} /> : null}
                </>
              }
            />
          ) : (
            buyWorldBottom
          )}
          </OwnedGate>
          <Link href="/shop" className="btn">All guides</Link>
        </div>

        {reads.length > 0 && (
          <>
            <h2 className="h3 mt-16">Read first, free</h2>
            <ul className="mt-4 grid gap-5 max-w-[68ch]">
              {reads.map((r) => (
                <li key={r.slug}>
                  <Link href={`/writing/${r.slug}`} className="inline-block py-1 font-semibold leading-snug hover:text-[var(--accent)] transition-colors">
                    {r.title}
                  </Link>
                  <p className="mt-1 t-sm text-[var(--mid)] leading-relaxed">{r.summary}</p>
                </li>
              ))}
            </ul>
          </>
        )}

        <h2 className="h3 mt-16">Other guides</h2>
        <ul className="shop-more mt-4">
          {others.map((p) => (
            <li key={p.id}>
              <Link href={`/shop/${DETAILS[p.id].slug}`} className="tile shop-mini" style={{ ["--tint" as string]: p.tint }}>
                <img src={p.img} srcSet={srcSet(p.img, 480, 960)} sizes="280px" alt={`Cover of ${p.name}`} width={960} height={540} loading="lazy" decoding="async" />
                <span className="mono t-xs text-[var(--faint)]"><Money id={p.id} price={p.price} className="" /> · {p.pages}</span>
                <span className="font-semibold leading-snug">{p.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
