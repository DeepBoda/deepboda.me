import Link from "next/link";
import { SITE } from "@/lib/content";
import { SELLER } from "@/lib/inr";

export type PolicyPart = { t: string; id?: string; b: React.ReactNode };

/* The look of /privacy, shared by terms, refunds and delivery. */
export default function PolicyPage({
  eyebrow,
  title,
  lede,
  tint,
  parts,
}: {
  eyebrow: string;
  title: string;
  lede: string;
  tint: string;
  parts: PolicyPart[];
}) {
  return (
    <main id="top">
      <section className="wrap page-head pb-9 grid-bg glow" style={{ ["--tint" as string]: tint }}>
        <p className="eyebrow reveal">{eyebrow}</p>
        <h1 className="h2 mt-4 max-w-[20ch] reveal">{title}</h1>
        <p className="lede mt-5 max-w-[56ch] reveal">{lede}</p>
      </section>
      <section className="wrap pb-4 page-end">
        <div className="layer-card pad-lg reveal" style={{ ["--tint" as string]: tint }}>
          <dl className="space-y-9">
            {parts.map((p) => (
              <div key={p.t} id={p.id} className={p.id ? "scroll-mt-24" : undefined}>
                <dt className="h3">{p.t}</dt>
                <dd className="mt-2.5 text-[var(--mid)] leading-relaxed max-w-[66ch]">{p.b}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-10 pt-6 border-t border-[var(--hair)] text-[var(--mid)] leading-relaxed max-w-[66ch] space-y-2">
            <p>
              Run by {SELLER.name}, {SELLER.kind}, {SELLER.address}. Write to{" "}
              <a href={`mailto:${SITE.email}`} className="link-u text-[var(--ink)]">{SITE.email}</a> or call{" "}
              <a href={`tel:${SITE.phone.replace(/\s/g, "")}`} className="link-u text-[var(--ink)]">{SITE.phone}</a>.
            </p>
            <p className="t-sm text-[var(--faint)]">
              Last updated {SELLER.updated}. Also read: <Link href="/terms" className="link-u">terms</Link>,{" "}
              <Link href="/refund-policy" className="link-u">refunds</Link>,{" "}
              <Link href="/delivery-policy" className="link-u">delivery</Link>,{" "}
              <Link href="/privacy" className="link-u">privacy</Link>.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
