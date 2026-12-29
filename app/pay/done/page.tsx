import type { Metadata } from "next";
import Done from "./view";

export const metadata: Metadata = {
  title: "Payment done: your download",
  robots: { index: false, follow: false },
};

export default function PayDonePage() {
  return (
    <main id="top">
      <section className="wrap page-head pb-9 grid-bg glow" style={{ ["--tint" as string]: "var(--l4)" }}>
        <p className="eyebrow">Payment</p>
        <Done />
      </section>
    </main>
  );
}
