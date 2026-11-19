import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/content";
import { BUILD } from "@/lib/build-info";
import { SITE_LOG } from "@/lib/site-log";

export const metadata: Metadata = {
  title: "Site log: every change to this site",
  description:
    "The full commit log of this site, read at build time. The fixes are marked, including the CSP that broke the live site and the Next.js RCE patch.",
  alternates: { canonical: `${SITE.url}/log` },
  openGraph: {
    title: "Site log: every change to this site",
    url: `${SITE.url}/log`,
    images: ["/og/log.png"],
  },
  twitter: { card: "summary_large_image", images: ["/og/log.png"] },
};

const fmtDay = (d: string) =>
  new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
const fmtMonth = (d: string) =>
  new Date(d).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "Asia/Kolkata" });

export default function Log() {
  const { commits, hidden } = SITE_LOG;
  const fixes = commits.filter((c) => c.kind === "fix").length;
  const first = commits[commits.length - 1];
  const last = commits[0];
  const days = first && last
    ? Math.max(1, Math.round((new Date(last.d).getTime() - new Date(first.d).getTime()) / 86400000))
    : 0;
  const busiest = Object.entries(
    commits.reduce<Record<string, number>>((m, c) => {
      const k = c.d.slice(0, 10);
      m[k] = (m[k] ?? 0) + 1;
      return m;
    }, {})
  ).sort((a, b) => b[1] - a[1])[0];

  const months: { name: string; items: typeof commits }[] = [];
  for (const c of commits) {
    const name = fmtMonth(c.d);
    const m = months[months.length - 1];
    if (m && m.name === name) m.items.push(c);
    else months.push({ name, items: [c] });
  }

  return (
    <main id="top">
      <section
        className="wrap page-head pb-10 grid-bg glow"
        style={{ ["--tint" as string]: "var(--l6)" }}
      >
        <p className="eyebrow reveal">Site log</p>
        <h1 className="h2 mt-4 max-w-[18ch] reveal">This site is production too.</h1>
        <p className="lede mt-5 max-w-[58ch] reveal">
          Every commit since the first one, read from git when the site builds.
          The fixes are marked, because a site about running production should
          not hide its own outages. Some of them were on the live site.
        </p>
      </section>

      <section className="wrap pb-6">
        <dl className="lg-stats">
          <div>
            <dt>Commits</dt>
            <dd>{commits.length + hidden}</dd>
          </div>
          <div>
            <dt>Fixes</dt>
            <dd className="text-[var(--accent)]">{fixes}</dd>
          </div>
          <div>
            <dt>Days, first to last</dt>
            <dd>{days}</dd>
          </div>
          <div>
            <dt>Busiest day</dt>
            <dd>
              {busiest ? busiest[1] : 0}
              <span className="mono t-sm text-[var(--faint)] ml-2">{busiest ? fmtDay(busiest[0]) : ""}</span>
            </dd>
          </div>
        </dl>
        <p className="mt-4 mono text-[var(--faint)]">
          this build: {BUILD.sha ?? "local"} · {BUILD.builtAt.slice(0, 10)}
          {hidden > 0 && ` · ${hidden} not shown: CV edits, and names I keep private`}
        </p>
      </section>

      <section className="wrap pb-16">
        {months.map((m) => (
          <div key={m.name} className="lg-month">
            <h2 className="lg-month-h">
              <span>{m.name}</span>
              <span className="mono text-[var(--faint)]">{m.items.length}</span>
            </h2>
            <ol className="lg-list">
              {m.items.map((c) => (
                <li key={c.h} className="lg-row" data-kind={c.kind}>
                  <span className="lg-dot" aria-hidden="true" />
                  <span className="mono lg-date">{fmtDay(c.d)}</span>
                  <span className="lg-msg">
                    {c.kind === "fix" && <span className="lg-tag">fix</span>}
                    {c.s}
                  </span>
                  <a
                    className="mono lg-hash hit"
                    href={`${BUILD.repo}/commit/${c.h}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Commit ${c.h} on GitHub`}
                  >
                    {c.h}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        ))}

        <div className="card pad-lg mt-10">
          <p className="eyebrow">Why bother</p>
          <p className="mt-3 text-[var(--mid)] leading-relaxed max-w-[62ch]">
            A portfolio usually shows the finished thing. This shows the CSP I
            shipped that broke hydration on the live site, the reveal animations
            that died after the first page, and the critical Next.js patch. That
            is what running something looks like. The rest of it is on{" "}
            <Link href="/how-this-site-is-built" className="link-u">
              how this site is built
            </Link>
            .
          </p>
        </div>
      </section>
    </main>
  );
}
