"use client";

import { useState } from "react";
import PayButton from "@/app/pay-button";
import { ADVANCE, rupees } from "@/lib/inr";

export default function Advance() {
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [err, setErr] = useState("");
  const n = Math.round(Number(amount));
  const okAmount = n >= ADVANCE.min && n <= ADVANCE.max;
  const okNote = note.trim().length >= 3;

  return (
    <div className="layer-card pad-lg max-w-[40rem]" style={{ ["--tint" as string]: "var(--l2)" }}>
      <label htmlFor="adv-amount" className="font-semibold block">Advance amount in rupees</label>
      <input
        id="adv-amount"
        inputMode="numeric"
        className="br-input mt-2 w-full"
        placeholder="The 50% we agreed, like 5000"
        value={amount}
        onChange={(e) => setAmount(e.target.value.replace(/[^\d]/g, "").slice(0, 7))}
      />
      <label htmlFor="adv-note" className="font-semibold block mt-6">What is it for?</label>
      <input
        id="adv-note"
        className="br-input mt-2 w-full"
        maxLength={200}
        placeholder="Your name or company, and the job, like: Acme, AWS audit, quote of 2 Jan"
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
      <div className="mt-7 flex flex-wrap items-center gap-4">
        {okAmount && okNote ? (
          <PayButton product="advance" amount={n} note={note} className="btn-primary" label={`Pay ${rupees(n)} advance`} onError={setErr} />
        ) : (
          <button type="button" className="btn-primary" disabled>
            {okAmount ? "Add what it is for" : `Type an amount from ${rupees(ADVANCE.min)}`}
          </button>
        )}
        <span className="t-sm text-[var(--soft)]">UPI, cards, net banking · through Razorpay</span>
      </div>
      {err ? <p role="alert" className="mt-4 t-sm text-[var(--mid)]">{err}</p> : null}
    </div>
  );
}
