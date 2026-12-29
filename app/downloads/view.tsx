"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { fileUrl, win } from "@/lib/pay-client";
import { addOwned, readOwned } from "@/lib/owned";
import { SITE } from "@/lib/content";
import { PREMORTEM, rupees } from "@/lib/inr";

type Item = { product: string; name: string; amount?: number; at: number; payment: string; token?: string | null; own?: string | null };
type Sub = { status: string; until: number | null; cancelling: boolean; live: boolean };
type State = { kind: "load" } | { kind: "signin" } | { kind: "error" } | { kind: "ok"; items: Item[]; sub: Sub | null };

const day = (t: number) => new Date(t * 1000).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export default function Mine() {
  const [s, setS] = useState<State>({ kind: "load" });
  const [msg, setMsg] = useState("");
  /* bought in this browser, signed in or not */
  const [local, setLocal] = useState<Item[]>([]);
  useEffect(() => {
    const read = () => setLocal(Object.values(readOwned()));
    read();
    window.addEventListener("owned", read);
    return () => window.removeEventListener("owned", read);
  }, []);

  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/pay/mine", { cache: "no-store" });
      if (r.status === 401) return setS({ kind: "signin" });
      const d = await r.json();
      if (d.ok) addOwned(d.items.map((i: Item) => ({ ...i, own: i.own || undefined })));
      setS(d.ok ? { kind: "ok", items: d.items, sub: d.sub } : { kind: "error" });
    } catch {
      setS({ kind: "error" });
    }
  }, []);

  useEffect(() => {
    load();
    window.addEventListener("dbsynced", load);
    return () => window.removeEventListener("dbsynced", load);
  }, [load]);

  async function cancel() {
    if (!confirm("Stop Premortem Pro from renewing? It stays on until the paid month ends.")) return;
    setMsg("Cancelling.");
    try {
      const r = await fetch("/api/pay/cancel", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
      const d = await r.json();
      setMsg(d.ok ? `Cancelled. No more charges.${d.until ? ` Pro stays on until ${day(d.until)}.` : ""}` : "Could not cancel right now. Write to me and I will do it.");
      if (d.ok) load();
    } catch {
      setMsg("Could not cancel right now. Write to me and I will do it.");
    }
  }

  if (s.kind === "load") return <p className="text-[var(--mid)]">Loading your purchases.</p>;
  if (s.kind === "signin")
    return (
      <div className="grid gap-6">
        {local.length ? <List items={local} /> : null}
        <div className="layer-card pad-lg" style={{ ["--tint" as string]: "var(--l4)" }}>
          <p className="h3">{local.length ? "Get these on your other devices" : "Sign in to see your downloads"}</p>
          <p className="mt-2.5 text-[var(--mid)] max-w-[56ch]">
            {local.length
              ? "The guides above are saved in this browser. Sign in with Google, the same email you paid with, and they follow you to your phone and laptop."
              : "Use the Google account with the same email you paid with."}
          </p>
          <button type="button" className={local.length ? "btn mt-6" : "btn-primary mt-6"} onClick={() => win().dbAuth?.signIn("any")}>
            Sign in with Google
          </button>
        </div>
        <Find />
      </div>
    );
  if (s.kind === "error")
    return (
      <p className="text-[var(--mid)] max-w-[56ch]">
        Could not load your purchases. Try again in a minute, or write to{" "}
        <a href={`mailto:${SITE.email}`} className="link-u text-[var(--ink)]">{SITE.email}</a>.
      </p>
    );

  return (
    <div className="grid gap-6">
      {s.sub ? (
        <div className="layer-card pad-lg" style={{ ["--tint" as string]: "var(--l6)" }}>
          <p className="h3">Premortem Pro</p>
          <p className="mt-2.5 text-[var(--mid)]">
            {s.sub.live
              ? s.sub.cancelling
                ? `Cancelled. Pro stays on${s.sub.until ? ` until ${day(s.sub.until)}` : " until the paid month ends"}.`
                : `On, ${rupees(PREMORTEM.inr)} a month.${s.sub.until ? ` Next charge around ${day(s.sub.until)}.` : ""}`
              : "Ended."}
          </p>
          <div className="mt-5 flex flex-wrap gap-4 items-center">
            <a href="/premortem/" className="btn">Open Premortem</a>
            {s.sub.live && !s.sub.cancelling ? (
              <button type="button" className="btn" onClick={cancel}>Cancel Pro</button>
            ) : null}
          </div>
          {msg ? <p role="status" className="mt-4 t-sm text-[var(--mid)]">{msg}</p> : null}
        </div>
      ) : null}

      {(() => {
        const all = [...s.items, ...local.filter((l) => !s.items.some((i) => i.payment === l.payment))];
        return all.length ? (
          <List items={all} />
        ) : s.sub ? null : (
          <p className="text-[var(--mid)] max-w-[56ch]">
            Nothing bought with this email yet. Have a look at the <Link href="/shop" className="link-u text-[var(--ink)]">shop</Link>.
          </p>
        );
      })()}
      <Find />
    </div>
  );
}

