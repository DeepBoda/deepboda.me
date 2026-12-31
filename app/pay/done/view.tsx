"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DONE_KEY, fileUrl, type PayDone } from "@/lib/pay-client";
import { SITE } from "@/lib/content";

export default function Done() {
  const [d, setD] = useState<PayDone | null | undefined>(undefined);

  useEffect(() => {
    let v: PayDone | null = null;
    try {
      v = JSON.parse(sessionStorage.getItem(DONE_KEY) || "null");
    } catch {}
    setD(v);
  }, []);

  if (d === undefined) return <h1 className="h2 mt-4">One second.</h1>;
  if (!d)
    return (
      <>
        <h1 className="h2 mt-4 max-w-[20ch]">Nothing to show here.</h1>
        <p className="lede mt-5 max-w-[56ch]">
          If you just paid and closed the page, your purchase is on your{" "}
          <Link href="/downloads" className="link-u text-[var(--ink)]">downloads page</Link> when you sign in with the same email.
          Or write to <a href={`mailto:${SITE.email}`} className="link-u text-[var(--ink)]">{SITE.email}</a> with the payment id.
        </p>
      </>
    );

  return (
    <>
      <h1 className="h2 mt-4 max-w-[20ch]">Paid. Thank you.</h1>
      <p className="lede mt-5 max-w-[56ch]">
        {d.name}, ₹{d.amount.toLocaleString("en-IN")}. Payment id <span className="mono">{d.payment}</span>.
      </p>
      {d.own || d.token ? (
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <a href={fileUrl(d.own || d.token || "")} className="btn-primary" data-ev="download_paid" data-ev-guide={d.product}>
            Download the zip <span aria-hidden="true">↓</span>
          </a>
          <span className="t-sm text-[var(--soft)]">
            {d.own ? "Saved in this browser. The guide page now shows a download button instead of the price." : "This link works for 7 days."}
          </span>
        </div>
      ) : (
        <p className="mt-6 max-w-[56ch] text-[var(--mid)] leading-relaxed">
          Got your payment. I reply from {SITE.email} with the next step.
        </p>
      )}
      <p className="mt-6 max-w-[56ch] t-sm text-[var(--mid)] leading-relaxed">
        {d.saved ? (
          <>
            Saved to your account. Download it again anytime from your{" "}
            <Link href="/downloads" className="link-u text-[var(--ink)]">downloads page</Link>.
          </>
        ) : (
          <>
            To get it on your other devices too, sign in with Google using the email you paid with. It then shows on your{" "}
            <Link href="/downloads" className="link-u text-[var(--ink)]">downloads page</Link> everywhere. Keep the payment id from Razorpay&apos;s email, it gets the purchase back anytime.
          </>
        )}
      </p>
    </>
  );
}
