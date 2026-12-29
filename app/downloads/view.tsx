"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { fileUrl, win } from "@/lib/pay-client";
import { SITE } from "@/lib/content";
import { PREMORTEM, rupees } from "@/lib/inr";

type Item = { product: string; name: string; amount: number; at: number; payment: string; token: string | null };
type Sub = { status: string; until: number | null; cancelling: boolean; live: boolean };
type State = { kind: "load" } | { kind: "signin" } | { kind: "error" } | { kind: "ok"; items: Item[]; sub: Sub | null };

const day = (t: number) => new Date(t * 1000).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export default function Mine() {
  const [s, setS] = useState<State>({ kind: "load" });
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/pay/mine", { cache: "no-store" });
      if (r.status === 401) return setS({ kind: "signin" });
      const d = await r.json();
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
      <div className="layer-card pad-lg" style={{ ["--tint" as string]: "var(--l4)" }}>
        <p className="h3">Sign in to see your downloads</p>
        <p className="mt-2.5 text-[var(--mid)] max-w-[56ch]">Use the Google account with the same email you paid with.</p>
        <button type="button" className="btn-primary mt-6" onClick={() => win().dbAuth?.signIn("any")}>
          Sign in with Google
        </button>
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

      {s.items.length ? (
        <ul className="grid gap-4">
          {s.items.map((i) => (
            <li key={i.payment} className="layer-card pad flex flex-wrap items-center justify-between gap-4" style={{ ["--tint" as string]: "var(--l4)" }}>
              <div>
                <p className="font-semibold">{i.name}</p>
                <p className="t-sm text-[var(--soft)] mt-1">
                  ₹{i.amount.toLocaleString("en-IN")} · {day(i.at)} · <span className="mono">{i.payment}</span>
                </p>
              </div>
              {i.token ? (
                <a href={fileUrl(i.token)} className="btn-primary">
                  Download <span aria-hidden="true">↓</span>
                </a>
              ) : null}
            </li>
          ))}
        </ul>
      ) : s.sub ? null : (
        <p className="text-[var(--mid)] max-w-[56ch]">
          Nothing bought with this email yet. Have a look at the <Link href="/shop" className="link-u text-[var(--ink)]">shop</Link>.
        </p>
      )}
    </div>
  );
}
