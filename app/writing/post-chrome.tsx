"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { sortedPosts } from "@/lib/posts";
import { SHOP } from "@/lib/shop";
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

/** Previous and next post, so an article is never a dead end. */
export function PostNav() {
  const path = usePathname();
  const posts = sortedPosts();
  /* some hosts serve /writing/x/ with a trailing slash; without this the
     lookup missed, the nav rendered empty, and hydration failed */
  const here = path.replace(/\/+$/, "");
  const i = posts.findIndex((p) => `/writing/${p.slug}` === here);
  if (i === -1) return null;

  const newer = i > 0 ? posts[i - 1] : null;
  const older = i < posts.length - 1 ? posts[i + 1] : null;
  if (!newer && !older) return null;
  /* a lone card fills the row instead of floating against an empty column */
  const both = Boolean(newer && older);

  return (
    <nav
      aria-label="More writing"
      className={`mt-14 grid gap-4 max-w-[68ch] ${
        both ? "sm:grid-cols-2" : "grid-cols-1"
      }`}
    >
      {newer ? (
        <Link
          href={`/writing/${newer.slug}`}
          className="layer-card group pad"
          style={{ ["--tint" as string]: "var(--l2)" }}
        >
          <span className="eyebrow flex items-center gap-2">
            <span aria-hidden="true">←</span> Newer
          </span>
          <span className="mt-3 block font-semibold tracking-[-0.028em] leading-snug group-hover:text-[var(--accent)] transition-colors">
            {newer.title}
          </span>
          <span className="mono mt-3 block t-xs text-[var(--faint)]">
            {newer.read}
          </span>
        </Link>
      ) : null}

      {older && (
        <Link
          href={`/writing/${older.slug}`}
          className={`layer-card group pad ${both ? "sm:text-right" : ""}`}
          style={{ ["--tint" as string]: "var(--l5)" }}
        >
          <span
            className={`eyebrow flex items-center gap-2 ${
              both ? "sm:justify-end" : ""
            }`}
          >
            Older <span aria-hidden="true">→</span>
          </span>
          <span className="mt-3 block font-semibold tracking-[-0.028em] leading-snug group-hover:text-[var(--accent)] transition-colors">
            {older.title}
          </span>
          <span className="mono mt-3 block t-xs text-[var(--faint)]">
            {older.read}
          </span>
        </Link>
      )}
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

export function ShopNudge() {
  const path = usePathname().replace(/\/+$/, "");
  const post = sortedPosts().find((p) => `/writing/${p.slug}` === path);
  if (!post) return null;
  /* the post's first tag that has a guide wins, so an Nginx post tagged Docker gets Nginx */
  const id = post.tags.map((t) => NUDGE[t]).find(Boolean) ?? "sampler";
  const item = SHOP.find((s) => s.id === id);
  if (!item) return null;
  const free = item.price === "Free" ? null : SHOP.find((s) => s.id === "sampler");

  return (
    <aside
      className="layer-card mt-14 pad max-w-[68ch]"
      style={{ ["--tint" as string]: item.tint }}
    >
      <p className="eyebrow">If you want to break things yourself</p>
      <p className="mt-3 font-semibold tracking-[-0.028em] leading-snug">
        {item.name}, {item.price}
      </p>
      <p className="mt-2 text-[var(--mid)] leading-relaxed">{item.what}</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <Link
          href={`/shop/${DETAILS[item.id].slug}`}
          className="inline-flex items-center h-10 px-5 rounded-full bg-[var(--ink)] text-[var(--bg)] font-medium t-sm hover:opacity-90 transition-opacity"
        >
          See the guide
        </Link>
        <Link
          href="/shop"
          className="inline-flex items-center h-10 px-5 rounded-full border border-[var(--line)] font-medium t-sm hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
        >
          All guides
        </Link>
      </div>
      {free && (
        <p className="mt-4 t-sm text-[var(--mid)]">
          Want to see the format first? Start with the{" "}
          <Link
            href={`/shop/${DETAILS[free.id].slug}`}
            className="text-[var(--ink)] underline underline-offset-4 hover:text-[var(--accent)] transition-colors"
          >
            {free.name}
          </Link>
          .
        </p>
      )}
    </aside>
  );
}
