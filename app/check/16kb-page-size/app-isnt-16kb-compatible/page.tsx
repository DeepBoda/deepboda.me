import type { Metadata } from "next";
import Image from "next/image";
import { SITE } from "@/lib/content";
import ErrorPage, { A, H2, P, Term } from "../error-page";

const PATH = "/check/16kb-page-size/app-isnt-16kb-compatible";
const LINE = "This app isn't 16 KB compatible. ELF alignment check failed.";
const DESC =
  "Android showed this and ran the app in compatible mode. It still opens, but Google Play blocks its updates from 1 Feb 2027. Find the library and fix it.";

export const metadata: Metadata = {
  title: "This app isn't 16 KB compatible: ELF alignment check failed",
  description: DESC,
  alternates: { canonical: `${SITE.url}${PATH}` },
  openGraph: { title: LINE, description: DESC, url: `${SITE.url}${PATH}`, images: ["/og/check-16kb.png"] },
  twitter: { card: "summary_large_image", title: LINE, images: ["/og/check-16kb.png"] },
};

export default function AppIsnt16kb() {
  return (
    <ErrorPage
      path={PATH}
      name="This app isn't 16 KB compatible"
      line={LINE}
      summary={DESC}
      lede={
        <>
          You saw this on a phone or emulator with 16 KB pages. The app still opened. But from 1 Feb 2027, Google Play
          won&apos;t take its next update until the library behind it is fixed.
        </>
      }
      sources={[
        ["Support 16 KB page sizes (Android Developers)", "https://developer.android.com/guide/practices/page-sizes"],
      ]}
    >
      <H2>Where I got it</H2>
      <P>
        I built a Flutter app with old plugins on purpose and ran it on an Android 16 emulator with 16 KB pages. This
        came up as soon as it opened:
      </P>
      <Image
        src="/writing/fix-16kb-warning.webp"
        width={1080}
        height={1350}
        alt="Android dialog on top of the lab app: This app isn't 16 KB compatible. ELF alignment check failed. This app will be run using page size compatible mode."
        className="mt-5 w-full max-w-[360px] rounded-xl border border-[var(--hair)]"
      />
      <P>
        The full text: &quot;This app isn&apos;t 16 KB compatible. ELF alignment check failed. This app will be run
        using page size compatible mode. For best compatibility, please recompile the application with 16 KB
        support.&quot;
      </P>

      <H2>What it means</H2>
      <P>
        When the app started, Android looked at its native libraries, the <code className="mono">.so</code> files. At
        least one 64-bit library had its LOAD segments aligned to 4 KB. A 16 KB phone can&apos;t load that the normal
        way, so Android ran the whole app in a compatibility mode instead.
      </P>
      <P>The dialog doesn&apos;t say which library. In my app it was 10 of 12.</P>

      <H2>It opened. So is it fine?</H2>
      <P>For people using it today, mostly yes. My app opened and loaded every old library:</P>
      <Term>{`page size: 16384
libin_app.so: opened
libown_native.so: opened
libsqlite3.so: opened
libbarhopper_v3.so: opened
libimage_processing_util_jni.so: opened
libmodpdfium.so: opened
libjniPdfium.so: opened`}</Term>
      <P>
        Play has its own rule, and compatible mode doesn&apos;t count for it. From 1 Feb 2027 you can&apos;t release
        an update for an app that targets Android 15 or higher unless it supports 16 KB pages.
      </P>

      <H2>Find the library</H2>
      <P>
        Drop the APK or AAB into the checker below and it names each one. In a terminal, Google&apos;s script does the
        same:{" "}
        <A href="/check/16kb-page-size/check-elf-alignment-unaligned">what its UNALIGNED (2**12) lines mean</A>.
      </P>
      <P>Mine were three plugins and my own code:</P>
      <div className="mt-5 overflow-x-auto">
        <table className="w-full t-sm">
          <thead>
            <tr className="text-left border-b border-[var(--hair)]">
              <th className="py-2 pr-4">Plugin</th>
              <th className="py-2">Libraries it brought</th>
            </tr>
          </thead>
          <tbody className="text-[var(--soft)]">
            <tr className="border-b border-[var(--hair)]"><td className="py-2 pr-4">mobile_scanner 5.2.3</td><td className="py-2 mono">libbarhopper_v3, libimage_processing_util_jni</td></tr>
            <tr className="border-b border-[var(--hair)]"><td className="py-2 pr-4">flutter_pdfview 1.3.4</td><td className="py-2 mono">libmodpdfium, libjniPdfium, libmodft2, libmodpng, libc++_shared</td></tr>
            <tr className="border-b border-[var(--hair)]"><td className="py-2 pr-4">sqlite3_flutter_libs 0.5.24</td><td className="py-2 mono">libsqlite3</td></tr>
            <tr><td className="py-2 pr-4">My own C code</td><td className="py-2 mono">libin_app, libown_native</td></tr>
          </tbody>
        </table>
      </div>

      <H2>Fix it</H2>
      <ol className="mt-4 space-y-3 t-md text-[var(--soft)] leading-relaxed list-decimal pl-5">
        <li>Update the plugin that brought each library. Three plugin updates fixed 8 of my 10.</li>
        <li>Rebuild your own C or C++ code with NDK r28 or newer. It builds for 16 KB by default. That fixed my last 2.</li>
        <li>Check the new build. Mine opened on the same 16 KB emulator with no dialog.</li>
      </ol>
      <P>
        Every command and version I used:{" "}
        <A href="/writing/fix-16kb-flutter">my Flutter app had ten old libraries</A>.
      </P>
    </ErrorPage>
  );
}
