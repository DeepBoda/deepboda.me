import Crumbs from "@/app/crumbs";
import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/content";
import DaysLeft from "@/app/release-check/days-left";
import Checker from "./checker";
import { ERROR_PAGES, LIB_PAGES } from "./error-page";
import ReleasePrice from "@/app/release-price";
import Money from "@/app/money";

const PATH = "/check/16kb-page-size";
const TITLE = "16 KB page size checker for your APK or AAB";
const DESC =
  "Drop your APK or AAB and see which native libraries Google Play will block from 1 Feb 2027. Free, runs in your browser, the file is never uploaded.";

export const metadata: Metadata = {
  title: "16 KB page size checker: APK and AAB, free",
  description: DESC,
  alternates: { canonical: `${SITE.url}${PATH}` },
  openGraph: { title: TITLE, description: DESC, url: `${SITE.url}${PATH}`, images: ["/og/check-16kb.png"] },
  twitter: { card: "summary_large_image", title: TITLE, images: ["/og/check-16kb.png"] },
};

const FAQ: [string, string][] = [
  [
    "When does Google Play start blocking updates?",
    "From 1 February 2027, for apps that target Android 15 or higher. If the update does not support 16 KB memory pages, you cannot release it.",
  ],
  [
    "My app has no lib folder. Do I need this?",
    "No. If there are no .so files, the app has no native code and 16 KB does not apply. Google says plain Kotlin and Java apps already support it.",
  ],
  [
    "zipalign -P 16 said Verification successful. Am I fine?",
    "Not always. zipalign checks where each library starts inside the zip. It never opens the library. I put a 4 KB library in a Flutter app and zipalign still said OK. This page checks both.",
  ],
  [
    "Is my file uploaded anywhere?",
    "No. The page reads the zip directory and the first few kilobytes of each library inside your browser tab. You can turn off your internet after the page loads and it still works.",
  ],
  [
    "Should I check the APK or the AAB?",
    "The AAB, because that is what you upload to Play. It also holds the setting that tells Play how to align the APKs it builds for each phone. An APK works too.",
  ],
  [
    "The app opens fine on a 16 KB phone. Why does it fail here?",
    "Android can run an old app in a compatibility mode and show a warning. In my lab the old app opened and showed \"This app isn't 16 KB compatible\". It ran, but Play will still block the update.",
  ],
];

const LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      name: "16 KB page size checker",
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