function List({ items }: { items: Item[] }) {
  return (
    <ul className="grid gap-4">
      {items.map((i) => {
        const link = i.own || i.token;
        return (
          <li key={i.payment} className="layer-card pad flex flex-wrap items-center justify-between gap-4" style={{ ["--tint" as string]: "var(--l6)" }}>
            <div className="min-w-0">
              <p className="font-semibold">{i.name}</p>
              <p className="t-sm text-[var(--soft)] mt-1">
                {i.amount ? `₹${i.amount.toLocaleString("en-IN")} · ` : ""}
                {day(i.at)} · <span className="mono">{i.payment}</span>
              </p>
            </div>
            {link ? (
              <a href={fileUrl(link)} className="btn-primary" data-ev="download_mine" data-ev-guide={i.product}>
                Download <span aria-hidden="true">↓</span>
              </a>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

/* Paid without signing in, cleared the browser, or new phone: the payment
   id from Razorpay's email and the email or phone used gets it back. */
function Find() {
  const [open, setOpen] = useState(false);
  const [pay, setPay] = useState("");
  const [who, setWho] = useState("");
  const [busy, setBusy] = useState(false);
  const [out, setOut] = useState("");

  async function go(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setOut("");
    try {
      const r = await fetch("/api/pay/find", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ payment: pay.trim(), who: who.trim() }) });
      const d = await r.json();
      if (d.ok) {
        addOwned([d]);
        setOut(`Found it: ${d.name}. It is in the list above now, and saved in this browser.`);
        setPay("");
        setWho("");
      } else {
        setOut(d.error === "slow" ? "Too many tries. Wait an hour and try again, or write to me." : "No purchase matches that payment id and email or phone. Check both against Razorpay's email, or write to me.");
      }
    } catch {
      setOut("Could not reach the server. Try again in a minute.");
    }
    setBusy(false);
  }

  if (!open)
    return (
      <p className="t-sm text-[var(--mid)]">
        Bought something that is not here?{" "}
        <button type="button" className="link-u text-[var(--ink)]" onClick={() => setOpen(true)}>
          Find it with your payment id
        </button>
      </p>
    );
  return (
    <form onSubmit={go} className="layer-card pad-lg max-w-[40rem]" style={{ ["--tint" as string]: "var(--l2)" }}>
      <p className="h3">Find a purchase</p>
      <p className="mt-2 t-sm text-[var(--mid)] max-w-[52ch]">The payment id is in the email Razorpay sent after you paid. It starts with pay_.</p>
      <label htmlFor="find-pay" className="font-semibold block mt-5">Payment id</label>
      <input id="find-pay" className="br-input mt-2 w-full mono" placeholder="pay_..." autoComplete="off" spellCheck={false} value={pay} onChange={(e) => setPay(e.target.value.replace(/\s/g, "").slice(0, 44))} />
      <label htmlFor="find-who" className="font-semibold block mt-5">Email or phone you paid with</label>
      <input id="find-who" className="br-input mt-2 w-full" placeholder="you@example.com or 98xxxxxxxx" autoComplete="email" value={who} onChange={(e) => setWho(e.target.value.slice(0, 120))} />
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button type="submit" className="btn-primary" disabled={busy || !/^pay_[A-Za-z0-9]{1,40}$/.test(pay.trim()) || who.trim().length < 5}>
          {busy ? "Looking" : "Find it"}
        </button>
      </div>
      {out ? (
        <p role="status" className="mt-4 t-sm text-[var(--mid)]">
          {out}
        </p>
      ) : null}
    </form>
  );
}
