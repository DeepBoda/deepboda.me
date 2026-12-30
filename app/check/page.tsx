import Crumbs from "@/app/crumbs";
import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/content";

const PATH = "/check";
const TITLE = "Free checks for an app you built fast";
const DESC =
  "Free checks for apps built fast or with AI: Google Play 16 KB pages, Firebase rules and Supabase row level security. They run in your browser and nothing is uploaded.";

export const metadata: Metadata = {
  title: "Free app security checks: 16 KB, Firebase rules, Supabase RLS",
  description: DESC,
  alternates: { canonical: `${SITE.url}${PATH}` },
  openGraph: { title: TITLE, description: DESC, url: `${SITE.url}${PATH}`, images: ["/og/check.png"] },
  twitter: { card: "summary_large_image", title: TITLE, images: ["/og/check.png"] },
};

type Tool = { href: string; name: string; bring: string; finds: string; cta: string; tint: string; ext?: boolean };

const TOOLS: Tool[] = [
  {
    href: "/check/16kb-page-size",
    name: "16 KB page size checker",
    bring: "An APK, AAB or .so file",
    finds: "Every 64-bit library that is not 16 KB aligned. From 1 Feb 2027 Google Play blocks updates that have one.",
    cta: "Check my Android build",
    tint: "var(--l2)",
  },
  {
    href: "/check/firebase-rules",
    name: "Firebase rules checker",
    bring: "firestore.rules, storage.rules or database.rules.json",
    finds: "Rules open to anyone, the test mode date, rules that look strict but do nothing, and uploads with no size limit.",
    cta: "Check my Firebase rules",
    tint: "var(--l1)",
  },
  {
    href: "/check/supabase-rls",
    name: "Supabase RLS checker",
    bring: "Your migrations or a supabase db dump",
    finds: "Tables with RLS off, policies that let anyone read or change rows, and views or functions that skip RLS. Can also count the rows your public key sees.",
    cta: "Check my Supabase SQL",
    tint: "var(--l3)",
  },
  {
    href: "/premortem/",
    name: "Premortem, the whole app",
    bring: "The project folder",
    finds: "About 50 checks across the whole project: leaked keys, webhooks nobody verifies, admin routes with no login, store rules. The scan is free.",
    cta: "Scan the whole app",
    tint: "var(--l4)",
    ext: true,
  },
];

const PICK: [string, string, string][] = [
  ["Your app is on Google Play", "/check/16kb-page-size", "16 KB checker"],
  ["Your data is in Firebase", "/check/firebase-rules", "Firebase rules checker"],
  ["Your data is in Supabase", "/check/supabase-rls", "Supabase RLS checker"],
  ["Not sure, or you want everything checked", "/premortem/", "Premortem"],
];

/* Each line is something Premortem or one of the checks above really looks for. */
const LIST: [string, string, string, string][] = [
  ["A secret key in code that ships to the browser or the app", "Anyone can open the app or the page source and copy it.", "/premortem/", "Premortem"],
  [".env files that git will commit, or baked into a Docker image", "Anyone with the repo or the image can read every secret in it.", "/premortem/", "Premortem"],
  ["Firebase rules open to anyone", "Your project ID ships in the app, so the rules are the only lock.", "/check/firebase-rules", "Firebase checker"],
  ["Supabase tables with RLS off", "Your public key ships in the app, so anyone can read and change those rows.", "/check/supabase-rls", "Supabase checker"],
  ["Payment webhooks nobody verifies", "Anyone can send a fake \"payment done\" and get the paid plan.", "/premortem/", "Premortem"],
  ["Admin routes with no login check", "Anyone who finds the URL can use them.", "/premortem/", "Premortem"],
  ["Login tokens kept in localStorage", "Any script that runs on the page can read them.", "/premortem/", "Premortem"],
  ["Source maps shipped to production", "Your original code is readable by anyone.", "/premortem/", "Premortem"],
  ["Release build signed with the debug key", "Google Play turns it down.", "/premortem/", "Premortem"],
  ["Native libraries that are not 16 KB aligned", "From 1 Feb 2027 Google Play blocks the update.", "/check/16kb-page-size", "16 KB checker"],
];

