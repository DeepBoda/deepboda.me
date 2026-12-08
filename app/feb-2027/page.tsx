import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/content";
import CopyLine from "../copy-line";
import DaysLeft from "./days-left";
import { RuleArt } from "./art";

const TITLE = "Feb 2027 store deadlines: 16 KB pages, DEX, memory, Developer ID";
const DESC =
  "Four Play and Apple rules start in February 2027. A free command line check reads your APK, AAB, .app or .pkg and tells you which ones your build fails.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: `${SITE.url}/feb-2027` },
  openGraph: { title: TITLE, description: DESC, url: `${SITE.url}/feb-2027` },
};

const REPO = "https://github.com/DeepBoda/store-preflight";

const RULES: {
  name: string;
  tint: string;
  store: string;
  who: string;
  what: string;
  check: string;
  fix: string;
  src: [string, string];
}[] = [
  {
    name: "16 KB memory pages",
    tint: "--l1",
    store: "Google Play",
    who: "Android apps targeting Android 15 or newer that ship 64-bit native code. Flutter, React Native and most games do.",
    what: "From 1 Feb 2027 Play won't let you release an update that doesn't support 16 KB pages.",
    check: "Reads the LOAD alignment of every 64-bit .so, the zip offset of uncompressed libs in an APK, and the PAGE_ALIGNMENT setting inside an AAB.",
    fix: "NDK r28 or newer, or -Wl,-z,max-page-size=16384 on older NDKs. AGP 8.5.1 or newer for the zip side. Prebuilt SDKs need their own update.",
    src: ["developer.android.com, page sizes", "https://developer.android.com/guide/practices/page-sizes"],
  },
  {
    name: "DEX optimisation",
    tint: "--l3",
    store: "Google Play",
    who: "Apps with more than 10 MB of DEX code, games with more than 50 MB. Below that it isn't enforced.",
    what: "Play wants at least 25% optimisation, shrinking and obfuscation. Miss it and visibility and publishing can be limited.",
    check: "Adds up every classes.dex, reads the R8 or D8 build marker, and estimates how many classes got renamed.",
    fix: "isMinifyEnabled = true on the release build type, and keep rules that keep only what reflection needs.",
    src: ["Play Console help, technical quality", "https://support.google.com/googleplay/android-developer/answer/17492799"],
  },
  {
    name: "Memory and bitmap limits",
    tint: "--l4",
    store: "Google Play",
    who: "Apps and games on phones and tablets. Limits go by device RAM tier and process state.",
    what: "Play looks at the 90th percentile over 28 days. Over the line has the same visibility and publishing risk.",
    check: "Nothing. No file can tell how your app behaves on a 4 GB phone in the background, so the tool says so and moves on.",
    fix: "Android vitals in Play Console has the new memory metrics. Drop bitmaps when the app goes to the background.",
    src: ["Play Console help, technical quality", "https://support.google.com/googleplay/android-developer/answer/17492799"],
  },
  {
    name: "Developer ID CA",
    tint: "--l5",
    store: "Apple",
    who: "Mac apps and installers shipped outside the App Store, signed with a Developer ID certificate.",
    what: "The old Developer ID intermediate expires 1 Feb 2027. Packages signed through it will no longer install. Notarised apps with a secure timestamp keep working.",
    check: "Pulls the certificates out of the code signature or the pkg's xar header and reads which CA issued yours. Same answer on Linux as codesign gives on a Mac.",
    fix: "Make new Developer ID certificates from the G2 CA, then re-sign and re-notarise. Re-sign every .pkg you still hand out.",
    src: ["developer.apple.com, Developer ID intermediate", "https://developer.apple.com/support/developer-id-intermediate-certificate/"],
  },
];

type Line = [s: "PASS" | "FAIL" | "WARN" | "INFO" | "" | "$" | "h", t: string];

