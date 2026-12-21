import Crumbs from "@/app/crumbs";
import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/content";
import { LAYER_META, ROUNDS, ROUND_COUNT, type Layer } from "@/lib/oncall";
import Game from "./game";

export const metadata: Metadata = {
  title: "On call: a DevOps incident game",
  description:
    "Eight production alerts, 25 seconds each. Read the evidence, find the layer that broke. Every round is a real failure from AWS, Kubernetes and Terraform work.",
  alternates: { canonical: `${SITE.url}/play` },
  openGraph: {
    title: "On call: can you find what broke?",
    description:
      "Eight production alerts, 25 seconds each. Every round is a real failure, with the fix.",
    url: `${SITE.url}/play`,
    images: ["/og/play.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "On call: can you find what broke?",
    images: ["/og/play.png"],
  },
};

export default function Play() {
  const count = (Object.keys(LAYER_META) as Layer[]).map((k) => ({
    k,
    n: ROUNDS.filter((r) => r.layer === k).length,
  }));

  return (
    <main id="top">
      <Crumbs name="On call game" path="/play" />
      <section
        className="wrap page-head pb-8 grid-bg glow"
        style={{ ["--tint" as string]: "var(--l4)" }}
      >
        <p className="eyebrow reveal">Play</p>
        <h1 className="h2 mt-4 max-w-[18ch] reveal">
          On call. Find what broke before the pager does it again.
        </h1>
        <p className="lede mt-5 max-w-[58ch] reveal">
          Every failure here is something I fixed in production or wrote about
          on this site. The alerts are rebuilt from memory and my notes, the
          causes and the fixes are real. Same kind of evidence I had: the curl,
          the kubectl output, the terraform plan. Each shift deals {ROUND_COUNT} of the {ROUNDS.length}, so the next one is different.
        </p>
      </section>

      <section className="wrap pb-8">
        <Link href="/play/lab" className="ow-promo reveal">
          <span className="mono ow-promo-k">New · Break it, fix it</span>
          <span className="ow-promo-t">Watch traffic flow through a live system, then fix it when it breaks.</span>
          <span className="ow-promo-b">Seven scenarios: bad deploy, OOMKilled, stale nginx upstream, full disk, market-open spike, expired certificate, and rolling vs blue/green vs canary.</span>
          <span className="mono ow-promo-go">Play →</span>
        </Link>
      </section>

      <section className="wrap pb-10 md:pb-14">
        <Game />
      </section>

      <section className="section border-t border-[var(--hair)]">
        <div className="wrap grid lg:grid-cols-[0.9fr_1.1fr] gap-10 lg:gap-16 items-start">
          <div>
            <p className="eyebrow">Why a game</p>
            <h2 className="h2 mt-4 max-w-[16ch]">Reading about incidents does not stick.</h2>
            <p className="mt-5 text-[var(--mid)] leading-relaxed max-w-[48ch]">
              Guessing wrong with the clock running does. Most of these took me
              longer than 25 seconds the first time, some took a whole night. If
              you run production, a few will feel familiar. If you hire for it,
              ask your candidates these.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/writing/where-it-breaks" className="btn">
                Where it actually breaks
              </Link>
              <Link href="/hire" className="btn-primary">
                Work with me
              </Link>
            </div>
          </div>

          <ul className="oc-legend">
            {count.map(({ k, n }) => (
              <li key={k} style={{ ["--tint" as string]: LAYER_META[k].tint }}>
                <span className="mono text-[var(--faint)]">{LAYER_META[k].n}</span>
                <span className="font-medium">{LAYER_META[k].name}</span>
                <span className="oc-legend-bar" style={{ ["--w" as string]: n / 3 }} />
                <span className="mono text-[var(--soft)]">
                  {n} {n === 1 ? "alert" : "alerts"}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
