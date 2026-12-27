"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function UiEffects() {
  const path = usePathname();

  useEffect(() => {
    /* declared here, not inside the timeout, so the effect's own cleanup can
       reach it. It used to live inside the setTimeout callback: the outer
       effect only ever returned clearTimeout(timer), so every listener
       attached below leaked on every navigation. */
    const cleanups: (() => void)[] = [];
    let cancelled = false;

    // wait for the DOM to settle after a page transition
    const timer = setTimeout(() => {
      if (cancelled) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (window.matchMedia("(pointer: coarse)").matches) return; // skip on touch devices

      // 1. Magnetic Buttons. A small eased follow on the CSS translate
      // property, so it never fights a transform the stylesheet sets. This
      // used to load gsap (71 KB) on every page just for this.
      const buttons = document.querySelectorAll<HTMLElement>(".btn, .btn-primary");
      buttons.forEach((btn) => {
        let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
        const step = () => {
          x += (tx - x) * 0.18;
          y += (ty - y) * 0.18;
          if (Math.abs(tx - x) < 0.1 && Math.abs(ty - y) < 0.1) { x = tx; y = ty; raf = 0; }
          btn.style.translate = x || y ? `${x.toFixed(2)}px ${y.toFixed(2)}px` : "";
          if (raf) raf = requestAnimationFrame(step);
        };
        const go = () => { if (!raf) raf = requestAnimationFrame(step); };

        const onMouseMove = (e: MouseEvent) => {
          const { width, height, left, top } = btn.getBoundingClientRect();
          tx = (e.clientX - (left + width / 2)) * 0.4;
          ty = (e.clientY - (top + height / 2)) * 0.4;
          go();
        };
        const onMouseLeave = () => { tx = 0; ty = 0; go(); };

        btn.addEventListener("mousemove", onMouseMove);
        btn.addEventListener("mouseleave", onMouseLeave);

        cleanups.push(() => {
          btn.removeEventListener("mousemove", onMouseMove);
          btn.removeEventListener("mouseleave", onMouseLeave);
          cancelAnimationFrame(raf);
          btn.style.translate = "";
        });
      });

      // 2. Spotlight effect for layer-cards
      const cards = document.querySelectorAll<HTMLElement>(".layer-card, .tile, .stat-card");
      cards.forEach((card) => {
        const onMouseMove = (e: MouseEvent) => {
          const rect = card.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          card.style.setProperty("--mouse-x", `${x}px`);
          card.style.setProperty("--mouse-y", `${y}px`);
        };

        card.addEventListener("mousemove", onMouseMove);
        cleanups.push(() => {
          card.removeEventListener("mousemove", onMouseMove);
        });
      });
    }, 100);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      cleanups.forEach((c) => c());
    };
  }, [path]);

  return null;
}
