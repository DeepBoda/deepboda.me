import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/content";
import { RECEIPTS } from "@/lib/receipts";

export const metadata: Metadata = {
  title: "Kubernetes YAML fixes: real before and after",
  description:
    "Real lines from production Kubernetes files: memory limits, a dead annotation, the ALB move for HTTP/2 and an IRSA trust policy. Client names cut, nothing made up.",
  alternates: { canonical: `${SITE.url}/receipts` },
  openGraph: {
    title: "Receipts: the actual diffs",
    url: `${SITE.url}/receipts`,
    images: ["/og/receipts.png"],
  },
  twitter: { card: "summary_large_image", images: ["/og/receipts.png"] },
};

export default function Receipts() {
  const added = RECEIPTS.reduce((n, r) => n + r.lines.filter((l) => l.t === "+").length, 0);
  const removed = RECEIPTS.reduce((n, r) => n + r.lines.filter((l) => l.t === "-").length, 0);

  return (
    <main id="top">
      <section
        className="wrap page-head pb-10 grid-bg glow"
        style={{ ["--tint" as string]: "var(--l2)" }}
      >
        <p className="eyebrow reveal">Receipts</p>
        <h1 className="h2 mt-4 max-w-[17ch] reveal">
          Anyone can write &ldquo;optimised Kubernetes&rdquo; on a CV.
        </h1>
        <p className="lede mt-5 max-w-[58ch] reveal">
          So here are the actual lines I changed, from the actual files. Client
          names, account IDs and certificate ARNs are cut out and each file is
          trimmed to the part that matters. Including the line I wrote that did
          nothing at all.
        </p>
        <p className="mt-6 mono text-[var(--soft)] reveal">
          {RECEIPTS.length} receipts ·{" "}
          <span className="rc-add">+{added}</span>{" "}
          <span className="rc-del">-{removed}</span> · 1 line I am not proud of
        </p>
      </section>

      <div className="wrap pb-16 rc-layout">
        <nav aria-label="Receipts" className="rc-index">
          <p className="eyebrow">In this file</p>
          <ol className="mt-4">
            {RECEIPTS.map((r, i) => (
              <li key={r.id} style={{ ["--tint" as string]: r.tint }}>
                <a href={`#${r.id}`}>
                  <span className="mono">{String(i + 1).padStart(2, "0")}</span>
                  <span>{r.title}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="min-w-0 rc-list">
          {RECEIPTS.map((r, i) => (
            <article key={r.id} id={r.id} className="rc reveal" style={{ ["--tint" as string]: r.tint }}>
              <header>
                <p className="mono text-[var(--faint)]">
                  {String(i + 1).padStart(2, "0")} · {r.where}
                </p>
                <h2 className="h3-lg mt-2 tracking-[-0.03em]">{r.title}</h2>
                <p className="rc-found serif-i mt-3">{r.found}</p>
              </header>

              <figure className="rc-diff mt-6">
                <figcaption className="rc-bar">
                  <span className="mono">{r.file}</span>
                  <span className="mono">
                    {r.lines.some((l) => l.t === "!") ? (
                      <span className="rc-warn">dead config</span>
                    ) : (
                      <>
                        <span className="rc-add">+{r.lines.filter((l) => l.t === "+").length}</span>{" "}
                        <span className="rc-del">-{r.lines.filter((l) => l.t === "-").length}</span>
                      </>
                    )}
                  </span>
                </figcaption>
                <div className="rc-scroll">
                  <pre className="rc-code">
                    {r.lines.map((l, k) => (
                      <span key={k} className="rc-line" data-t={l.t}>
                        <span className="rc-g" aria-hidden="true">
                          {l.t === " " ? "" : l.t}
                        </span>
                        <span className="sr-only">
                          {l.t === "+" ? "added: " : l.t === "-" ? "removed: " : l.t === "!" ? "dead line: " : ""}
                        </span>
                        {l.s}
                        {"\n"}
                      </span>
                    ))}
                  </pre>
                </div>
              </figure>

              <div className="rc-body mt-6">
                {r.body.map((p, k) => (
                  <p key={k}>{p}</p>
                ))}
              </div>

              {r.check && (
                <div className="rc-check mt-6">
                  <span className="mono text-[var(--faint)]">proof</span>
                  <code className="mono">$ {r.check.cmd}</code>
                  <span className="mono rc-out">{r.check.out}</span>
                </div>
              )}
            </article>
          ))}

          <aside className="rc-end card pad-lg">
            <p className="eyebrow">Same cluster, other side</p>
            <p className="mt-3 text-[var(--mid)] leading-relaxed max-w-[60ch]">
              The Redis limits and the HTTP/2 move are also rounds in the
              on-call game, where you get the alert first and the answer after.
              Reading the fix is easy. Finding it with a clock running is the
              actual job.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/play" className="btn-primary">
                Play on call <span aria-hidden="true">&rarr;</span>
              </Link>
              <Link href="/hire" className="btn">
                Hire me
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
