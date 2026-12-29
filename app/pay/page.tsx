import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/content";
import { PAY_INR } from "@/lib/inr";
import Advance from "./advance";

export const metadata: Metadata = {
  title: "Pay a services advance",
  description: "Pay the 50% advance for a job we agreed on by email, with UPI, card or net banking. Refunded in full if I cannot start the work.",
  alternates: { canonical: `${SITE.url}/pay` },
  robots: { index: false, follow: true },
};

export default function PayPage() {
  return (
    <main id="top">
      <section className="wrap page-head pb-8 grid-bg glow" style={{ ["--tint" as string]: "var(--l2)" }}>
        <p className="eyebrow">Services advance</p>
        <h1 className="h2 mt-4 max-w-[20ch]">Pay the advance for our job.</h1>
        <p className="lede mt-5 max-w-[56ch]">
          Only for work we already agreed on by email. You pay 50% now and the rest when it is delivered. If I cannot start, you get
          the full advance back. The full rules are in the <Link href="/terms#services" className="link-u text-[var(--ink)]">terms</Link>.
        </p>
      </section>
      <section className="wrap pb-4 page-end">
        {PAY_INR ? (
          <>
            {/* only visitors outside India see this; the form takes rupees only */}
            <p className="out-only mb-6 text-[var(--mid)] max-w-[56ch]">
              Outside India? This form takes rupees only, from an Indian UPI app, card or bank. Write to{" "}
              <a href={`mailto:${SITE.email}`} className="link-u text-[var(--ink)]">{SITE.email}</a> and we will sort out how you pay.
            </p>
            <Advance />
          </>
        ) : (
          <p className="text-[var(--mid)] max-w-[56ch]">
            Rupee payments are being switched on. For now, write to{" "}
            <a href={`mailto:${SITE.email}`} className="link-u text-[var(--ink)]">{SITE.email}</a> and I will send you a payment link.
          </p>
        )}
      </section>
    </main>
  );
}
