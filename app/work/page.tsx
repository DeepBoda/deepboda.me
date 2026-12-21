import Crumbs from "@/app/crumbs";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SITE, WORK } from "@/lib/content";

export const metadata: Metadata = {
  title: "Work: live products and Anonymous India",
  description:
    "Live products across travel, fintech, mobile and enterprise, plus Anonymous India, which I own end to end. Infrastructure lead or sole engineer on all of them.",
  alternates: { canonical: `${SITE.url}/work` },
  openGraph: {
    title: "Work: live products and Anonymous India",
    url: `${SITE.url}/work`,
    images: [
      "/og/work.png",
    ],
  },
};

/* one tint per project, cycled from the same six the request path uses,
   so a colour on this page means the same thing it means on the homepage */
const TINTS = ["--l1", "--l2", "--l3", "--l4", "--l5", "--l6", "--l2"];

const FACTS: { k: string; v: string; note: string; tint: string }[] = [
  { k: "01", v: "4.5 yrs", note: "one employer, plus my own product on the side", tint: "--l1" },
  { k: "02", v: "Millions", note: "requests a day on the largest platform", tint: "--l4" },
  { k: "03", v: "2", note: "container platforms in production, EKS and ECS", tint: "--l3" },
  { k: "04", v: "1", note: "product that is entirely mine, shipped solo", tint: "--l6" },
];