export default function Check16kb() {
  return (
    <main id="top">
      <Crumbs name="16 KB page size checker" path={PATH} parent={{ name: "Free checks", path: "/check" }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(LD) }} />

      <section className="wrap page-head pb-8 grid-bg glow" style={{ ["--tint" as string]: "var(--l6)" }}>
        <p className="eyebrow reveal">Free check · <DaysLeft /></p>
        <h1 className="h2 mt-4 max-w-[20ch] reveal">{TITLE}</h1>
        <p className="lede mt-5 max-w-[58ch] reveal">
          Google Play stops taking updates that do not support 16 KB memory pages on 1 Feb 2027. One old library
          inside your app is enough. Drop the file and see which ones, by name, in a few seconds.
        </p>
      </section>

      <section className="wrap pb-12 md:pb-16">
        <Checker />
      </section>

      <section className="wrap pb-12 md:pb-16" aria-labelledby="seen-h">
        <h2 id="seen-h" className="h3">Got one of these messages?</h2>
        <ul className="mt-4 space-y-2 t-body">
          {ERROR_PAGES.map((e) => (
            <li key={e.path}>
              <Link href={e.path} className="underline underline-offset-4 mono">{e.line}</Link>
            </li>
          ))}
        </ul>
        <h3 className="mt-8 t-md font-semibold">Or one of these library names?</h3>
        <ul className="mt-3 space-y-2 t-body">
          {LIB_PAGES.map((e) => (
            <li key={e.path}>
              <Link href={e.path} className="underline underline-offset-4 mono break-words">{e.line}</Link>
              <span className="text-[var(--soft)]"> · {e.from}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap pb-12 md:pb-16">
        <div className="grid gap-5 md:grid-cols-3">
          <div className="card p-6">
            <p className="eyebrow">Check 1</p>
            <h2 className="h3 mt-3">Inside each library</h2>
            <p className="mt-3 t-body text-[var(--soft)]">
              Every 64-bit <code className="mono">.so</code> (arm64-v8a and x86_64) must have its LOAD segments
              aligned to 16 KB or more. 4 KB is the one that fails. Its RELRO part must also end on a 16 KB line,
              or end with its segment. Both rules are from Google&apos;s page.
            </p>
          </div>
          <div className="card p-6">
            <p className="eyebrow">Check 2</p>
            <h2 className="h3 mt-3">Where it sits in the zip</h2>
            <p className="mt-3 t-body text-[var(--soft)]">
              In an APK, a library stored uncompressed has to start on a 16 KB boundary. This is the part
              <code className="mono"> zipalign -P 16</code> checks, and the only part it checks.
            </p>
          </div>
          <div className="card p-6">
            <p className="eyebrow">Check 3</p>
            <h2 className="h3 mt-3">The bundle setting</h2>
            <p className="mt-3 t-body text-[var(--soft)]">
              An AAB carries a setting that tells Play how to align the APKs it builds. A 4 KB setting means an old
              Android Gradle Plugin. Google asks for 8.5.1 or newer.
            </p>
          </div>
        </div>
      </section>

      <section className="wrap pb-12 md:pb-16">
        <div className="max-w-[68ch]">
          <h2 className="h2">Why I built this</h2>
          <p className="mt-5 t-md text-[var(--soft)] leading-relaxed">
            I put a 4 KB library in a Flutter app on purpose. The build passed with no warning, and{" "}
            <code className="mono">zipalign</code> said Verification successful. The app even opened on a 16 KB
            emulator, in compatibility mode. The only thing that caught it was looking inside the library.
          </p>
          <p className="mt-4 t-md text-[var(--soft)] leading-relaxed">
            Google&apos;s checks need Android Studio or the NDK on your machine. This one needs a browser, so the
            person who owns the app can check it too, not only the developer.
          </p>
          <p className="mt-4 t-md text-[var(--soft)] leading-relaxed">
            Both lab write-ups:{" "}
            <Link href="/writing/zipalign-16kb-said-ok" className="underline underline-offset-4">zipalign said OK, the library was 4 KB</Link>{" "}
            and{" "}
            <Link href="/writing/fix-16kb-flutter" className="underline underline-offset-4">fixing ten old libraries in a Flutter app</Link>.
          </p>
          <h3 className="h3 mt-10">What this does not check</h3>
          <ul className="mt-4 space-y-2 t-body text-[var(--soft)] list-disc pl-5">
            <li>Whether the app works on a real 16 KB phone. It only reads the file.</li>
            <li>The other Feb 2027 Play rules, like the memory limits, which Play measures on real devices.</li>
          </ul>
        </div>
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
          Source:{" "}
          <a href="https://developer.android.com/guide/practices/page-sizes" className="underline underline-offset-4" rel="noopener">
            Support 16 KB page sizes
          </a>{" "}
          (Android Developers).
        </p>
      </section>

      <section className="wrap pb-4 page-end">
        <div className="band grid-bg rounded-2xl pad-lg overflow-hidden">
          <p className="eyebrow" style={{ color: "var(--accent)" }}>Want someone to just fix it?</p>
          <h2 className="h2 mt-4 max-w-[22ch]">Send me the build. I tell you which plugin, which version, what to change.</h2>
          <p className="mt-5 max-w-[58ch] text-[var(--soft)] leading-relaxed">
            One build, checked for 16 KB and the other Feb 2027 rules, with a written list of fixes. <ReleasePrice />.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/release-check" className="btn-primary">Release check, <ReleasePrice /></Link>
            <Link href="/shop/flutter-16kb-fix" className="btn">Do it yourself with the kit, <Money id="kb16" price="$12" className="" /></Link>
            <Link href="/check" className="btn">All free checks</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
