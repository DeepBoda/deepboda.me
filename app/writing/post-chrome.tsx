"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { relatedPosts, sortedPosts } from "@/lib/posts";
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
