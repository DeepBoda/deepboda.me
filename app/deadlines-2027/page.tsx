import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/content";
import { DEADLINES, MONTHS, CHECKED, stamp } from "@/lib/deadlines-2027";
import { SignupForm } from "@/app/forms";
import Crumbs from "@/app/crumbs";
import GeoSwap from "@/app/geo-swap";
import { PAY_INR } from "@/lib/inr";
import NextUp from "./next-up";

const N = DEADLINES.length;

export const metadata: Metadata = {
  title: "2027 end-of-life dates: Node 22, Ubuntu 22.04, EKS, K8s",
  description: `Node 22, Ubuntu 22.04, Lambda, EKS, Kubernetes, Python 3.11, PostgreSQL 15 and Apple Developer ID. ${N} dates checked on vendor pages, with a calendar file.`,
  alternates: { canonical: `${SITE.url}/deadlines-2027` },
  openGraph: {
    type: "article",
    url: `${SITE.url}/deadlines-2027`,
    title: "Every DevOps deadline in 2027, on one page",
    description: `${N} dates where something stops getting fixes, costs more, or stops working. Add them all to your calendar.`,
    images: ["/og/deadlines-2027.png"],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: "Every DevOps deadline in 2027, on one page",
  url: `${SITE.url}/deadlines-2027`,
  datePublished: "2026-12-24",
  dateModified: "2026-12-25",
  author: { "@type": "Person", name: SITE.name, url: SITE.url },
  image: `${SITE.url}/og/deadlines-2027.png`,
  about: ["End of life", "Node.js", "Ubuntu", "AWS Lambda", "Amazon EKS", "Kubernetes", "PostgreSQL", "Python"],
};

const byMonth = MONTHS.map((m, i) => ({
  m,
  items: DEADLINES.filter((d) => Number(d.date.slice(5, 7)) === i + 1),
}));

const TAGS = [...new Set(DEADLINES.map((d) => d.tag))];

export default function Deadlines() {
  return (
    <main id="top">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Crumbs name="2027 deadlines" path="/deadlines-2027" />

      <section className="wrap page-head pb-10 grid-bg glow" style={{ ["--tint" as string]: "var(--l1)" }}>
        <p className="eyebrow">Free · checked {CHECKED}</p>
        <h1 className="h2 dl-h1 mt-4 max-w-[16ch]">Every DevOps deadline in 2027, on one page.</h1>
        <p className="lede mt-5 max-w-[60ch]">
          {N} dates where something stops getting fixes, starts costing more, or stops working. Each one read on the
          vendor&apos;s own page, with what happens and what to do, in plain words.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href="/deadlines-2027.ics" download className="btn-primary" data-ev="deadlines_ics">
            Add all {N} to my calendar
          </a>
          <a href="#remind" className="btn">Email me if a date moves</a>
        </div>
        <p className="mt-3 t-xs text-[var(--faint)]">
          One .ics file. Works with Google Calendar, Apple Calendar and Outlook. Each date reminds you 30 days and 7 days before.
        </p>
        <div className="mt-8">
          <NextUp />
        </div>
      </section>

      {/* the year at a glance: a wall calendar with expiry stamps */}
      <section className="wrap pb-12" aria-label="2027 at a glance">
        <ol className="dl-year">
          {byMonth.map(({ m, items }) => (
            <li key={m} className="dl-month" data-empty={items.length === 0}>
              <span className="dl-month-n mono">{m}</span>
              <span className="dl-dots">
                {items.map((d) => (
                  <a key={d.id} href={`#${d.id}`} className="dl-dot" title={`${stamp(d)} · ${d.tag}`}>
                    <span className="sr-only">{`${stamp(d)}: ${d.tag}`}</span>
                  </a>
                ))}
              </span>
              <span className="dl-month-c t-xs text-[var(--faint)]">{items.length || ""}</span>
            </li>
          ))}
        </ol>
        <p className="mt-4 t-sm text-[var(--soft)]">
          {TAGS.join(" · ")}
        </p>
      </section>

      {/* the plain list: what most people came for, readable without scrolling through cards */}
      <section className="wrap pb-14" aria-labelledby="dl-all">
        <h2 id="dl-all" className="h3">All {N} dates in 2027</h2>
        <div className="dl-table-wrap mt-5">
          <table className="dl-table">
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">What ends</th>
              </tr>
            </thead>
            <tbody>
              {DEADLINES.map((d) => (
                <tr key={d.id}>
                  <td className="mono">{stamp(d)}</td>
                  <td>
                    <a href={`#${d.id}`} className="link-u">{d.title}</a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="wrap pb-6">
        {byMonth
          .filter((x) => x.items.length)
          .map(({ m, items }) => (
            <div key={m} className="dl-group">
              <h2 className="dl-group-h mono">{m} 2027</h2>
              <ul className="dl-list">
                {items.map((d) => (
                  <li key={d.id} id={d.id} className="dl-card scroll-mt-24">
                    <span className="dl-stamp mono" aria-hidden="true">
                      <span className="dl-stamp-k">Best before</span>
                      {stamp(d)}
                    </span>
                    <div className="dl-body">
                      <p className="dl-tag t-xs mono">{d.tag}</p>
                      <h3 className="h4 mt-1.5">
                        {d.title}{" "}
                        <a href={`#${d.id}`} className="dl-anchor" aria-label={`Link to: ${d.title}`}>#</a>
                      </h3>
                      <p className="sr-only">{stamp(d)}</p>
                      <dl className="dl-what">
                        <div>
                          <dt>What happens</dt>
                          <dd>{d.happens}</dd>
                        </div>
                        <div>
                          <dt>What to do</dt>
                          <dd>{d.todo}</dd>
                        </div>
                      </dl>
                      <p className="dl-links t-sm">
                        <a href={d.source.url} target="_blank" rel="noopener noreferrer" className="link-u">
                          Source: {d.source.label}
                        </a>
                        {d.mine ? (
                          <>
                            {" · "}
                            <Link href={d.mine.href} className="link-u text-[var(--ink)]">
                              {/* the free guides cost ₹1 in India, so "free" is dropped there */}
                              {PAY_INR && /\bfree /.test(d.mine.label) ? (
                                <GeoSwap world={d.mine.label} india={d.mine.label.replace(/\bfree /, "")} />
                              ) : (
                                d.mine.label
                              )}
                            </Link>
                          </>
                        ) : null}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
      </section>

      <section className="wrap pb-4 page-end">
        <div className="dl-end">
          <div id="remind" className="scroll-mt-24">
            <SignupForm
              source="deadlines-2027"
              title="Tell me if a date moves."
              note="Vendors move dates. When one on this list changes, or I test an upgrade in a lab, I'll email you. A few emails a year, leave any time."
            />
          </div>
          <div className="dl-missing">
            <p className="h4">Missing a date you care about?</p>
            <p className="mt-2 text-[var(--mid)] leading-relaxed">
              Tell me which one. If it&apos;s on a vendor page, I&apos;ll add it with the source.
            </p>
            <Link href="/contact" className="btn mt-5">Tell me</Link>
            <p className="mt-6 t-xs text-[var(--faint)] leading-relaxed">
              Dates are copied from the pages linked on each card on {CHECKED}. Vendors can change them, and some say so on
              the page. Check the source before you plan a migration around one.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