const FAQ: [string, string][] = [
  [
    "Are my files uploaded?",
    "No. Each check reads your file with code running in this tab, and the file never leaves your browser. The optional Supabase row count is the one step that sends a request, and it goes straight to your own Supabase project.",
  ],
  [
    "Are they really free?",
    "Yes. The three checks are free, with no signup and no limit. Premortem's scan is free too. Its paid plan adds a fix prompt and a check for every finding.",
  ],
  [
    "What do they not catch?",
    "They read files, not your running app or your servers. A clean result means none of these known mistakes were found, not that the app is safe. For that you want a person to look.",
  ],
  [
    "Who made these?",
    "Me, Deep Boda, a DevOps and backend engineer. Every rule follows the official Google, Firebase or Supabase docs, linked on each page. The 16 KB check came out of my own lab app, where Google's zipalign said the build was fine and it was not.",
  ],
];

const LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      name: TITLE,
      url: `${SITE.url}${PATH}`,
      description: DESC,
      author: { "@id": `${SITE.url}/#person` },
      mainEntity: {
        "@type": "ItemList",
        itemListElement: TOOLS.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, url: `${SITE.url}${t.href}` })),
      },
    },
    {
      "@type": "FAQPage",
      mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
    },
  ],
};

function Go({ href, ext, className, children }: { href: string; ext?: boolean; className: string; children: React.ReactNode }) {
  return ext ? <a href={href} className={className}>{children}</a> : <Link href={href} className={className}>{children}</Link>;
}

export default function CheckHub() {
  return (
    <main id="top">
      <Crumbs name="Free checks" path={PATH} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(LD) }} />

      <section className="wrap page-head pb-8 grid-bg glow" style={{ ["--tint" as string]: "var(--l4)" }}>
        <p className="eyebrow reveal">Free checks · run in your browser</p>
        <h1 className="h2 mt-4 max-w-[22ch] reveal">Built your app fast, or with AI? Check the parts that break first.</h1>
        <p className="lede mt-5 max-w-[58ch] reveal">
          Each check reads your file right here in this tab. Nothing is uploaded and there is no signup. Pick the one that
          matches what you built, or scan the whole project.
        </p>
      </section>

      <section className="wrap pb-12 md:pb-16">
        <div className="grid gap-4 md:grid-cols-2">
          {TOOLS.map((t) => (
            <div key={t.href} className="chk-card card p-6" style={{ ["--tint" as string]: t.tint }}>
              <h2 className="h3">{t.name}</h2>
              <p className="chk-bring mt-3">
                <span>You bring</span> {t.bring}
              </p>
              <p className="chk-finds mt-3 t-body text-[var(--soft)]">{t.finds}</p>
              <Go href={t.href} ext={t.ext} className={t.ext ? "btn-primary mt-5" : "btn mt-5"}>
                {t.cta}
              </Go>
            </div>
          ))}
        </div>
      </section>

      <section className="wrap pb-12 md:pb-16">
        <h2 className="h2">Which one do I need?</h2>
        <div className="mt-6 grid gap-2 max-w-[60rem]">
          {PICK.map(([if_, href, name]) => (
            <Go key={href} href={href} ext={href.startsWith("/premortem")} className="chk-pick">
              <span>{if_}</span>
              <b>{name} →</b>
            </Go>
          ))}
        </div>
      </section>

      <section className="wrap pb-12 md:pb-16">
        <h2 className="h2">The checklist for an app built fast</h2>
        <p className="mt-4 t-body text-[var(--soft)] max-w-[64ch]">
          Ten mistakes that leave an app built fast open to anyone, or blocked from the store. Each one has a check above
          that finds it.
        </p>
        <ol className="chk-list mt-6">
          {LIST.map(([t, why, href, by], i) => (
            <li key={t}>
              <span className="chk-n">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <b>{t}</b>
                <span className="chk-why">{why}</span>
              </div>
              <Go href={href} ext={href.startsWith("/premortem")} className="chk-by">
                {by}
              </Go>
            </li>
          ))}
        </ol>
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
      </section>

      <section className="wrap pb-4 page-end">
        <div className="band grid-bg rounded-2xl pad-lg overflow-hidden">
          <p className="eyebrow" style={{ color: "var(--accent)" }}>Rather have a person look?</p>
          <h2 className="h2 mt-4 max-w-[22ch]">Send it to me. I tell you what to fix first.</h2>
          <p className="mt-5 max-w-[58ch] text-[var(--soft)] leading-relaxed">
            A store build checked against the February 2027 rules, or a week on the whole app with a written report. You
            keep the report whether you hire me after or not.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/release-check" className="btn-primary">Check my store build</Link>
            <Link href="/services?for=business#brief" className="btn">Audit the whole app</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
