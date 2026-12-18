"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Peek } from "@/lib/peeks";
import { MENU_TOGGLE_EVENT } from "@/app/smooth-scroll";

/* Loose pages from the guide on the desk. Tap one to read it full size,
   tap the open page to zoom. A native dialog, so Esc, focus trap and the
   backdrop come from the browser. */
export default function PeekPages({ pages, id, heading }: { pages: Peek[]; id: string; heading: string }) {
  const dlg = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const [zoom, setZoom] = useState(false);

  const go = useCallback(
    (n: number) => {
      setAt((n + pages.length) % pages.length);
      setZoom(false);
      body.current?.scrollTo(0, 0);
    },
    [pages.length]
  );

  const open = (n: number) => {
    go(n);
    dlg.current?.showModal();
    document.documentElement.style.overflow = "hidden";
    window.dispatchEvent(new CustomEvent(MENU_TOGGLE_EVENT, { detail: { open: true } }));
  };

  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    const unlock = () => {
      document.documentElement.style.overflow = "";
      window.dispatchEvent(new CustomEvent(MENU_TOGGLE_EVENT, { detail: { open: false } }));
    };
    d.addEventListener("close", unlock);
    return () => {
      d.removeEventListener("close", unlock);
      unlock();
    };
  }, []);

  const p = pages[at];

  return (
    <section className="peek mt-14" aria-labelledby="peek-h">
      <h2 id="peek-h" className="h3">{heading}</h2>
      <p className="mt-2 text-[var(--mid)]">Real pages, not mockups. Tap one to read it.</p>
      <ul className="peek-row mt-6">
        {pages.map((q, i) => (
          <li key={q.file}>
            <button
              type="button"
              className="peek-page"
              onClick={() => open(i)}
              data-ev="peek_open"
              data-ev-product={id}
              data-ev-file={q.file}
              aria-label={`Open page: ${q.title}`}
            >
              <img src={`/shop/pages/${q.file}-s.webp`} alt="" width={480} height={679} loading="lazy" decoding="async" />
            </button>
            <span className="peek-note" aria-hidden="true">{q.note}</span>
          </li>
        ))}
      </ul>

      <dialog
        ref={dlg}
        className="peek-dlg"
        aria-label={p.title}
        data-lenis-prevent
        onClick={(e) => {
          if (e.target === dlg.current) dlg.current?.close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(at + 1);
          if (e.key === "ArrowLeft") go(at - 1);
        }}
      >
        <div className="peek-top">
          <p className="peek-title">{p.title}</p>
          <button type="button" className="peek-btn" onClick={() => dlg.current?.close()} aria-label="Close">
            <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          </button>
        </div>
        <div className="peek-body" ref={body} data-lenis-prevent tabIndex={0} role="group" aria-label="Page, scrollable">
          <button
            type="button"
            className="peek-zoom"
            data-zoom={zoom}
            onClick={() => setZoom((z) => !z)}
            aria-label={zoom ? "Zoom out" : "Zoom in"}
          >
            <img src={`/shop/pages/${p.file}.webp`} alt={`Page from the guide: ${p.title}`} width={1400} height={1980} decoding="async" loading="lazy" />
          </button>
        </div>
        <div className="peek-nav">
          <button type="button" className="peek-btn" onClick={() => go(at - 1)} aria-label="Previous page">
            <span aria-hidden="true">&larr;</span>
          </button>
          <span className="mono t-xs" aria-live="polite">{at + 1} of {pages.length} · tap the page to zoom</span>
          <button type="button" className="peek-btn" onClick={() => go(at + 1)} aria-label="Next page">
            <span aria-hidden="true">&rarr;</span>
          </button>
        </div>
      </dialog>
    </section>
  );
}