const OUT: Line[] = [
  ["$", "npx store-preflight app-release.apk libold4k.so MyApp.app MyApp-1.4.pkg"],
  ["", ""],
  ["h", "app-release.apk  (Android APK)"],
  ["PASS", "16 KB pages       all 3 64-bit libs have LOAD alignment of 16 KB or more"],
  ["PASS", "zip alignment     all 3 uncompressed libs start on a 16 KB boundary"],
  ["PASS", "DEX optimisation  21.5 MB of DEX, over the 10 MB line. R8 ran in release mode and 34% of classes are renamed. Play Console shows the exact %"],
  ["INFO", "memory limits     the Feb 2027 memory and bitmap limits are measured on real devices (90th percentile, 28 days). No file check can see them. Watch Android vitals"],
  ["", ""],
  ["h", "libold4k.so  (ELF 64-bit library)"],
  ["FAIL", "16 KB pages       LOAD alignment 4 KB, needs 16 KB. Rebuild with NDK r28+, or r27 and older with -Wl,-z,max-page-size=16384"],
  ["", ""],
  ["h", "MyApp.app  (macOS app)"],
  ["WARN", "Developer ID CA   old Developer ID CA, ends 1 Feb 2027. This build has a secure timestamp, so it keeps working after that day, but this cert can't sign anything new. Make a G2 Developer ID Application cert before your next release"],
  ["", ""],
  ["h", "MyApp-1.4.pkg  (pkg)"],
  ["FAIL", "Developer ID CA   Installer cert from the old Developer ID CA, which ends 1 Feb 2027. Apple says packages signed with these certs will no longer install after that. Re-sign with a G2 Developer ID Installer cert"],
  ["", ""],
  ["", "2 fail, 1 warn, 3 pass"],
];

const FOUND: [string, string, string][] = [
  ["11 of 13", "Developer ID apps on my Mac are still signed through the old CA", "They keep running, every one has a secure timestamp. Their next release needs a G2 certificate. 2 have already moved."],
  ["4 KB", "is what NDK r26 and r27 build by default", "Same C file through four NDKs: r26.1, r27.0 and r27.1 gave 4 KB, r28.2 gave 16 KB. A prebuilt .so from an old SDK stays 4 KB whatever NDK you use."],
  ["44.3 MB", "of DEX in my own app's debug build, 21.5 MB in release", "Debug is D8 with nothing renamed. Release is R8 full mode with 34% of classes renamed. Over the 10 MB line either way, so R8 has to stay on."],
  ["2020", "installer pkg from a big vendor fails the check", "Its CA expires 1 Feb 2027. The same vendor's 2023 installer was already on G2, so this is about old builds still being handed out."],
];

const FAQ: [string, string][] = [
  [
    "Will my Mac app stop opening on 1 Feb 2027?",
    "If it's notarised, no. Notarisation needs a secure timestamp, and Apple says timestamped notarised apps keep working. What stops is signing anything new with that certificate, and .pkg installers signed through the old CA stop installing.",
  ],
  [
    "My app is small. Does the DEX rule apply?",
    "Only above 10 MB of DEX for apps and 50 MB for games. The tool prints your number and says when you're under the line.",
  ],
  [
    "Is the renamed % the number Play uses?",
    "No. It's a quick signal from the class names. Some SDKs ship already renamed, so even a debug build shows 5 to 10%. Play Console shows the real percentages for each bundle you upload.",
  ],
  [
    "Does it send my build anywhere?",
    "No. It reads the file on your machine and never opens a network connection. Node 18 or newer, no dependencies.",
  ],
];

