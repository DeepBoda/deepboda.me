"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SALE } from "@/lib/sale";
import GeoSwap from "./geo-swap";
import { INR_SALE, PAY_INR } from "@/lib/inr";
import { SignupForm } from "./forms";

/* A small card in the corner, never a wall in front of the page.
   - waits until someone has read about half the page, or 30 seconds
   - during a sale: the sale, at most once a day, never on shop pages (they already say it)
   - otherwise: the new-labs email, at most once a week, never again once you sign up
   - Esc or the cross closes it, and it remembers */

/* never over a form, a payment or a rules page */
const SKIP = [/^\/contact/, /^\/inbox/, /^\/privacy/, /^\/deadlines-2027/, /^\/pay/, /^\/downloads/, /^\/terms/, /^\/refund-policy/, /^\/delivery-policy/];
const DAY = 864e5;

function left(end: number) {
  const s = Math.max(0, end - Date.now());
  const d = Math.floor(s / DAY);
  const h = Math.floor((s % DAY) / 36e5);
  const n = (v: number, w: string) => `${v} ${w}${v === 1 ? "" : "s"}`;
  if (d) return h ? `${n(d, "day")} ${n(h, "hr")}` : n(d, "day");
  return h ? n(h, "hr") : n(Math.max(1, Math.floor(s / 6e4)), "min");
}

function track(ev: string, mode: string) {
  const w = window as unknown as { gtag?: (...a: unknown[]) => void };
  w.gtag?.("event", ev, { mode });
}

export default function OfferCard() {
  const path = usePathname();
  const [mode, setMode] = useState<"sale" | "signup" | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
    setMode(null);
    if (SKIP.some((r) => r.test(path))) return;

    const end = Date.parse(SALE.end);
    const saleOn = Date.now() < end;
    let m: "sale" | "signup" | null = null;
    try {
      if (saleOn) m = path.startsWith("/shop") ? null : "sale";
      else if (!localStorage.getItem("db-subscribed")) m = "signup";
      if (!m) return;
      const last = Number(localStorage.getItem(`db-offer-${m}`) || 0);
      if (Date.now() - last < (m === "sale" ? DAY : 7 * DAY)) return;
    } catch {
      return;
    }
    setMode(m);

    let done = false;
    const show = () => {
      if (done) return;
      done = true;
      stop();
      setOpen(true);
      try {
        localStorage.setItem(`db-offer-${m}`, String(Date.now()));
      } catch {}
      track("offer_shown", m!);
    };
    const onScroll = () => {
      const el = document.documentElement;
      if ((el.scrollTop + innerHeight) / el.scrollHeight > 0.45) show();
    };
    const timer = window.setTimeout(show, 30000);
    window.addEventListener("scroll", onScroll, { passive: true });
    const stop = () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
    return stop;
  }, [path]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function close() {
    setOpen(false);
    track("offer_closed", mode ?? "");
  }

  if (!open || !mode) return null;

  return (
    <aside className="ofr-card" role="dialog" aria-modal="false" aria-labelledby="ofr-title" data-mode={mode}>
      <button type="button" className="ofr-x" onClick={close} aria-label="Close">
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
          <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </button>

      {mode === "sale" ? (
        <>
          <span className="ofr-tag" aria-hidden="true">
            <svg viewBox="0 0 40 40" width="34" height="34">
              <rect x="6" y="15" width="28" height="20" rx="3" fill="#c0392b" />
              <rect x="4" y="10" width="32" height="7" rx="2" fill="#e04b3b" />
              <rect x="18" y="10" width="4" height="25" fill="#f4c542" />
              <path d="M20 10c-3-6-10-6-9-1 1 3 6 2 9 1zm0 0c3-6 10-6 9-1-1 3-6 2-9 1z" fill="#f4c542" />
            </svg>
          </span>
          <p className="ofr-eyebrow">
            {SALE.name} · ends in {left(Date.parse(SALE.end))}
          </p>
          <p id="ofr-title" className="ofr-title">
            {PAY_INR ? (
              <GeoSwap world={`Every guide ${SALE.off}% off. All 9 for ${SALE.pack.sale}.`} india={`Up to ${INR_SALE.upTo}% off. All 9 for ${INR_SALE.pack}.`} />
            ) : (
              `Every guide ${SALE.off}% off. All 9 for ${SALE.pack.sale}.`
            )}
          </p>
          <p className="ofr-note">
            {PAY_INR ? <GeoSwap world="Price drops by itself at checkout. Nothing to type." india="The price you see is the price you pay. UPI works." /> : "Price drops by itself at checkout. Nothing to type."}
          </p>
          <div className="ofr-row">
            <Link href="/shop/devops-a-to-z" className="btn-primary" onClick={() => track("offer_click", "sale")} data-ev="offer_click">
              See the pack
            </Link>
            <button type="button" className="btn" onClick={close}>
              Not now
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="ofr-eyebrow">Free, a few times a year</p>
          <p id="ofr-title" className="ofr-title">Want the next lab in your inbox?</p>
          <SignupForm
            source="offer-card"
            compact
            title={null}
            note="When I break something new and write down the fix. No spam, leave any time."
            onDone={() => setTimeout(() => setOpen(false), 2200)}
          />
        </>
      )}
    </aside>
  );
}