export default function WorkPage() {
  return (
    <main id="top" className="wk">
      <Crumbs name="Work" path="/work" />
      {/* ---------- header ---------- */}
      <section className="wrap page-head pb-9 grid-bg glow" style={{ ["--tint" as string]: "var(--l3)" }}>
        <p className="eyebrow reveal">Work</p>
        <h1 className="h2 mt-4 max-w-[20ch] reveal">
          Four and a half years of client platforms, company products, and one of my own.
        </h1>
        <p className="lede mt-5 max-w-[60ch] reveal">
          Sole or lead infrastructure engineer on every one of these, and lead
          backend engineer on most. Client and company names are left out on
          purpose. The decisions are mine to talk about, the names are not. The
          one at the bottom of that list is mine, so it gets its real name.
        </p>
        <p className="wk-redact mono mt-5 reveal" aria-hidden="true">
          client: <span className="wk-bar" /> · product: <span className="wk-bar wk-bar-s" /> · decisions: <b>all mine to talk about</b>
        </p>

        {/* at a glance */}
        <ul className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 reveal">
          {FACTS.map((f) => (
            <li key={f.k} className="stat-card" style={{ ["--tint" as string]: `var(${f.tint})` }}>
              <span className="mono text-[var(--faint)]">{f.k}</span>
              <p className="mt-2 h3-lg md:h3-lg font-bold tracking-[-0.04em] leading-none">
                {f.v}
              </p>
              <p className="mt-2 t-sm text-[var(--soft)] leading-snug">{f.note}</p>
            </li>
          ))}
        </ul>

        {/* jump index, doubles as a contents list */}
        <nav aria-label="Projects" className="mt-10 reveal">
          <ul className="flex gap-2 overflow-x-auto no-scrollbar pb-1 lg:flex-wrap lg:overflow-visible">
            {WORK.map((w, i) => (
              <li key={w.id} className="shrink-0">
                <a
                  href={`#${w.id}`}
                  className="chip hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
                >
                  <span className="mono mr-2 text-[var(--faint)]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {w.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </section>

      {/* ---------- projects ---------- */}
      <div className="wrap pb-4">
        <ol className="wk-files">
          {WORK.map((w, i) => (
            <li
              key={w.id}
              id={w.id}
              className="layer-card wk-file scroll-mt-14 reveal pad-lg"
              data-own={w.id === "anonymous" ? "1" : "0"}
              style={{ ["--tint" as string]: `var(${TINTS[i % TINTS.length]})` }}
            >
              <span aria-hidden="true" className="ghost-n">
                {String(i + 1).padStart(2, "0")}
              </span>

              <div className="grid lg:grid-cols-[1fr_248px] gap-8 lg:gap-12">
                <div className="min-w-0">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="tint-dot" aria-hidden="true" />
                    <span className="chip">{w.kind}</span>
                    {w.scale && (
                      <span
                        className="mono font-medium"
                        style={{ color: "color-mix(in oklab, var(--tint) 70%, var(--ink))" }}
                      >
                        {w.scale}
                      </span>
                    )}
                  </div>

                  <h2 className="mt-3.5 h3-lg font-semibold tracking-[-0.035em] leading-tight">
                    {w.caseStudy ? (
                      <Link
                        href={w.caseStudy}
                        className="group inline-flex items-baseline gap-2.5 hover:text-[var(--accent)] transition-colors"
                      >
                        {w.name}
                        <span
                          aria-hidden="true"
                          className="text-[0.7em] text-[var(--faint)] transition-transform duration-300 group-hover:translate-x-1"
                        >
                          &rarr;
                        </span>
                      </Link>
                    ) : (
                      w.name
                    )}
                  </h2>
                  {w.caseStudy && (
                    <p className="mt-1.5">
                      <Link
                        href={w.caseStudy}
                        className="hit mono t-xs link-u"
                        style={{ color: "color-mix(in oklab, var(--tint) 70%, var(--ink))" }}
                      >
                        Read the full case study
                      </Link>
                    </p>
                  )}
                  <p className="mt-2 text-[var(--soft)] max-w-[52ch]">{w.summary}</p>

                  {w.image && (
                    <figure className="mt-7 rounded-xl border border-[var(--line)] overflow-hidden bg-[var(--bg)]">
                      <div className="flex items-center gap-1.5 px-3.5 h-9 border-b border-[var(--hair)] bg-[var(--bg-raised)]">
                        <span className="w-2.5 h-2.5 rounded-full bg-[var(--line)]" />
                        <span className="w-2.5 h-2.5 rounded-full bg-[var(--line)]" />
                        <span className="w-2.5 h-2.5 rounded-full bg-[var(--line)]" />
                        <span className="mono ml-2.5 t-xs text-[var(--faint)] truncate">
                          {w.id}.architecture
                        </span>
                        {/* on a phone the diagram is too small to read in place */}
                        <a
                          href={w.image}
                          target="_blank"
                          rel="noopener"
                          className="hit ml-auto shrink-0 mono t-xs text-[var(--faint)] hover:text-[var(--accent)] transition-colors"
                        >
                          Full size ↗
                        </a>
                      </div>
                      <a href={w.image} target="_blank" rel="noopener" className="block cursor-zoom-in" aria-label={`Open the ${w.id} architecture diagram full size`}>
                        <Image
                          src={w.image}
                          alt={w.imageAlt ?? ""}
                          width={1600}
                          height={1200}
                          sizes="(max-width: 1024px) 100vw, 700px"
                          className="w-full h-auto"
                        />
                      </a>
                    </figure>
                  )}

                  <ul className="mt-7 space-y-3.5">
                    {w.points.map((p) => (
                      <li
                        key={p}
                        className="relative pl-6 text-[var(--mid)] leading-relaxed max-w-[62ch] before:absolute before:left-0 before:top-[0.6em] before:w-[7px] before:h-[7px] before:rounded-[2px] before:bg-[var(--tint)]"
                      >
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>

                <aside className="lg:pt-1 lg:border-l lg:border-[var(--line)] lg:pl-8">
                  <p className="eyebrow">Role</p>
                  <p className="mt-2 font-medium leading-snug">{w.role}</p>

                  <p className="eyebrow mt-7">Stack</p>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {w.stack.map((s) => (
                      <li key={s} className="chip">
                        {s}
                      </li>
                    ))}
                  </ul>
                </aside>
              </div>
            </li>
          ))}
        </ol>
      </div>

      {/* ---------- close ---------- */}
      <section className="wrap pb-4 page-end">
        <div className="card pad-lg max-w-[68ch] reveal">
          <h2 className="h3">Want the parts I left out?</h2>
          <p className="mt-3 text-[var(--mid)] leading-relaxed">
            Happy to go through any of these properly on a call, including the
            decisions I would make differently now and the ones that cost me a
            night. Names of clients stay out of it, the engineering does not.
          </p>
          <a
            href={`mailto:${SITE.email}`}
            className="mt-6 inline-flex items-center gap-2 h-11 px-6 rounded-full bg-[var(--ink)] text-[var(--bg)] font-medium hover:opacity-90 transition-opacity"
          >
            {SITE.email}
            <span aria-hidden="true">→</span>
          </a>
        </div>
      </section>
    </main>
  );
}
