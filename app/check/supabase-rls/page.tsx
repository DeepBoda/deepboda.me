import Crumbs from "@/app/crumbs";
import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/content";
import Checker from "./checker";

const PATH = "/check/supabase-rls";
const TITLE = "Supabase RLS checker";
const DESC =
  "Paste your Supabase SQL and see tables with RLS off, policies anyone passes and views that skip RLS. Optional row count with your public key. Free, no install.";

export const metadata: Metadata = {
  title: "Supabase RLS checker: find tables open to anyone",
  description: DESC,
  alternates: { canonical: `${SITE.url}${PATH}` },
  openGraph: { title: TITLE, description: DESC, url: `${SITE.url}${PATH}`, images: ["/og/check-supabase.png"] },
  twitter: { card: "summary_large_image", title: TITLE, images: ["/og/check-supabase.png"] },
};

const FAQ: [string, string][] = [
  [
    "What happens if RLS is off on a table?",
    "Supabase's docs say a table in an exposed schema without RLS is readable and writable by any role with a grant on it. The public schema is exposed by default and your publishable key ships inside your app. Supabase's own linter rates it ERROR and says anyone with your project URL can read and change the table.",
  ],
  [
    "I enabled RLS. Am I safe?",
    "Only if the policies are right. A policy that is always true, like using (true), lets everyone it applies to see every row. A policy with no to clause applies to public, which includes anon. And views skip RLS by default unless you set security_invoker = true.",
  ],
  [
    "Is my SQL sent anywhere?",
    "No. Step 1 runs entirely in this tab. Step 2 is optional: your browser talks straight to your own Supabase project, never to my server, and only asks for row counts.",
  ],
  [
    "Does the row count download my data?",
    "No. It sends a HEAD request with Prefer: count=exact for each table. Postgres answers with a number in a header and no rows. Nothing is written.",
  ],
  [
    "Why does it refuse my secret key?",
    "A secret key, or the legacy service_role key, bypasses every RLS policy, so a count with it proves nothing. Supabase's docs say it must never be in a browser. The page checks the key format and refuses it before anything is sent.",
  ],
  [
    "Why can't it list my tables from the URL alone?",
    "Supabase's API list of tables (GET /rest/v1/) only accepts secret keys. So the table names come from the SQL you paste, which is also how the checker sees your policies.",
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
  ["RLS off", "Tables in public with no enable row level security, and policies that do nothing because RLS never got turned on."],
  ["Policies anyone passes", "using (true) for anon or with no to clause, and policies that only check someone is signed in."],
  ["Views that skip RLS", "Views without security_invoker = true, and views that put auth.users behind your API."],
  ["Functions with admin rights", "security definer functions anyone can call over the API, and ones with no fixed search_path."],
  ["Roles users can edit", "Policies that trust user_metadata, which every user can change for themselves."],
  ["Secret keys in the paste", "An sb_secret_ or service_role key in the text, which means it is somewhere it should not be."],
];

export default function SupabaseRls() {
  return (
    <main id="top">
      <Crumbs name="Supabase RLS checker" path={PATH} parent={{ name: "Free checks", path: "/check" }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(LD) }} />

      <section className="wrap page-head pb-8 grid-bg glow" style={{ ["--tint" as string]: "var(--l2)" }}>
        <p className="eyebrow reveal">Free check · Row Level Security</p>
        <h1 className="h2 mt-4 max-w-[20ch] reveal">Can anyone read your Supabase tables?</h1>
        <p className="lede mt-5 max-w-[58ch] reveal">
          Your publishable key ships inside your app, so RLS is the only thing between a visitor and your data. Paste
          your SQL and see which tables are open, which policies let everyone through, and which views skip RLS.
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
          The checks follow Supabase&apos;s RLS guide and the lints in its Security Advisor. It reads only the public
          schema, the one the API exposes by default. A table that is public on purpose, like published posts, shows
          as something to check, not as a failure.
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
          Sources (Supabase docs):{" "}
          <a href="https://supabase.com/docs/guides/database/postgres/row-level-security" className="underline underline-offset-4" rel="noopener">Row Level Security</a>,{" "}
          <a href="https://supabase.com/docs/guides/database/database-linter" className="underline underline-offset-4" rel="noopener">Database linter</a>,{" "}
          <a href="https://supabase.com/docs/guides/api/api-keys" className="underline underline-offset-4" rel="noopener">API keys</a>.
        </p>
      </section>

      <section className="wrap pb-4 page-end">
        <div className="band grid-bg rounded-2xl pad-lg overflow-hidden">
          <p className="eyebrow" style={{ color: "var(--accent)" }}>Built it fast with AI?</p>
          <h2 className="h2 mt-4 max-w-[22ch]">RLS is usually the step that got skipped.</h2>
          <p className="mt-5 max-w-[58ch] text-[var(--soft)] leading-relaxed">
            Premortem checks the rest of the project the same way: keys in the frontend, webhooks anyone can fake, store
            deadlines.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href="/premortem/" className="btn-primary">Scan the whole app</a>
            <Link href="/check/firebase-rules" className="btn">On Firebase? Check your rules</Link>
            <Link href="/check" className="btn">All free checks</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
