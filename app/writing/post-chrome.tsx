"use client";

import Link from "next/link";
import Money from "@/app/money";
import GeoSwap from "@/app/geo-swap";
import { OwnedGate } from "@/app/owned";
import { INR, INR_SALE, PAY_INR, rupees } from "@/lib/inr";
import { DEADLINES, stamp } from "@/lib/deadlines-2027";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { relatedPosts, sortedPosts } from "@/lib/posts";
import { SHOP } from "@/lib/shop";
import { SALE } from "@/lib/sale";
import { DETAILS } from "@/lib/shop-details";
import { ALL_LESSONS, TRACKS } from "@/lib/learn";

/** Thin accent rule under the nav that fills as you read. */
export function ReadingProgress() {
  const [pct, setPct] = useState(0);

  useEffect(() => {
    const on = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setPct(max > 0 ? Math.min(1, window.scrollY / max) : 0);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed top-16 left-0 right-0 h-[2px] z-40 pointer-events-none"
    >
      <div
        className="h-full origin-left bg-[var(--accent)]"
        style={{ transform: `scaleX(${pct})` }}
      />
    </div>
  );
}

/** Three posts on the same problem, so an article is never a dead end. */
export function ReadNext() {
  /* some hosts serve /writing/x/ with a trailing slash; strip it before the
     lookup or the list renders empty and hydration fails */
  const slug = usePathname().replace(/\/+$/, "").split("/").pop() ?? "";
  const posts = relatedPosts(slug);
  if (!posts.length) return null;

  return (
    <nav aria-labelledby="read-next" className="mt-14 max-w-[68ch]">
      <h2 id="read-next" className="eyebrow">Read next</h2>
      <ul className="mt-4 grid gap-3">
        {posts.map((p, i) => (
          <li key={p.slug}>
            <Link
              href={`/writing/${p.slug}`}
              className="layer-card group pad block"
              style={{ ["--tint" as string]: `var(${["--l2", "--l5", "--l4"][i % 3]})` }}
            >
              <span className="block font-semibold tracking-[-0.028em] leading-snug group-hover:text-[var(--accent)] transition-colors">
                {p.title}
              </span>
              <span className="mt-2 block t-sm text-[var(--mid)] leading-relaxed line-clamp-2">
                {p.summary}
              </span>
              <span className="mono mt-3 block t-xs text-[var(--faint)]">{p.read}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/* End of an article: the guide that fits the topic, free ones first.
   Kubernetes and anything without its own guide get the free sampler,
   Flutter/Android gets the free Play guide. A paid guide also links a free one. */
const NUDGE: Record<string, string> = {
  Flutter: "play",
  Android: "play",
  Apple: "apple",
  Docker: "docker",
  Nginx: "nginx",
  Kubernetes: "sampler",
  Linux: "linux",
};
/** If the post is a lesson in /learn, point at its checkpoint. */
export function LearnNudge() {
  const path = usePathname().replace(/\/+$/, "");
  const lesson = ALL_LESSONS.find((l) => `/writing/${l.slug}` === path);
  if (!lesson) return null;
  const track = TRACKS.find((t) => t.id === lesson.track);
  const n = lesson.questions.length;
  return (
    <Link
      href={`/learn#${lesson.slug}`}
      className="lr-nudge mt-10 max-w-[68ch]"
      style={{ ["--tint" as string]: `var(${track?.tint ?? "--l3"})` }}
    >
      <span className="mono lr-nudge-k">Checkpoint · {n} questions · XP</span>
      <span className="font-semibold">Did it stick? Take the quiz for this post.</span>
      <span className="t-sm text-[var(--soft)]">
        Lesson in the free course: {track?.title}
      </span>
    </Link>
  );
}

/* the page from the guide that fits the post best. files: public/shop/pages */
const PAGE: Record<string, { file: string; title: string }> = {
  sampler: { file: "sampler-3", title: "the CrashLoopBackOff page" },
  linux: { file: "linux-7", title: "a service that comes back by itself" },
  docker: { file: "docker-16", title: "the page about the 1.88 GB image" },
  nginx: { file: "nginx-4", title: "the 502 page" },
  play: { file: "play-5", title: "the four checks before you upload" },
  apple: { file: "apple-2", title: "which certificate you need" },
  kb16: { file: "kb16-6", title: "what each fix really fixed" },
};

/* posts that have their own kit, before the tag rule */
const BY_SLUG: Record<string, string> = {
  "fix-16kb-flutter": "kb16",
  "zipalign-16kb-said-ok": "kb16",
};

export function ShopNudge() {
  const path = usePathname().replace(/\/+$/, "");
  const post = sortedPosts().find((p) => `/writing/${p.slug}` === path);
  if (!post) return null;
  /* the post's first tag that has a guide wins, so an Nginx post tagged Docker gets Nginx */
  const match = BY_SLUG[post.slug] ?? post.tags.map((t) => NUDGE[t]).find(Boolean);
  const id = match ?? "linux";
  const item = SHOP.find((s) => s.id === id);
  if (!item) return null;
  const href = `/shop/${DETAILS[item.id].slug}`;
  const pdf = item.price === "Free" ? item.files?.[0] : undefined;
  const page = PAGE[id];

  return (
    <aside className="layer-card gcard mt-14 pad max-w-[68ch]" style={{ ["--tint" as string]: item.tint }}>
      {page && (
        <Link href={href} className="gcard-page" data-ev="guide_card" data-ev-guide={id} data-ev-part="page">
          <img src={`/shop/pages/${page.file}-s.webp`} alt={`From the guide: ${page.title}`} width={480} height={679} loading="lazy" decoding="async" />
        </Link>
      )}
      <div>
        <p className="eyebrow">{!match ? <GeoSwap world="Free, for any server" india="For any server" /> : pdf ? <GeoSwap world="Free guide on this" india="A ₹1 guide on this" /> : "The guide on this"}</p>
        <p className="mt-3 font-semibold tracking-[-0.028em] leading-snug">{item.name}</p>
        <p className="mt-2 t-body text-[var(--mid)] leading-relaxed">{PAY_INR && item.inrWhat ? <GeoSwap world={item.what.replace(/^Free\. /, "")} india={item.inrWhat} /> : item.what.replace(/^Free\. /, "")}</p>
        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
          <OwnedGate id={id} compact>
          {pdf && PAY_INR && INR[id] ? (
            <GeoSwap
              world={<a href={pdf.href} download className="btn-primary">Download the free PDF</a>}
              india={<Link href={href} className="btn-primary" data-ev="guide_card" data-ev-guide={id} data-ev-part="button">Get it for {rupees(INR[id].inr)}</Link>}
            />
          ) : pdf ? (
            <a href={pdf.href} download className="btn-primary">Download the free PDF</a>
          ) : (
            <Link href={href} className="btn-primary" data-ev="guide_card" data-ev-guide={id} data-ev-part="button">
              Look inside, <Money id={id} price={item.price} className="" pack={id === "everything"} />
            </Link>
          )}
          </OwnedGate>
          <Link href={pdf ? href : "/shop"} className="link-u t-sm" data-ev="guide_card" data-ev-guide={id} data-ev-part={pdf ? "inside" : "all"}>
            {pdf ? "See what's inside" : PAY_INR ? <GeoSwap world="All guides, 3 are free" india="All guides, 3 are ₹1" /> : "All guides, 3 are free"}
          </Link>
        </div>
        <p className="mt-4 t-sm text-[var(--soft)]">
          {pdf ? <GeoSwap world={`${pdf.size}. No email, no signup.`} india={`${pdf.size}. Pay by UPI, download right away.`} /> : "You can read real pages before you pay."}
        </p>
        <p className="sale-on mt-3 t-sm wt-nudge">
          <b>{SALE.name}:</b> {PAY_INR ? <GeoSwap world={`every guide ${SALE.off}% off till 2 Jan.`} india={`up to ${INR_SALE.upTo}% off till 2 Jan.`} /> : `every guide ${SALE.off}% off till 2 Jan.`} Or{" "}
          <Link href="/shop/devops-a-to-z" className="link-u" data-ev="guide_card" data-ev-guide="everything" data-ev-part="sale">
            all 9 guides and every lab for {PAY_INR ? <GeoSwap world={SALE.pack.sale} india={INR_SALE.pack} /> : SALE.pack.sale}
          </Link>
          .
        </p>
      </div>
    </aside>
  );
}

/* posts whose topic has a fixed 2027 date: one quiet line pointing at the list */
const DUE: Record<string, string> = {
  "node-22-to-24-docker": "node22-eol",
  "docker-stop-npm-start-sigterm": "node22-eol",
  "node-oomkilled-heap": "node22-eol",
  "developer-id-1-feb-2027": "apple-developer-id",
  "crashloop-says-running": "k8s-135-eol",
  "hpa-not-scaling-missing-cpu-request": "k8s-135-eol",
  "imagepullbackoff-pull-access-denied": "k8s-135-eol",
  "pod-pending-nodes-are-available": "k8s-135-eol",
  "kubernetes-ladder": "k8s-135-eol",
};

export function DeadlineNudge() {
  const slug = usePathname().replace(/\/+$/, "").split("/").pop() ?? "";
  const d = DEADLINES.find((x) => x.id === DUE[slug]);
  if (!d) return null;
  return (
    <p className="dl-nudge mt-10 max-w-[68ch] t-sm">
      <span className="dl-nudge-k mono">2027</span>
      <span>
        {d.title}: <strong className="font-semibold text-[var(--ink)]">{stamp(d).replace(/\b([A-Z])([A-Z]+)\b/g, (_, a, b) => a + b.toLowerCase())}</strong>.{" "}
        <Link href={`/deadlines-2027#${d.id}`} className="link-u text-[var(--ink)]" data-ev="deadlines_post">
          See all {DEADLINES.length} dates for 2027
        </Link>
      </span>
    </p>
  );
}
