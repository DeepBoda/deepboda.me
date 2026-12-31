"use client";

import Link from "next/link";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import PayButton from "@/app/pay-button";
import { RELEASE, rupees } from "@/lib/inr";

/* /pay?for=release-check: the release check at its fixed price. Any other
   link shows `alt`, the normal advance page, exactly as before. */
const useIsRelease = () => useSearchParams().get("for") === "release-check";

export function PayHead({ alt }: { alt: React.ReactNode }) {
  if (!useIsRelease()) return alt;
  return (
    <>
      <p className="eyebrow">Release check</p>
      <h1 className="h2 mt-4 max-w-[20ch]">Pay for your release check.</h1>
      <p className="lede mt-5 max-w-[56ch]">
        Only after I have replied and said your build needs it. The report comes within 2 working days of getting your file
        and this payment, and after you fix it I check the new build once more.{" "}
        <Link href="/release-check" className="link-u text-[var(--ink)]">How it works</Link>.
      </p>
    </>
  );
}

export function PayForm({ alt }: { alt: React.ReactNode }) {
  const [name, setName] = useState("");
  const [err, setErr] = useState("");
  if (!useIsRelease()) return alt;
  const note = `${RELEASE.name}${name.trim() ? `: ${name.trim()}` : ""}`;
  return (
    <div className="layer-card pad-lg max-w-[40rem]" style={{ ["--tint" as string]: "var(--l2)" }}>
      <p className="font-semibold">{RELEASE.name}</p>
      <p className="h3 mt-1">{rupees(RELEASE.inr)}</p>
      <label htmlFor="rc-name" className="font-semibold block mt-6">Your name or the app</label>
      <input
        id="rc-name"
        className="br-input mt-2 w-full"
        maxLength={120}
        placeholder="So I can match the payment, like: Acme, Notes app"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <div className="mt-7 flex flex-wrap items-center gap-4">
        <PayButton product="advance" amount={RELEASE.inr} note={note} className="btn-primary" label={`Pay ${rupees(RELEASE.inr)}`} onError={setErr} />
        <span className="t-sm text-[var(--soft)]">UPI, cards, net banking · through Razorpay</span>
      </div>
      {err ? <p role="alert" className="mt-4 t-sm text-[var(--mid)]">{err}</p> : null}
    </div>
  );
}
