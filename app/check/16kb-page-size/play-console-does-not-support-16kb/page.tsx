import type { Metadata } from "next";
import { SITE } from "@/lib/content";
import ErrorPage, { A, H2, P, Term } from "../error-page";

const PATH = "/check/16kb-page-size/play-console-does-not-support-16kb";
const LINE = "Your app does not support 16 KB memory page sizes";
const DESC =
  "Play Console flags native libraries that aren't ready for 16 KB pages, and from 1 Feb 2027 it blocks the update. What it checks, how to find the library, the fix.";

export const metadata: Metadata = {
  title: "Your app does not support 16 KB memory page sizes: the fix",
  description: DESC,
  alternates: { canonical: `${SITE.url}${PATH}` },
  openGraph: { title: LINE, description: DESC, url: `${SITE.url}${PATH}`, images: ["/og/check-16kb.png"] },
  twitter: { card: "summary_large_image", title: LINE, images: ["/og/check-16kb.png"] },
};

export default function PlayConsole16kb() {
  return (
    <ErrorPage
      path={PATH}
      name="Play Console: does not support 16 KB"
      line={LINE}
      summary={DESC}
      lede={
        <>
          Google Play shows this when your upload has native libraries that aren&apos;t ready for 16 KB pages. From 1
          Feb 2027 it stops the update, for every app that targets Android 15 or higher.
        </>
      }
      sources={[
        ["Support 16 KB page sizes (Android Developers)", "https://developer.android.com/guide/practices/page-sizes"],
        ["Transition to 16 KB page sizes (Android Developers Blog)", "https://android-developers.googleblog.com/2025/07/transition-to-16-kb-page-sizes-android-apps-games-android-studio.html"],
        ["Bubble forum, does not support", "https://forum.bubble.io/t/16-kb-memory-page-sizes-on-android-build/384982"],
        ["Bubble forum, not compatible", "https://forum.bubble.io/t/your-app-is-not-compatible-with-16-kb-page-size-memory-requirements/386176"],
        ["Kivy users group", "https://groups.google.com/g/kivy-users/c/pKjGe1eXkbQ"],
        ["dev.to", "https://dev.to/syedali_dev/your-app-must-support-16-kb-memory-page-sizes-what-this-means-how-to-fix-it-196a"],
      ]}
    >
      <H2>The wording you might see</H2>
      <P>The text changes with the screen and the month. Developers have posted these:</P>
      <ul className="mt-4 space-y-2 t-md text-[var(--soft)] list-disc pl-5">
        <li><span className="mono">Your app does not support 16 KB memory page sizes</span></li>
        <li><span className="mono">Your latest production release does not support 16 KB memory page sizes.</span></li>
        <li><span className="mono">Your app must support 16 KB memory page sizes</span></li>
        <li><span className="mono">Your app is not compatible with 16 KB page size memory requirements</span></li>
        <li><span className="mono">Your app is affected by Google Play&apos;s requirements on 16 kB page sizes</span></li>
        <li>
          On the release details: <span className="mono">Memory page size: Does not support 16 KB</span>, then{" "}
          <span className="mono">Libraries that do not support 16 KB:</span> and a list of paths like{" "}
          <span className="mono">base/lib/arm64-v8a/libsqlite3.so</span>
        </li>
      </ul>
      <P>
        I haven&apos;t uploaded my lab app to Play, so these are quoted from developers who did. The links are at the
        bottom of this page. The rule behind all of them is on Google&apos;s page. If Play gives you that list of
        paths, the checker below names the same kind of list from your file.
      </P>

      <H2>What Play is checking</H2>
      <P>Google&apos;s page lists three things, and any one of them can fail you:</P>
      <ol className="mt-4 space-y-3 t-md text-[var(--soft)] leading-relaxed list-decimal pl-5">
        <li>
          Inside every 64-bit library (<span className="mono">arm64-v8a</span> and <span className="mono">x86_64</span>),
          the LOAD segments are aligned to 16 KB or more. 4 KB is the one that fails.
        </li>
        <li>In an APK, a library stored uncompressed starts on a 16 KB boundary inside the zip.</li>
        <li>An AAB was packed by Android Gradle Plugin 8.5.1 or newer, which aligns those libraries for you.</li>
      </ol>
      <P>
        No <span className="mono">.so</span> files in your app, only Kotlin or Java? Then none of this applies. Flutter,
        React Native, Unity and anything with C or C++ almost always has some.
      </P>

      <H2>Find the library, then the plugin</H2>
      <P>
        Knowing the library name isn&apos;t enough. You need the dependency that brought it, because that&apos;s what
        you update. In my lab app, 10 old libraries came from 3 plugins plus my own code. Searching the Gradle cache for
        each name gave the real source:
      </P>
      <Term>{`$ sh who.sh libbarhopper_v3.so
com.google.mlkit:barcode-scanning:17.2.0
$ sh who.sh libimage_processing_util_jni.so
androidx.camera:camera-core:1.3.3
$ sh who.sh libmodpdfium.so
com.github.mhiew:pdfium-android:1.9.2
$ sh who.sh libsqlite3.so
eu.simonbinder:sqlite3-native-library:3.46.0+1
$ sh who.sh libc++_shared.so
com.github.mhiew:pdfium-android:1.9.2`}</Term>
      <P>
        Those belonged to mobile_scanner, flutter_pdfview and sqlite3_flutter_libs. The search script is in{" "}
        <A href="/writing/fix-16kb-flutter">the full fix write-up</A>. If a name isn&apos;t in the Gradle cache, the
        library is usually built on your machine from your own code.
      </P>

      <H2>Fix it, in this order</H2>
      <ol className="mt-4 space-y-3 t-md text-[var(--soft)] leading-relaxed list-decimal pl-5">
        <li>Update the plugins or SDKs that ship the old libraries. This fixed 8 of my 10.</li>
        <li>Make sure the Android Gradle Plugin is 8.5.1 or newer.</li>
        <li>Rebuild your own C or C++ code with NDK r28 or newer. That fixed my last 2.</li>
        <li>Check the new build before you upload it, with the checker below. Then upload.</li>
      </ol>
      <P>
        If a plugin has no fixed version yet, you can&apos;t align its library yourself, because the alignment is set
        when the library is built. Look for a fork or another plugin.
      </P>
    </ErrorPage>
  );
}
