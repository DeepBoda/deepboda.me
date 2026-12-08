import Link from "next/link";
import { SITE } from "@/lib/content";
import { sortedPosts } from "@/lib/posts";
import { RECEIPTS } from "@/lib/receipts";
import { SITE_LOG } from "@/lib/site-log";
import CopyLine from "./copy-line";

/* The home page at a glance. Every tile is real and every tile goes somewhere. */
export default function Bento() {
  const latest = sortedPosts()[0];
  const fixes = SITE_LOG.commits.filter((c) => c.kind === "fix").length;
  const commits = SITE_LOG.commits.length + SITE_LOG.hidden;
  const diff = RECEIPTS[0].lines.filter((l) => l.t !== " ").slice(0, 4);

  return (
    <section className="section bento-sec" aria-label="At a glance">
      <div className="wrap">
        <p className="eyebrow reveal">At a glance</p>
        <h2 className="h2 mt-4 max-w-[18ch] reveal">Infrastructure, and the code on top of it.</h2>

        <div className="bento mt-10 reveal-slow">
          {/* now */}
          <div className="bento-card bento-now tile" style={{ ["--tint" as string]: "var(--l6)" }}>
            <span className="bento-live" aria-hidden="true" />
            <p className="bento-k">Right now</p>
            <p className="bento-big mt-3">{SITE.available}.</p>
            <p className="mt-3 text-[var(--mid)] leading-relaxed max-w-[36ch]">
              Senior DevOps and full-stack. Remote from anywhere, or onsite in
              Ahmedabad, Gandhinagar or Rajkot. Notice already served.
            </p>
            <div className="mt-auto pt-7 flex flex-wrap gap-2.5">
              <a href={`mailto:${SITE.email}`} className="btn-primary">Get in touch</a>
              <a href={SITE.cv} className="btn" target="_blank" rel="noopener noreferrer">CV <span className="mono t-xs text-[var(--faint)]">PDF</span></a>
            </div>
          </div>

          {/* receipts */}
          <Link href="/receipts" className="bento-card bento-wide tile" style={{ ["--tint" as string]: "var(--l2)" }}>
            <p className="bento-k">Receipts</p>
            <p className="bento-t mt-2">The actual diffs from production.</p>
            <pre className="bento-diff mt-4" aria-hidden="true">
              {diff.map((l, i) => (
                <span key={i} data-t={l.t}>{(l.t === "+" ? "+ " : l.t === "-" ? "- " : "! ") + l.s.trim()}{"\n"}</span>
              ))}
            </pre>
            <span className="bento-go" aria-hidden="true">&rarr;</span>
          </Link>

          {/* game */}
          <Link href="/play" className="bento-card tile" style={{ ["--tint" as string]: "var(--l4)" }}>
            <p className="bento-k">Play</p>
            <p className="bento-t mt-2">On call. 8 alerts, 25 seconds each.</p>
            <span className="bento-pager mt-auto" aria-hidden="true">
              <i /> redis-0 OOMKilled
            </span>
          </Link>

          {/* curl */}
          <div className="bento-card bento-term tile" style={{ ["--tint" as string]: "var(--l3)" }}>
            <p className="bento-k">From a terminal</p>
            <CopyLine text="curl deepboda.in/cv.txt" />
            <p className="mt-auto t-sm text-[var(--soft)]">The whole CV, plain text.</p>
          </div>

          {/* writing */}
          <Link href={`/writing/${latest.slug}`} className="bento-card bento-wide tile" style={{ ["--tint" as string]: "var(--l1)" }}>
            <p className="bento-k">Latest writing · {latest.read}</p>
            <p className="bento-t mt-2 max-w-[30ch]">{latest.title}</p>
            <p className="mt-2 pr-10 t-sm text-[var(--soft)] max-w-[52ch] line-clamp-2">{latest.summary}</p>
            <span className="bento-go" aria-hidden="true">&rarr;</span>
          </Link>

          {/* both sides */}
          <div className="bento-card tile" style={{ ["--tint" as string]: "var(--l5)" }}>
            <p className="bento-k">Both sides</p>
            <ul className="bento-chips mt-3">
              {["AWS", "Kubernetes", "Terraform", "ArgoCD", "Node.js", "Next.js", "React", "PostgreSQL"].map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>

          {/* site log */}
          <Link href="/log" className="bento-card tile" style={{ ["--tint" as string]: "var(--l6)" }}>
            <p className="bento-k">This site</p>
            <p className="bento-big mt-2">{commits}</p>
            <p className="t-sm text-[var(--soft)]">commits, {fixes} of them fixes. All public.</p>
          </Link>
        </div>
      </div>
    </section>
  );
}
