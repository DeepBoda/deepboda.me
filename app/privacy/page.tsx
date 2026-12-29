import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/content";

export const metadata: Metadata = {
  title: "Privacy: what this site knows about you",
  description:
    "Google Analytics counts visits. Forms store what you send so I can reply. Games save on your device. What Gumroad and Razorpay see when you buy, and how to turn counting off.",
  alternates: { canonical: `${SITE.url}/privacy` },
};

const PARTS: { t: string; id?: string; b: React.ReactNode }[] = [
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
    b: "When you press Send on a form here (contact, hire, project brief, release check), what you typed, your email, the page and your country are stored in my Cloudflare account so I can read and answer it. Your IP address is not kept with it: a scrambled copy is used for one hour to stop spam, then deleted. The email and WhatsApp buttons still open your own app instead, and the checkup sends nothing.",
  },
  {
    t: "The email list",
    b: "If you sign up for new labs, I keep your email and where you signed up. I use it only to send you new labs, guides and deadline changes, a few times a year. Ask and I delete it.",
  },
  {
    t: "Games, lessons and dark mode",
    b: "Your scores, your lesson progress, your checkup answers and your theme are saved in your own browser. Clear the site data and they are gone, unless you signed in.",
  },
  {
    t: "Signing in with Google",
    id: "account",
    b: (
      <>
        Signing in is optional. It only lets your progress follow you to other devices. Google tells me your name, email and
        profile photo, and nothing else: no contacts, no Drive, no Gmail. I store those with a login cookie and a copy of what this
        site already keeps in your browser: lesson progress, game and lab scores, checkup answers, and for Premortem your license
        key, your agency name and which fixes you marked, with file names. Never your code or what is in your files. It all lives
        in my Cloudflare account. Press your photo in the menu, then Delete my account, and all of it is removed at once.
      </>
    ),
  },
  {
    t: "Free guides",
    b: "They download straight from this site. No email, no signup needed.",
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
    t: "Paying in rupees",
    id: "payments",
    b: (
      <>
        Razorpay takes rupee payments. I never see your card, UPI PIN or bank login. I keep the order and payment ids, the email and
        phone you paid with, the amount and what you bought, so I can deliver it, help with a download and handle refunds. If you were
        signed in, the purchase is linked to your Google account so it shows on your downloads page. Razorpay has{" "}
        <a href="https://razorpay.com/privacy/" target="_blank" rel="noopener noreferrer" className="link-u text-[var(--ink)]">
          its own privacy page
        </a>.
      </>
    ),
  },
  {
    t: "Premortem",
    b: (
      <>
        <a href="/premortem/" className="link-u text-[var(--ink)]">Premortem</a> reads your project in your own browser. Your code
        is never uploaded. If you paste a license key, my server sends that key to Gumroad to check it, and nothing else. The key
        stays in your browser until you remove it, and in your account too if you signed in.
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
              <div key={p.t} id={p.id} className={p.id ? "scroll-mt-24" : undefined}>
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
