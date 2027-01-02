import type { Metadata } from "next";
import { SITE } from "@/lib/content";
import ErrorPage, { A, H2, P, Term } from "../error-page";

const PATH = "/check/16kb-page-size/libc-shared-so-16kb";
const LINE = "libc++_shared.so is not 16 KB aligned";
const DESC =
  "In my Flutter test app, libc++_shared.so came inside pdfium-android 1.9.2, pulled in by flutter_pdfview 1.3.4. After updating the plugin it wasn't in the APK at all. How to find where yours comes from.";

export const metadata: Metadata = {
  title: "libc++_shared.so not 16 KB aligned: where it comes from, the fix",
  description: DESC,
  alternates: { canonical: `${SITE.url}${PATH}` },
  openGraph: { title: LINE, description: DESC, url: `${SITE.url}${PATH}`, images: ["/og/check-16kb.png"] },
  twitter: { card: "summary_large_image", title: LINE, images: ["/og/check-16kb.png"] },
};

const FIND = `so=libc++_shared.so
find ~/.gradle/caches -name '*.aar' -path '*files-2.1*' | while read a; do
  unzip -l "$a" | grep -q "arm64-v8a/$so" && echo "$a" | sed 's#.*files-2.1/##'
done`;

export default function LibcShared() {
  return (
    <ErrorPage
      path={PATH}
      name="libc++_shared.so"
      line={LINE}
      summary={DESC}
      eyebrow="16 KB library"
      published="2027-01-02"
      lede={
        <>
          libc++_shared.so is the C++ runtime from the Android NDK. You probably never added it. Something you depend on
          did, and that is the thing to update.
        </>
      }
      sources={[
        ["C++ library support (Android NDK)", "https://developer.android.com/ndk/guides/cpp-support"],
        ["Support 16 KB page sizes (Android Developers)", "https://developer.android.com/guide/practices/page-sizes"],
      ]}
    >
      <H2>What the check said</H2>
      <P>Google&apos;s script on the old build of my lab app, a Flutter app with three old plugins:</P>
      <Term>{`$ ./check_elf_alignment.sh a-old.apk
lib/arm64-v8a/libc++_shared.so: UNALIGNED (2**12)`}</Term>
      <P>
        2**12 is 4 KB. Play wants 2**14 (16 KB) or more for the arm64-v8a and x86_64 copies. More on reading that
        output: <A href="/check/16kb-page-size/check-elf-alignment-unaligned">check_elf_alignment.sh says UNALIGNED</A>.
      </P>

      <H2>What it is</H2>
      <P>
        Native code built with the NDK&apos;s shared C++ runtime needs libc++_shared.so next to it in the APK. So it turns
        up in apps that have no C++ of their own. The copy in your APK was built by whoever built that dependency, not
        by your <code className="mono">flutter build</code>.
      </P>

      <H2>Where mine came from</H2>
      <P>Gradle keeps every download on your machine, so you can search them for the file:</P>
      <Term>{FIND}</Term>
      <P>Mine printed one download, shortened here to name and version:</P>
      <Term>{`com.github.mhiew:pdfium-android:1.9.2`}</Term>
      <P>
        That is the PDF engine inside flutter_pdfview 1.3.4. It brought five libraries, and all five failed:
        libmodpdfium, libjniPdfium, libmodft2, libmodpng and libc++_shared.{" "}
        <A href="/check/16kb-page-size/libmodpdfium-so-16kb">The other four</A>.
      </P>

      <H2>The fix</H2>
      <P>
        I updated flutter_pdfview from 1.3.4 to 1.4.5. If your <code className="mono">pubspec.yaml</code> says{" "}
        <code className="mono">^1.3.4</code>, <code className="mono">flutter pub upgrade</code> is enough. The lock file
        is what holds it back.
      </P>
      <P>
        After the update, libc++_shared.so was not in the APK at all. The new version gets its PDF engine from
        com.github.marain87:PdfiumAndroid:1.9.8, which has two different libraries, and both came out aligned:
      </P>
      <Term>{`$ ./check_elf_alignment.sh d-updated.apk
lib/arm64-v8a/libpdfium.cr.so: ALIGNED (2**14)
lib/arm64-v8a/libpdfiumandroid.so: ALIGNED (2**14)`}</Term>

      <H2>If yours comes from somewhere else</H2>
      <ul className="mt-4 space-y-3 t-md text-[var(--soft)] leading-relaxed list-disc pl-5">
        <li>Run the search with your file name and update whatever it prints. Then check the build again.</li>
        <li>
          The APK holds one libc++_shared.so per CPU type. When two dependencies each bring one, the build stops with
          a duplicate file error unless a <code className="mono">pickFirsts</code> rule keeps one of them.
          flutter_pdfview&apos;s own build file even has a note about this clash. So if the search prints two
          dependencies, update both, or the old copy can still be the one that ships.
        </li>
        <li>
          If it prints nothing, the file is either built on your machine from C or C++ code, or bundled inside a
          plugin&apos;s own folder, which this search doesn&apos;t look at. Building it yourself is step 4 of{" "}
          <A href="/writing/fix-16kb-flutter">the full fix</A>.
        </li>
      </ul>
    </ErrorPage>
  );
}
