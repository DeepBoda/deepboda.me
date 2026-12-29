import type { Metadata } from "next";
import { SITE } from "@/lib/content";
import Mine from "./view";

export const metadata: Metadata = {
  title: "Your downloads",
  description: "Guides you bought in rupees, ready to download again, and your Premortem Pro plan.",
  alternates: { canonical: `${SITE.url}/downloads` },
  robots: { index: false, follow: true },
};

export default function DownloadsPage() {
  return (
    <main id="top">
      <section className="wrap page-head pb-8 grid-bg glow" style={{ ["--tint" as string]: "var(--l4)" }}>
        <p className="eyebrow">Your downloads</p>
        <h1 className="h2 mt-4 max-w-[20ch]">Everything you bought here.</h1>
        <p className="lede mt-5 max-w-[56ch]">
          Rupee purchases made with your Google email show up here. Bought on Gumroad? Your files are in your Gumroad library and receipt.
        </p>
      </section>
      <section className="wrap pb-4 page-end">
        <Mine />
      </section>
    </main>
  );
}
