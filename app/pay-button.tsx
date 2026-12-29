"use client";

import { useState } from "react";
import { payOnce, payWhy, DONE_KEY, win } from "@/lib/pay-client";
import { addOwned } from "@/lib/owned";

/* "Pay ₹299 with UPI" next to the Gumroad button. On success the verified
   result goes to sessionStorage and /pay/done shows the download. */
export default function PayButton({
  product,
  label,
  className = "btn",
  amount,
  note,
  onError,
}: {
  product: string;
  label: React.ReactNode;
  className?: string;
  amount?: number;
  note?: string;
  onError?: (msg: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function go() {
    if (busy) return;
    setBusy(true);
    setMsg("");
    try {
      const done = await payOnce(product, product === "advance" ? { amount, note } : {});
      try {
        sessionStorage.setItem(DONE_KEY, JSON.stringify(done));
      } catch {}
      if (done.own) addOwned([{ product: done.product, name: done.name, own: done.own, payment: done.payment, amount: done.amount }]);
      win().gtag?.("event", "purchase_inr", { item: product, value: done.amount, currency: "INR" });
      window.location.href = "/pay/done";
    } catch (e) {
      const code = e instanceof Error ? e.message : "down";
      if (code !== "closed") {
        const m = payWhy(code);
        if (onError) onError(m);
        else setMsg(m);
      }
      setBusy(false);
    }
  }

  return (
    <>
      <button type="button" className={className} onClick={go} disabled={busy} data-ev="buy_inr_click" data-ev-guide={product}>
        {busy ? "Opening Razorpay" : label}
      </button>
      {msg ? (
        <p role="alert" className="basis-full t-sm text-[var(--mid)]">
          {msg}
        </p>
      ) : null}
    </>
  );
}
