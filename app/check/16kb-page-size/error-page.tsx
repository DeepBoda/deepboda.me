import Link from "next/link";
import type { ReactNode } from "react";
import Crumbs from "@/app/crumbs";
import DaysLeft from "@/app/release-check/days-left";
import ReleasePrice from "@/app/release-price";
import Money from "@/app/money";
import { SITE } from "@/lib/content";
import Checker from "./checker";

const CHECKER = "/check/16kb-page-size";

/* One page per 16 KB error message people paste into a search box.
   The error is the heading, the answer comes from my own lab runs, and the checker sits on the page. */

export const ERROR_PAGES = [
  { path: `${CHECKER}/app-isnt-16kb-compatible`, line: "This app isn't 16 KB compatible. ELF alignment check failed." },
  { path: `${CHECKER}/play-console-does-not-support-16kb`, line: "Your app does not support 16 KB memory page sizes" },
  { path: `${CHECKER}/check-elf-alignment-unaligned`, line: "check_elf_alignment.sh says UNALIGNED (2**12)" },
];

/* One page per library name that shows up in the 16 KB warnings, with where it came from in my lab app. */
export const LIB_PAGES = [
  { path: `${CHECKER}/libc-shared-so-16kb`, line: "libc++_shared.so", from: "the NDK C++ runtime, shipped by a dependency" },
  { path: `${CHECKER}/libsqlite3-so-16kb`, line: "libsqlite3.so", from: "sqlite3_flutter_libs" },
  { path: `${CHECKER}/libbarhopper-v3-so-16kb`, line: "libbarhopper_v3.so, libimage_processing_util_jni.so", from: "mobile_scanner (ML Kit, CameraX)" },
  { path: `${CHECKER}/libmodpdfium-so-16kb`, line: "libmodpdfium.so, libjniPdfium.so, libmodft2.so, libmodpng.so", from: "flutter_pdfview (pdfium-android)" },
];

export function Term({ children }: { children: string }) {
  return (
    <pre className="mt-5 overflow-x-auto rounded-xl border border-[var(--hair)] bg-[var(--bg-raised)] px-4 py-3.5 t-sm leading-[1.75]" tabIndex={0}>
      <code className="mono">{children}</code>
    </pre>
  );
}

export function H2({ children }: { children: ReactNode }) {
  return <h2 className="h3 mt-12">{children}</h2>;
}

export function P({ children }: { children: ReactNode }) {
  return <p className="mt-4 t-md text-[var(--soft)] leading-relaxed [overflow-wrap:anywhere]">{children}</p>;
}

export function A({ href, children }: { href: string; children: ReactNode }) {
  return href.startsWith("/") ? (
    <Link href={href} className="underline underline-offset-4">{children}</Link>
  ) : (
    <a href={href} className="underline underline-offset-4" rel="noopener">{children}</a>
  );
}

export default function ErrorPage({
  path,
  name,
  line,
  lede,
  summary,
  sources,
  children,
  eyebrow = "16 KB error",
  published = "2027-01-01",
}: {
  path: string;
  name: string;
  line: string;
  lede: ReactNode;
  summary: string;
  sources: [string, string][];
  children: ReactNode;
  eyebrow?: string;
  published?: string;
}) {
  const ld = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: line,
    description: summary,
    url: `${SITE.url}${path}`,
    datePublished: published,
    author: { "@id": `${SITE.url}/#person` },
    about: "Android 16 KB memory page size",
  };
  const others = ERROR_PAGES.filter((e) => e.path !== path);
  const libs = LIB_PAGES.filter((e) => e.path !== path);

  return (
    <main id="top">
      <Crumbs name={name} path={path} parent={{ name: "16 KB page size checker", path: CHECKER }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />

      <section className="wrap page-head pb-8 grid-bg glow" style={{ ["--tint" as string]: "var(--l6)" }}>
        <p className="eyebrow reveal">{eyebrow} · <DaysLeft /></p>
        <h1 className="h2 mt-4 max-w-[26ch] reveal [overflow-wrap:anywhere]">{line}</h1>
        <p className="lede mt-5 max-w-[60ch] reveal">{lede}</p>
      </section>

      <section className="wrap pb-12 md:pb-16">
        <article className="max-w-[68ch]">{children}</article>
      </section>

      <section className="wrap pb-12 md:pb-16" aria-labelledby="check-h">
        <h2 id="check-h" className="h2">Check your file now</h2>
        <p className="mt-4 max-w-[60ch] t-md text-[var(--soft)]">
          Drop your APK or AAB. It names every 64-bit library that fails, in your browser. The file is never uploaded.
        </p>
        <div className="mt-6">
          <Checker />
        </div>
      </section>

      <section className="wrap pb-12 md:pb-16">
        <h2 className="h3">Other 16 KB errors</h2>
        <ul className="mt-4 space-y-2 t-body">
          {others.map((e) => (
            <li key={e.path}>
              <Link href={e.path} className="underline underline-offset-4 mono">{e.line}</Link>
            </li>
          ))}
          <li>
            <Link href="/writing/fix-16kb-flutter" className="underline underline-offset-4">The full fix, step by step, in a Flutter app</Link>
          </li>
        </ul>
        <h3 className="mt-8 t-md font-semibold">Library names</h3>
        <ul className="mt-3 space-y-2 t-body">
          {libs.map((e) => (
            <li key={e.path}>
              <Link href={e.path} className="underline underline-offset-4 mono break-words">{e.line}</Link>
              <span className="text-[var(--soft)]"> · {e.from}</span>
            </li>
          ))}
        </ul>
        <p className="mt-6 t-sm text-[var(--faint)]">
          Sources:{" "}
          {sources.map(([label, url], i) => (
            <span key={url}>
              {i > 0 && ", "}
              <a href={url} className="underline underline-offset-4" rel="noopener">{label}</a>
            </span>
          ))}
          .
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
          </div>
        </div>
      </section>
    </main>
  );
}
