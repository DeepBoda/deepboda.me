import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/content";

export const metadata: Metadata = {
  title: "Privacy: what this site knows about you",
  description:
    "Google Analytics counts visits. Forms open your own email or WhatsApp. Games save on your device. What Gumroad sees when you buy, and how to switch counting off.",
  alternates: { canonical: `${SITE.url}/privacy` },
};

const PARTS: { t: string; b: React.ReactNode }[] = [
  {
    t: "Counting visits",
    b: (
      <>
        I use Google Analytics to see which pages get read and which buttons get pressed. It uses cookies and Google gets that data too.
        I see totals, not your name. To switch it off in this browser, open{" "}
        <a href="/?notrack=1" className="link-u text-[var(--ink)]">this link</a> once. The site is served by Cloudflare, so your
        request passes through them.
      </>
    ),
  },
  {
    t: "The forms on this site",
    b: "The project form, the checkup and the release check do not send me anything on their own. They write a message and open it in your email or WhatsApp. I only get it if you press send there.",
  },
  {
    t: "Games, lessons and dark mode",
    b: "Your scores, your lesson progress, your checkup answers and your theme are saved in your own browser. Clear the site data and they are gone.",
  },
  {
    t: "Free guides",
    b: "They download straight from this site. No email, no signup.",
  },
  {
    t: "Buying a guide",
    b: (
      <>
        Gumroad takes the payment. I never see your card. I do see the email you buy with and what you bought, so I can help if a
        download does not work. Gumroad has{" "}
        <a href="https://gumroad.com/privacy" target="_blank" rel="noopener noreferrer" className="link-u text-[var(--ink)]">
          its own privacy page
        </a>.
      </>
    ),
  },
  {
    t: "Release check",
    b: (
      <>
        If you send me an app file for the{" "}
        <Link href="/release-check" className="link-u text-[var(--ink)]">release check</Link>, I delete it once the second check is
        done. Never send a signing key or a password.
      </>
    ),
  },
];

export default function Privacy() {
  return (
    <main id="top">
      <section className="wrap page-head pb-9 grid-bg glow" style={{ ["--tint" as string]: "var(--l6)" }}>
        <p className="eyebrow reveal">Privacy</p>
        <h1 className="h2 mt-4 max-w-[20ch] reveal">What this site knows about you.</h1>
        <p className="lede mt-5 max-w-[56ch] reveal">Not much. Here is all of it, in normal words.</p>
      </section>
      <section className="wrap pb-4 page-end">
        <div className="layer-card pad-lg reveal" style={{ ["--tint" as string]: "var(--l6)" }}>
          <dl className="space-y-9">
            {PARTS.map((p) => (
              <div key={p.t}>
                <dt className="h3">{p.t}</dt>
                <dd className="mt-2.5 text-[var(--mid)] leading-relaxed max-w-[66ch]">{p.b}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-10 pt-6 border-t border-[var(--hair)] text-[var(--mid)] leading-relaxed max-w-[66ch]">
            Want me to delete an email or a message you sent? Write to{" "}
            <a href={`mailto:${SITE.email}`} className="link-u text-[var(--ink)]">{SITE.email}</a> and I will.
          </p>
        </div>
      </section>
    </main>
  );
}
