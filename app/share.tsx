"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { SITE } from "@/lib/content";
import { POSTS } from "@/lib/posts";

type Props = { url: string; text: string; title: string; className?: string };

export default function Share({ url, text, title, className = "" }: Props) {
  const [copied, setCopied] = useState(false);
  const [native, setNative] = useState(false);

  useEffect(() => {
    setNative(typeof navigator !== "undefined" && typeof navigator.share === "function");
  }, []);

  const u = encodeURIComponent(url);
  const t = encodeURIComponent(text);
  const links = [
    { label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
    { label: "X", href: `https://x.com/intent/post?text=${t}&url=${u}` },
    { label: "WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}` },
  ];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${text} ${url}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  const share = async () => {
    try {
      await navigator.share({ title, text, url });
    } catch {}
  };

  return (
    <div className={`share ${className}`}>
      {native && (
        <button type="button" onClick={share} className="share-btn share-native">
          Share
        </button>
      )}
      {links.map((l) => (
        <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className="share-btn">
          {l.label}
        </a>
      ))}
      <button type="button" onClick={copy} className="share-btn" aria-live="polite">
        {copied ? "Copied" : "Copy link"}
      </button>
    </div>
  );
}

/* for articles: the layout is shared, so the post is read from the path */
export function PostShare() {
  const path = usePathname().replace(/\/$/, "");
  const post = POSTS.find((p) => `/writing/${p.slug}` === path);
  if (!post) return null;
  return (
    <div className="post-share mt-12 max-w-[68ch]">
      <p className="font-semibold">Useful to someone on your team?</p>
      <Share
        className="mt-3"
        url={`${SITE.url}/writing/${post.slug}`}
        text={post.title}
        title={post.title}
      />
    </div>
  );
}
