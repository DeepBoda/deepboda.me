import Crumbs from "@/app/crumbs";
import type { Metadata } from "next";
import Link from "next/link";
import Money from "@/app/money";
import GeoSwap from "@/app/geo-swap";
import { PAY_INR, RELEASE, rupees } from "@/lib/inr";
import { SITE } from "@/lib/content";
import DaysLeft from "./days-left";
import Quick from "./quick";
import { Gate, RuleArt } from "./art";

const TITLE = "Will Google block your next app update?";
const DESC =
  "From 1 Feb 2027 Google Play refuses updates without 16 KB support, and old Mac installers stop installing. I check your build for $49 and tell you what to fix.";

export const metadata: Metadata = {
  title: "App release check for Feb 2027 rules, $49",
  description: DESC,
  alternates: { canonical: `${SITE.url}/release-check` },
  openGraph: { title: TITLE, description: DESC, url: `${SITE.url}/release-check`, images: ["/og/release-check.png"] },
  twitter: { card: "summary_large_image", title: TITLE, images: ["/og/release-check.png"] },
};

const SERVICE = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "App release check",
  serviceType: "Mobile and Mac app release review",
  description: DESC,
  url: `${SITE.url}/release-check`,
  provider: { "@id": `${SITE.url}/#person` },
  areaServed: "Worldwide",
  offers: { "@type": "Offer", price: "49", priceCurrency: "USD", url: `${SITE.url}/release-check` },
};

const RULES = [
  {
    tint: "--l1",
    when: "Google Play · 1 Feb 2027",
    t: "Your update gets refused",
    b: "Newer Android phones read memory in bigger blocks, 16 KB instead of 4 KB. If one library inside your app was built the old way, Google will not let you release the update.",
    who: "Apps that target Android 15 or newer and have native libraries inside. Every Flutter app does.",
    src: ["Google's page", "https://developer.android.com/guide/practices/page-sizes"],
  },
  {
    tint: "--l5",
    when: "Apple · 1 Feb 2027",
    t: "Your Mac installer stops installing",
    b: "One of Apple's old signing authorities ends that day. A .pkg signed through it will no longer install, even if it worked the day before.",
    who: "Anyone handing out a Mac .pkg outside the App Store. Notarized Mac apps with a secure timestamp keep working.",
    src: ["Apple's notice", "https://developer.apple.com/news/?id=w4atic4c"],
  },
  {
    tint: "--l3",
    when: "Google Play · 15 Feb 2027",
    t: "Big apps can lose visibility",
    b: "If your app has more than 10 MB of compiled Java or Kotlin code, Google wants it shrunk before you upload. Skip it and fewer people may see your app, or publishing can be limited.",
    who: "Apps over 10 MB of that code, games over 50 MB. Smaller ones can ignore this.",
    src: ["Google's limits", "https://support.google.com/googleplay/android-developer/answer/18852573"],
  },
];

const REPORT: { s: "Pass" | "Fix"; t: string; b: string }[] = [
  { s: "Pass", t: "Your own code and Flutter itself", b: "Both are built for 16 KB phones. Nothing to do." },
  {
    s: "Fix",
    t: "One library: libold4k.so",
    b: "Built for 4 KB. From 1 Feb, Play will not release an update with this inside. Update the SDK it came from. If it is your own code, rebuild it with NDK r28 or newer.",
  },
  { s: "Pass", t: "How the file is packed", b: "Google's zipalign check says \"Verification successful\". It never looks inside the library, which is why this is easy to miss." },
];

const GET = [
  "One app, one build file, checked by me on my own laptop",
  "A short report in plain words: what passes, what fails, and why",
  "The exact fix for each problem, so any developer can do it",
  "One more check, free, after you fix it",
];

const STEPS = [
  { t: "Tell me what you have", b: "Email or WhatsApp. I reply and say if you need this at all. If you do, I send you a way to pay. If you don't, it ends there." },
  { t: "Send the build file", b: "The same file you upload to the store. I tell you how to send it. No source code and no passwords." },
  { t: "Get the report", b: "Within 2 working days of getting the file and the payment. Fix it, send the new build, and I check it again." },
];

