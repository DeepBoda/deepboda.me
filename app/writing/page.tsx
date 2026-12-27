import Crumbs from "@/app/crumbs";
import ErrorFinder from "@/app/error-finder";
import type { Metadata } from "next";
import Link from "next/link";
import { srcSet } from "@/lib/srcset";
import { sortedPosts } from "@/lib/posts";
import { SITE } from "@/lib/content";
import TopicFilter from "./topic-filter";
import Follow from "../follow";
import { Snow } from "../winter";

export const metadata: Metadata = {
  title: "DevOps blog: Kubernetes, Docker, AWS",
  description:
    "Real errors from my lab and from production: CrashLoopBackOff, nginx 502, huge Docker images, Terraform drift, app signing. What broke, the output, the fix.",
  alternates: { canonical: `${SITE.url}/writing` },
  openGraph: {
    title: "Writing on DevOps, Kubernetes and AWS",
    url: `${SITE.url}/writing`,
    images: [
      "/og/writing.png",
    ],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Blog",
  url: `${SITE.url}/writing`,
  name: "Writing by Deep Boda",
  author: { "@id": `${SITE.url}/#person` },
  blogPost: sortedPosts().map((p) => ({
    "@type": "BlogPosting",
    headline: p.title,
    url: `${SITE.url}/writing/${p.slug}`,
    datePublished: p.date,
    dateModified: p.updated ?? p.date,
    image: `${SITE.url}${p.image}`,
    author: { "@id": `${SITE.url}/#person` },
  })),
};

const card = (slug: string) => `/writing/cards/${slug}.webp`;

const TINTS = ["--l4", "--l2", "--l3", "--l1", "--l5", "--l6", "--l2"];

function fmt(d: string) {
  return new Date(d).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function WritingIndex() {
  const posts = sortedPosts();
  const [lead] = posts;

  return (
    <main id="top">
      <Snow n={16} seed={13} />
      <Crumbs name="Writing" path="/writing" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {/* ---------- header ---------- */}
      <section
        className="wrap page-head pb-9 grid-bg glow"
        style={{ ["--tint" as string]: "var(--l4)" }}
      >
        <p className="eyebrow reveal">Writing</p>
        <h1 className="h2 mt-4 max-w-[18ch] reveal">
          Things that broke, and what they cost.
        </h1>
        <p className="lede mt-5 max-w-[56ch] reveal">
          Notes from running production, and from labs where I break things on
          purpose and copy what the terminal actually printed.
        </p>
      </section>

      <div className="wrap pb-12 md:pb-16">
        <ErrorFinder />
      </div>

      {/* ---------- lead post ---------- */}
      <section className="wrap">
        <Link
          href={`/writing/${lead.slug}`}
          className="layer-card group block p-0 overflow-hidden reveal"
          style={{ ["--tint" as string]: `var(${TINTS[0]})` }}
        >
          <div className="grid md:grid-cols-2">
            <div className="relative aspect-[16/10] md:aspect-auto md:min-h-[320px] border-b md:border-b-0 md:border-r border-[var(--hair)] overflow-hidden">
              <img
                src={card(lead.slug)}
                srcSet={srcSet(card(lead.slug), 800, 1600)}
                alt=""
                width={1600}
                height={996}
                fetchPriority="high"
                sizes="(max-width: 768px) 100vw, 560px"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              />
            </div>

            <div className="pad-lg flex flex-col justify-center">
              <div className="flex items-center gap-3">
                <span className="tint-dot" aria-hidden="true" />
                <span className="eyebrow" style={{ color: "color-mix(in oklab, var(--tint) 70%, var(--ink))" }}>
                  Latest
                </span>
              </div>

              <h2 className="mt-4 h3-lg font-semibold tracking-[-0.035em] leading-tight group-hover:text-[var(--accent)] transition-colors">
                {lead.title}
              </h2>

              <p className="mt-3 text-[var(--mid)] leading-relaxed max-w-[46ch]">
                {lead.summary}
              </p>

              <div className="mt-6 flex items-center gap-3 mono text-[var(--faint)]">
                <time dateTime={lead.date}>{fmt(lead.date)}</time>
                <span aria-hidden="true">/</span>
                <span>{lead.read}</span>
                <span
                  aria-hidden="true"
                  className="ml-auto transition-transform duration-300 group-hover:translate-x-1 text-[var(--ink)]"
                >
                  →
                </span>
              </div>
            </div>
          </div>
        </Link>
      </section>

      {/* ---------- everything, filterable ---------- */}
      <section className="wrap pb-4 page-end">
        <TopicFilter
          posts={posts}
          leadSlug={lead.slug}
          small={Object.fromEntries(posts.map((p) => [p.slug, srcSet(card(p.slug), 800, 1600)]))}
        />
        <Follow className="mt-14" where="writing" />
      </section>
    </main>
  );
}
