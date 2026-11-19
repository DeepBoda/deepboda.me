"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

/* A thin bar at the top while the next page loads. Starts on the click,
   finishes when the new path mounts. Lives in the root layout, outside the
   page template, so nothing inside a page can move it. */
export default function RouteProgress() {
  const path = usePathname();
  const [state, setState] = useState<"idle" | "run" | "done">("idle");
  const last = useRef(path);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement | null)?.closest("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const href = a.getAttribute("href") || "";
      if (!href.startsWith("/") || href.startsWith("//")) return;
      const url = new URL(href, location.href);
      if (url.pathname.replace(/\/$/, "") === location.pathname.replace(/\/$/, "")) return;
      if (/\.(pdf|txt|xml|png|jpg|webp)$/i.test(url.pathname)) return;
      setState("run");
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  useEffect(() => {
    if (path === last.current) return;
    last.current = path;
    setState("done");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 450);
  }, [path]);

  return <div className="route-bar" data-state={state} aria-hidden="true" />;
}
