import GeoSwap from "./geo-swap";
import { PAY_INR, PREMORTEM, rupees } from "@/lib/inr";

/* Premortem, the app checker that lives at /premortem/ (a static page in
   public/, so plain <a> links, not next/link). Same card as the deadline strip. */

function ToeTag() {
  return (
    <svg viewBox="0 0 300 230" role="img" aria-label="A toe tag that reads: patient your-app, cause of death leaked key, stamped preventable" className="w-full h-auto">
      <path d="M40 8 C 60 40, 30 60, 62 92" fill="none" stroke="currentColor" strokeWidth="2" opacity=".5" />
      <g transform="rotate(-7 150 130)">
        <path d="M62 70 h196 a12 12 0 0 1 12 12 v118 a12 12 0 0 1 -12 12 h-196 l-34 -71 z" fill="color-mix(in srgb, var(--tint) 22%, var(--bg-raised))" stroke="currentColor" strokeWidth="2.5" />
        <circle cx="62" cy="141" r="9" fill="var(--bg)" stroke="currentColor" strokeWidth="2.5" />
        <text x="92" y="100" fontSize="12" fontWeight="700" letterSpacing="1.5" fill="currentColor" fontFamily="ui-monospace, monospace">PATIENT</text>
        <text x="92" y="120" fontSize="17" fontWeight="700" fill="currentColor" fontFamily="ui-monospace, monospace">your-app</text>
        <path d="M92 128 H250" stroke="currentColor" strokeDasharray="3 4" opacity=".6" />
        <text x="92" y="148" fontSize="12" fontWeight="700" letterSpacing="1.5" fill="currentColor" fontFamily="ui-monospace, monospace">CAUSE OF DEATH</text>
        <text x="92" y="168" fontSize="17" fontWeight="700" fill="currentColor" fontFamily="ui-monospace, monospace">leaked key</text>
        <path d="M92 176 H250" stroke="currentColor" strokeDasharray="3 4" opacity=".6" />
        <g transform="rotate(-10 196 196)">
          <rect x="132" y="180" width="128" height="30" rx="4" fill="none" stroke="#cf2318" strokeWidth="3" />
          <text x="196" y="201" textAnchor="middle" fontSize="15" fontWeight="800" fill="#cf2318" letterSpacing="1">PREVENTABLE</text>
        </g>
      </g>
    </svg>
  );
}

export default function PremortemStrip({ place = "home" }: { place?: "home" | "shop" }) {
  const shop = place === "shop";
  return (
    <section className={shop ? "" : "wrap"} aria-labelledby={`pm-${place}-h`}>
      <div className="dl reveal" style={{ ["--tint" as string]: "var(--l2)" }}>
        <div className="dl-art"><ToeTag /></div>
        <div className="min-w-0">
          <p className="t-sm text-[var(--soft)]">{shop ? "Not a guide. A checker for your app." : "New: free app checker"}</p>
          <h2 id={`pm-${place}-h`} className="h3 mt-2 max-w-[30ch]">
            Built your app fast, or with AI? Find out how it dies, before your users do.
          </h2>
          <p className="mt-3 t-body text-[var(--mid)] leading-relaxed max-w-[56ch]">
            Drop the project folder. Premortem reads the code in your browser
            and finds the leaked keys, the open database, the rule that expires
            next month and the payment anyone can fake. Each one comes with a
            fix prompt for your AI tool. Your code is never uploaded.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <a href="/premortem/" className="btn-primary" data-ev={`premortem_${place}`}>Scan your app, free</a>
            <a href="/premortem/?demo=1" className="btn" data-ev={`premortem_demo_${place}`}>See it on a demo app</a>
            <a href="/premortem/#pricing" className="hit link-u t-sm text-[var(--mid)]" data-ev={`premortem_pricing_${place}`}>
              Every fix: Pro, {PAY_INR ? <GeoSwap world="$9" india={rupees(PREMORTEM.inr)} /> : "$9"} a month
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
