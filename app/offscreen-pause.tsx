"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * The home page alone runs about 95 looping CSS animations (snow, orbs,
 * packets, marquees). Most of them are off screen at any moment, and the
 * ones on the main thread still cost a style pass every frame. This marks
 * each top-level block of the page with data-off while it is well outside
 * the viewport, and the stylesheet pauses animations inside it.
 *
 * Nothing about layout changes: no heights, no content-visibility, so
 * anchors and the scrollbar stay exactly where they were. Scroll-driven
 * reveals are left alone in the CSS, since pausing those would freeze them.
 */
export default function OffscreenPause() {
  const path = usePathname();

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const blocks = Array.from(document.querySelectorAll<HTMLElement>("main > *"));
    if (!blocks.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const el = e.target as HTMLElement;
          if (e.isIntersecting) el.removeAttribute("data-off");
          else el.setAttribute("data-off", "");
        }
      },
      { rootMargin: "300px 0px" }
    );
    blocks.forEach((b) => io.observe(b));

    return () => {
      io.disconnect();
      blocks.forEach((b) => b.removeAttribute("data-off"));
    };
  }, [path]);

  return null;
}