export default function Feb2027() {
  return (
    <main id="top">
      <section className="wrap page-head pb-9 grid-bg glow" style={{ ["--tint" as string]: "var(--l1)" }}>
        <p className="eyebrow reveal">Free tool</p>
        <h1 className="h2 mt-4 max-w-[18ch] reveal">Four store rules start in February 2027.</h1>
        <p className="lede mt-5 max-w-[58ch] reveal">
          Three from Google Play, one in Apple&apos;s certificate chain. None of them shows up in your build log.
          One command reads your APK, AAB, .app or .pkg and tells you which ones your build fails.
        </p>
        <div className="mt-6 max-w-[560px] reveal">
          <CopyLine text="npx store-preflight app-release.aab" />
        </div>
        <p className="mt-4 t-body text-[var(--soft)] reveal">
          <DaysLeft /> · runs offline · <a className="link-u" href={REPO}>source on GitHub</a>
        </p>
      </section>

      <div className="wrap pb-4">
        <div className="grid lg:grid-cols-2 gap-5 items-start">
          {RULES.map((r, i) => (
            <section
              key={r.name}
              className="layer-card reveal pad fb-rule"
              style={{ ["--tint" as string]: `var(${r.tint})` }}
            >
              <span aria-hidden="true" className="ghost-n">
                {String(i + 1).padStart(2, "0")}
              </span>
              <RuleArt i={i} />
              <p className="mono fb-store">{r.store}</p>
              <h2 className="h3 mt-1">{r.name}</h2>
              <dl className="fb-dl mt-4">
                <dt>Who</dt>
                <dd>{r.who}</dd>
                <dt>What happens</dt>
                <dd>{r.what}</dd>
                <dt>What the tool reads</dt>
                <dd>{r.check}</dd>
                <dt>Fix</dt>
                <dd>{r.fix}</dd>
              </dl>
              <a className="fb-src mono" href={r.src[1]}>
                source: {r.src[0]}
              </a>
            </section>
          ))}
        </div>
      </div>

      <section className="wrap py-12">
        <p className="eyebrow reveal">Real output</p>
        <h2 className="h3 mt-3 max-w-[30ch] reveal">What it says about real builds</h2>
        <p className="mt-3 t-body text-[var(--mid)] max-w-[60ch] reveal">
          My own app&apos;s release APK, a library built with the old 4 KB flag, a Mac app and a 2020 installer
          signed through the old CA. File names changed, every line is the real output.
        </p>
        <figure className="rc-diff mt-6 reveal">
          <figcaption className="rc-bar">
            <span className="mono">~/release</span>
            <span className="mono fb-exit">exit 1</span>
          </figcaption>
          <div className="rc-scroll">
            <pre className="fb-out">
              {OUT.map(([s, t], k) => (
                <span key={k} className="fb-l" data-s={s}>
                  {s === "$" ? <span className="fb-p">$ </span> : s && s !== "h" ? <span className="fb-s">{s.padEnd(6)}</span> : null}
                  {t}
                  {"\n"}
                </span>
              ))}
            </pre>
          </div>
        </figure>
      </section>

      <section className="wrap pb-12">
        <p className="eyebrow reveal">From my lab</p>
        <h2 className="h3 mt-3 reveal">What I found before writing it</h2>
        <div className="grid sm:grid-cols-2 gap-4 mt-6">
          {FOUND.map(([n, head, body]) => (
            <div key={head} className="card pad reveal fb-found">
              <p className="fb-n">{n}</p>
              <p className="font-medium text-[var(--ink)] mt-1">{head}</p>
              <p className="t-body text-[var(--mid)] mt-2 leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="wrap pb-12">
        <p className="eyebrow reveal">In CI</p>
        <h2 className="h3 mt-3 reveal">Fail the build before the store does</h2>
        <p className="mt-3 t-body text-[var(--mid)] max-w-[60ch] reveal">
          A GitHub Action that runs the same check, writes a table to the job summary and fails the step on any FAIL.
          Works on Linux and macOS runners.
        </p>
        <figure className="rc-diff mt-6 max-w-[640px] reveal">
          <figcaption className="rc-bar">
            <span className="mono">.github/workflows/release.yml</span>
          </figcaption>
          <div className="rc-scroll">
            <pre className="fb-out">
              {`- uses: DeepBoda/store-preflight@v1
  with:
    files: |
      build/app/outputs/bundle/release/*.aab
      build/macos/**/*.pkg`}
            </pre>
          </div>
        </figure>
      </section>

      <section className="wrap pb-4 page-end">
        <h2 className="h3 reveal">Questions</h2>
        <div className="mt-5 max-w-[70ch] fb-faq">
          {FAQ.map(([q, a]) => (
            <details key={q} className="reveal">
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
        <div className="card pad-lg max-w-[64ch] mt-10 reveal">
          <p className="text-[var(--mid)] leading-relaxed">
            If the check fails and you want the long version with every command and its output, the{" "}
            <Link className="link-u text-[var(--ink)]" href="/shop/play-store-release">Play release guide</Link> and the{" "}
            <Link className="link-u text-[var(--ink)]" href="/shop/apple-release">Apple release guide</Link> cover both.
            Found a build it reads wrong?{" "}
            <a className="link-u text-[var(--ink)]" href={`${REPO}/issues`}>Open an issue</a>.
          </p>
        </div>
      </section>
    </main>
  );
}
