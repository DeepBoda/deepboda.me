import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/content";
import { ContactForm, SignupForm } from "@/app/forms";
import Crumbs from "@/app/crumbs";
import { X_URL } from "@/app/follow";
import { SELLER } from "@/lib/inr";
import ReleasePrice from "@/app/release-price";

export const metadata: Metadata = {
  title: "Contact Deep Boda: write to me",
  description:
    "Send a message from this page, or use email or WhatsApp. Projects, a DevOps role, the release check, or a guide you bought. I read every one myself.",
  alternates: { canonical: `${SITE.url}/contact` },
  openGraph: {
    type: "website",
    url: `${SITE.url}/contact`,
    title: "Write to Deep Boda",
    description: "Send a message from the page, or email and WhatsApp. I read every one myself.",
    images: ["/og/contact.png"],
  },
};

const WAYS = [
  { k: "Email", v: SITE.email, href: `mailto:${SITE.email}`, note: "Best for anything long, or with files." },
  { k: "WhatsApp", v: SITE.phone, href: `https://wa.me/${SITE.phone.replace(/\D/g, "")}`, note: "Quick questions. India time, IST." },
  { k: "LinkedIn", v: "in/deep-boda", href: SITE.linkedin, note: "If you're hiring and want to see the usual profile." },
  { k: "X", v: "@Deep__Boda", href: X_URL, note: "New labs land here first." },  { k: "Address", v: SELLER.address, href: "", note: "Where I work from. Nothing ships from here, it's all digital." },
];

const PATHS = [
  { t: "You're hiring", s: "CV, notice period, where I can work", href: "/hire" },
  { t: "You have a project", s: "Build a brief in a minute", href: "/services#brief" },
  { t: "Your app release", s: <>Do you need the <ReleasePrice /> check?</>, href: "/release-check" },
  { t: "A guide you bought", s: "Write here, pick \"A guide I bought\"", href: "#write" },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ContactPage",
  url: `${SITE.url}/contact`,
  name: "Contact Deep Boda",
  mainEntity: {
    "@type": "Person",
    name: SITE.name,
    url: SITE.url,
    email: `mailto:${SITE.email}`,
    telephone: SITE.phone,
    address: { "@type": "PostalAddress", addressLocality: "Jamnagar", addressRegion: "Gujarat", postalCode: "361120", addressCountry: "IN" },
  },
};

export default function Contact() {
  return (
    <main id="top">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="wrap page-head pb-8 grid-bg glow" style={{ ["--tint" as string]: "var(--l3)" }}>
        <Crumbs name="Contact" path="/contact" />
        <p className="eyebrow">Contact</p>
        <h1 className="h2 mt-4 max-w-[18ch]">Write to me. A real person reads it.</h1>
        <p className="lede mt-5 max-w-[56ch]">
          No form maze, no sales call. Tell me what's broken or what you're building, and I'll tell you straight if I can help.
        </p>
      </section>

      <section className="wrap pb-4 page-end">
        <div className="ct-grid">
          {/* the postcard */}
          <div id="write" className="ct-card scroll-mt-24">
            <div className="ct-card-top" aria-hidden="true">
              <span className="ct-to mono">To: Deep, Gujarat, India</span>
              <svg className="ct-stamp" viewBox="0 0 84 100" width="70" height="84">
                <defs>
                  <pattern id="ct-perf" width="8" height="8" patternUnits="userSpaceOnUse">
                    <circle cx="4" cy="4" r="2.4" fill="var(--bg-raised)" />
                  </pattern>
                </defs>
                <rect x="0" y="0" width="84" height="100" rx="2" fill="var(--l3, #7aa2ff)" />
                <rect x="0" y="0" width="84" height="100" fill="none" stroke="url(#ct-perf)" strokeWidth="8" />
                <rect x="9" y="9" width="66" height="82" rx="2" fill="var(--bg)" />
                {/* a tiny server rack: the thing I look after */}
                <rect x="24" y="22" width="36" height="12" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
                <rect x="24" y="38" width="36" height="12" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
                <rect x="24" y="54" width="36" height="12" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
                <circle cx="30" cy="28" r="2" fill="#3fb950" />
                <circle cx="30" cy="44" r="2" fill="#3fb950" />
                <circle cx="30" cy="60" r="2" fill="#f4c542" />
                <text x="42" y="82" textAnchor="middle" fontSize="9" fontFamily="ui-monospace, monospace" fill="currentColor">
                  200 OK
                </text>
              </svg>
              <svg className="ct-postmark" viewBox="0 0 160 60" width="150" height="56">
                <circle cx="30" cy="30" r="24" fill="none" stroke="currentColor" strokeWidth="1.6" />
                <text x="30" y="27" textAnchor="middle" fontSize="7" fontFamily="ui-monospace, monospace" fill="currentColor">IST</text>
                <text x="30" y="37" textAnchor="middle" fontSize="7" fontFamily="ui-monospace, monospace" fill="currentColor">GUJ</text>
                <path d="M60 18c12-6 24 6 36 0s24 6 36 0 18 4 24 2M60 30c12-6 24 6 36 0s24 6 36 0 18 4 24 2M60 42c12-6 24 6 36 0s24 6 36 0 18 4 24 2" fill="none" stroke="currentColor" strokeWidth="1.6" />
              </svg>
            </div>
            <ContactForm source="contact" />
          </div>

          <div className="ct-side">
            <div>
              <p className="eyebrow mb-4">Faster for some things</p>
              <ul className="ct-paths">
                {PATHS.map((p) => (
                  <li key={p.t}>
                    <Link href={p.href} className="ct-path">
                      <span className="font-semibold">{p.t}</span>
                      <span className="t-sm text-[var(--soft)]">{p.s}</span>
                      <span className="ct-arrow" aria-hidden="true">→</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="eyebrow mb-4">Other ways</p>
              <dl className="ct-ways">
                {WAYS.map((w) => (
                  <div key={w.k} className="ct-way">
                    <dt className="t-sm text-[var(--faint)]">{w.k}</dt>
                    <dd>
                      {w.href ? (
                      <a
                        href={w.href}
                        className="link-u text-[var(--ink)] font-medium break-all"
                        {...(w.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      >
                        {w.v}
                      </a>
                      ) : (
                        <span className="text-[var(--ink)] font-medium">{w.v}</span>
                      )}
                      <span className="block t-sm text-[var(--soft)] mt-0.5">{w.note}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="ct-promise">
              <p className="font-semibold">What happens after you send</p>
              <ol className="mt-3 space-y-2 t-sm text-[var(--mid)] leading-relaxed">
                <li><span className="mono text-[var(--faint)]">1</span> It lands in my inbox. Only I read it.</li>
                <li><span className="mono text-[var(--faint)]">2</span> I reply from {SITE.email}, as a normal email.</li>
                <li><span className="mono text-[var(--faint)]">3</span> If I'm not the right person, I'll say so, and point you somewhere better if I can.</li>
              </ol>
              <p className="mt-4 t-xs text-[var(--faint)]">
                What I keep and why: <Link href="/privacy" className="link-u">privacy</Link>.
              </p>
            </div>
          </div>
        </div>

        <div className="ct-signup">
          <SignupForm source="contact-page" />
        </div>
      </section>
    </main>
  );
}
