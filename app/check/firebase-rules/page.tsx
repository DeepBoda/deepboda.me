import Crumbs from "@/app/crumbs";
import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/content";
import Checker from "./checker";

const PATH = "/check/firebase-rules";
const TITLE = "Firebase security rules checker";
const DESC =
  "Paste your Firestore, Storage or Realtime Database rules and see what is open to anyone, test mode dates and rules that do nothing. Free, nothing is sent.";

export const metadata: Metadata = {
  title: "Firebase security rules checker: Firestore, Storage, RTDB",
  description: DESC,
  alternates: { canonical: `${SITE.url}${PATH}` },
  openGraph: { title: TITLE, description: DESC, url: `${SITE.url}${PATH}`, images: ["/og/check-firebase.png"] },
  twitter: { card: "summary_large_image", title: TITLE, images: ["/og/check-firebase.png"] },
};

const FAQ: [string, string][] = [
  [
    "What is wrong with test mode rules?",
    "Test mode writes a rule like request.time < timestamp.date(2027, 1, 28). Until that date anyone with your project ID can read and write everything. On that date every read and write starts being refused, so the app breaks for everyone at once.",
  ],
  [
    "Is request.auth != null enough?",
    "No. It means any signed in account can read and change every document the rule covers, including other people's. Firebase's own docs list it as not recommended. Match on the user's id instead, like request.auth.uid == userId.",
  ],
  [
    "I have a rule that says false. Why is the data still open?",
    "In Firestore, when more than one rule matches, the request is allowed if any of them allows it. A match /{document=**} rule that allows will win over your stricter rules. In Realtime Database, a rule higher up the tree already decided, and a deeper rule cannot take access away.",
  ],
  [
    "Are my rules sent anywhere?",
    "No. They are read by code running in this tab. Nothing goes to my server or to Firebase.",
  ],
  [
    "Does this replace the Rules Playground?",
    "No, use both. The Playground in the Firebase console answers one question at a time: would this exact request be allowed? This page reads the whole file and points at the patterns Firebase calls insecure. Then try a signed out read in the Playground to confirm.",
  ],
  [
    "My Storage rules only allow signed in uploads. Why the warning?",
    "Without a limit on request.resource.size and contentType, any allowed user can upload any file of any size, and you pay to store and serve it. Firebase's Storage docs show the limit inside the rule.",
  ],
];

const LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      name: TITLE,
      url: `${SITE.url}${PATH}`,
      description: DESC,
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Any",
      browserRequirements: "A modern browser",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      author: { "@id": `${SITE.url}/#person` },
    },
    {
      "@type": "FAQPage",
      mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
    },
  ],
};

const CHECKS: [string, string][] = [
  ["Open to anyone", "Rules with no condition, or if true, so people who are not signed in can read or write."],
  ["Test mode dates", "The request.time rule from test mode, with the day it opens or the day it already broke your app."],
  ["Any signed in user", "request.auth != null on its own, which gives every account everyone's data."],
  ["Rules that do nothing", "A catch all match that beats your stricter rules, or a Realtime Database false under a parent that already allowed."],
  ["Updates anyone can take over", "Owner checks that look only at the new data, so someone can write their own id into your document."],
  ["Uploads with no limit", "Storage writes with no size or file type check."],
];

export default function FirebaseRules() {
  return (
    <main id="top">
      <Crumbs name="Firebase security rules checker" path={PATH} parent={{ name: "Free checks", path: "/check" }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(LD) }} />

      <section className="wrap page-head pb-8 grid-bg glow" style={{ ["--tint" as string]: "var(--l1)" }}>
        <p className="eyebrow reveal">Free check · Firestore, Storage, Realtime Database</p>
        <h1 className="h2 mt-4 max-w-[20ch] reveal">Are your Firebase rules open to anyone?</h1>
        <p className="lede mt-5 max-w-[58ch] reveal">
          Your Firebase config ships inside your app, so the rules are the only lock. Paste them here and see which
          doors are open, when test mode runs out, and which rules look strict but do nothing.
        </p>
      </section>

      <section className="wrap pb-12 md:pb-16">
        <Checker />
      </section>

      <section className="wrap pb-12 md:pb-16">
        <h2 className="h2">What it looks for</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {CHECKS.map(([t, b]) => (
            <div key={t} className="card p-6">
              <h3 className="h3">{t}</h3>
              <p className="mt-3 t-body text-[var(--soft)]">{b}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 t-body text-[var(--soft)] max-w-[68ch]">
          Every check follows Firebase&apos;s own guide to insecure rules. It does not know your data, so a collection
          that is public on purpose, like published posts, shows as something to check, not as a failure.
        </p>
      </section>

      <section className="wrap pb-12 md:pb-16">
        <h2 className="h2">Questions</h2>
        <div className="mt-6 grid gap-3 max-w-[76ch]">
          {FAQ.map(([q, a]) => (
            <details key={q} className="card p-5">
              <summary className="cursor-pointer font-semibold">{q}</summary>
              <p className="mt-3 t-body text-[var(--soft)] leading-relaxed">{a}</p>
            </details>
          ))}
        </div>
        <p className="mt-6 t-sm text-[var(--faint)]">
          Sources (Firebase docs):{" "}
          <a href="https://firebase.google.com/docs/rules/insecure-rules" className="underline underline-offset-4" rel="noopener">Avoid insecure rules</a>,{" "}
          <a href="https://firebase.google.com/docs/firestore/security/rules-structure" className="underline underline-offset-4" rel="noopener">Structuring Firestore rules</a>,{" "}
          <a href="https://firebase.google.com/docs/storage/security" className="underline underline-offset-4" rel="noopener">Storage security</a>.
        </p>
      </section>

      <section className="wrap pb-4 page-end">
        <div className="band grid-bg rounded-2xl pad-lg overflow-hidden">
          <p className="eyebrow" style={{ color: "var(--accent)" }}>Built it fast with AI?</p>
          <h2 className="h2 mt-4 max-w-[22ch]">The rules are usually where it was rushed.</h2>
          <p className="mt-5 max-w-[58ch] text-[var(--soft)] leading-relaxed">
            Premortem checks the rest of the project the same way: keys in the code, webhooks anyone can fake, store
            deadlines.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href="/premortem/" className="btn-primary">Scan the whole app</a>
            <Link href="/check/16kb-page-size" className="btn">Android app? Check 16 KB too</Link>
            <Link href="/check" className="btn">All free checks</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