/* $49 abroad, rupees in India. Titles and descriptions above keep $49,
   that is what search engines see. */
function USD49() {
  return PAY_INR ? <GeoSwap world="$49" india={rupees(RELEASE.inr)} /> : <>$49</>;
}

const FAQ: [string, string][] = [
  [
    "Will my app be removed on 1 February?",
    "Google's page talks about updates. It does not say the version already live gets taken down. The problem comes when you need to push a fix and can't.",
  ],
  [
    "Do you need my code or my passwords?",
    "No. I only need the finished file you give the store. Never send me your signing key, your keystore or any password. I delete your file once the second check is done.",
  ],
  [
    "Can you fix it too?",
    "Yes, if you want. That is separate from the $49. I tell you the price in writing first, and you can also give the report to your own developer.",
  ],
  [
    "What if nothing is wrong?",
    "Then the report says so and shows what I checked. You still pay the $49, because the work is the same.",
  ],
  [
    "What can you not check?",
    "How much memory your app uses on real phones. Google has limits for that too, from 15 February, but no file shows it. I will point you to the right screen in your Play Console.",
  ],
  [
    "I have more than one app.",
    "Tell me how many and I will send you one price for all of them. Agencies can give the report to clients under their own name.",
  ],
];

export default function ReleaseCheck() {
  return (
    <main id="top">
      <Crumbs name="Release check" path="/release-check" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(SERVICE) }} />

      <section className="wrap page-head pb-8 grid-bg glow" style={{ ["--tint" as string]: "var(--l4)" }}>
        <div className="ck-head">
          <div className="min-w-0">
            <p className="eyebrow reveal">Release check · <USD49 /></p>
            <h1 className="h2 mt-4 max-w-[16ch] reveal">{TITLE}</h1>
            <p className="lede mt-5 max-w-[54ch] reveal">
              New store rules start on 1 February, and your build can fail them
              without showing one warning. Send me the file. I tell you what
              will be blocked and how to fix it.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3 reveal">
              <a href="#check" className="btn-primary" data-ev="release_check_start">
                See if you need it
              </a>
              <a href="#report" className="btn">
                See a sample report
              </a>
            </div>
            <p className="mt-5 t-body text-[var(--soft)] reveal">
              <DaysLeft />
            </p>
          </div>
          <div className="ck-head-art reveal-slow" style={{ ["--tint" as string]: "var(--l4)" }}>
            <Gate />
          </div>
        </div>
      </section>

      <section id="check" className="wrap pb-10 md:pb-14 scroll-mt-24">
        <h2 className="h3 reveal">Do you even need this?</h2>
        <p className="mt-3 t-body text-[var(--soft)] max-w-[56ch] reveal">
          Some apps don&apos;t. Find out before you pay anyone, including me.
        </p>
        <div className="mt-7">
          <Quick />
        </div>
      </section>

      <section className="wrap pb-10 md:pb-14">
        <h2 className="h3 reveal">What changes in February</h2>
        <div className="mt-8 grid lg:grid-cols-3 gap-4">
          {RULES.map((r, i) => (
            <div
              key={r.t}
              className="layer-card reveal pad flex flex-col"
              style={{ ["--tint" as string]: `var(${r.tint})` }}
            >
              <RuleArt i={i} />
              <p className="mono fb-store">{r.when}</p>
              <h3 className="h4 mt-2">{r.t}</h3>
              <p className="mt-3 t-body text-[var(--mid)] leading-relaxed flex-1">{r.b}</p>
              <p className="mt-5 pt-4 border-t border-[var(--hair)] t-sm leading-relaxed">
                <span className="eyebrow block mb-1.5">Who it hits</span>
                {r.who}
              </p>
              <a className="fb-src mono self-start" href={r.src[1]} target="_blank" rel="noopener">
                {r.src[0]}
              </a>
            </div>
          ))}
        </div>
      </section>

      <section id="report" className="wrap pb-10 md:pb-14 scroll-mt-24">
        <div className="rk-two">
          <div className="min-w-0">
            <h2 className="h3 reveal">What the report looks like</h2>
            <p className="mt-3 t-body text-[var(--mid)] leading-relaxed max-w-[46ch] reveal">
              This is my own test app, with one old library put in on purpose.
              The build finished without a single warning about it.
            </p>
            <p className="mt-4 t-sm reveal">
              <Link href="/writing/zipalign-16kb-said-ok" className="link-u text-[var(--ink)]">
                Read the full test, with every command
              </Link>
            </p>
          </div>
          <div className="rk-report reveal">
            <div className="rk-report-top">
              <p className="font-semibold">Release check</p>
              <p className="mono t-xs text-[var(--soft)]">app-release.aab · 38.7&nbsp;MB</p>
            </div>
            <ul>
              {REPORT.map((r) => (
                <li key={r.t} data-s={r.s}>
                  <span className="rk-tag">{r.s}</span>
                  <div className="min-w-0">
                    <p className="font-semibold">{r.t}</p>
                    <p className="mt-1 t-sm text-[var(--mid)] leading-relaxed">{r.b}</p>
                  </div>
                </li>
              ))}
            </ul>
            <p className="rk-verdict">
              Not ready yet. One thing to fix.
            </p>
          </div>
        </div>
      </section>

      <section className="wrap pb-10 md:pb-14">
        <div className="rk-two rk-two-flip">
          <div className="layer-card reveal pad-lg" style={{ ["--tint" as string]: "var(--l2)" }}>
            <p className="rk-price">
              <USD49 /> <span>for one app</span>
            </p>
            <ul className="rk-get mt-6">
              {GET.map((g) => (
                <li key={g}>{g}</li>
              ))}
            </ul>
            <a href="#check" className="btn-primary mt-7" data-ev="release_check_start">
              Start here
            </a>
          </div>
          <div className="min-w-0">
            <h2 className="h3 reveal">How it goes</h2>
            <ol className="mt-6 grid gap-6">
              {STEPS.map((s, i) => (
                <li key={s.t} className="relative pl-12 reveal">
                  <span className="absolute left-0 top-0.5 mono t-xs text-[var(--soft)]">0{i + 1}</span>
                  <p className="h4">{s.t}</p>
                  <p className="mt-2 t-body text-[var(--mid)] leading-relaxed max-w-[52ch]">{s.b}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="wrap pb-10 md:pb-14">
        <h2 className="h3 reveal">Questions people ask</h2>
        <div className="mt-5 max-w-[70ch] fb-faq">
          {FAQ.map(([q, a]) => (
            <details key={q} className="reveal">
              <summary>{q}</summary>
              <p>{PAY_INR && a.includes("$49") ? <GeoSwap world={a} india={a.replace("$49", rupees(RELEASE.inr))} /> : a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="wrap pb-4 page-end">
        <div className="band grid-bg rounded-2xl pad-lg overflow-hidden">
          <h2 className="h2 max-w-[20ch]">Rather do it yourself? Good.</h2>
          <p className="mt-5 max-w-[58ch] text-[var(--soft)] leading-relaxed">
            The two main checks are in free posts, with every command. If you get stuck, or you
            just don&apos;t want to open a terminal, that is what the <USD49 /> is for.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/check/16kb-page-size" className="btn">Free 16 KB checker, no terminal</Link>
            <Link href="/writing/fix-16kb-flutter" className="btn">Check and fix an Android app</Link>
            <Link href="/writing/developer-id-1-feb-2027" className="btn">Check a Mac app</Link>
            <Link href="/shop/flutter-16kb-fix" className="btn">Scripts for the Android fix, <Money id="kb16" price="$12" className="" /></Link>
            <a href="#check" className="btn-primary">Ask me to do it</a>
          </div>
        </div>
      </section>
    </main>
  );
}
