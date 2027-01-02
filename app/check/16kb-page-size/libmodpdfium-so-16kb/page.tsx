import type { Metadata } from "next";
import { SITE } from "@/lib/content";
import ErrorPage, { A, H2, P, Term } from "../error-page";

const PATH = "/check/16kb-page-size/libmodpdfium-so-16kb";
const LINE = "libmodpdfium.so, libjniPdfium.so, libmodft2.so and libmodpng.so are not 16 KB aligned";
const DESC =
  "libmodpdfium.so and libjniPdfium.so came from pdfium-android 1.9.2 in flutter_pdfview 1.3.4, with libmodft2.so, libmodpng.so and libc++_shared.so. Version 1.4.5 replaced all five with two aligned files.";

export const metadata: Metadata = {
  title: "libmodpdfium.so not 16 KB aligned: the flutter_pdfview fix",
  description: DESC,
  alternates: { canonical: `${SITE.url}${PATH}` },
  openGraph: { title: LINE, description: DESC, url: `${SITE.url}${PATH}`, images: ["/og/check-16kb.png"] },
  twitter: { card: "summary_large_image", title: LINE, images: ["/og/check-16kb.png"] },
};

const FIND = `so=libmodpdfium.so
find ~/.gradle/caches -name '*.aar' -path '*files-2.1*' | while read a; do
  unzip -l "$a" | grep -q "arm64-v8a/$so" && echo "$a" | sed 's#.*files-2.1/##'
done`;

export default function LibModPdfium() {
  return (
    <ErrorPage
      path={PATH}
      name="libmodpdfium.so"
      line={LINE}
      summary={DESC}
      eyebrow="16 KB library"
      published="2027-01-02"
      lede={
        <>
          libmodpdfium.so and three related files, one cause. In my test app they were the PDF engine inside
          flutter_pdfview 1.3.4. Updating that
          one plugin fixed all four, and libc++_shared.so with them.
        </>
      }
      sources={[
        ["flutter_pdfview (pub.dev)", "https://pub.dev/packages/flutter_pdfview"],
        ["Support 16 KB page sizes (Android Developers)", "https://developer.android.com/guide/practices/page-sizes"],
      ]}
    >
      <H2>What the check said</H2>
      <P>Google&apos;s script on the old build of my lab app, a Flutter app with three old plugins:</P>
      <Term>{`$ ./check_elf_alignment.sh a-old.apk
lib/arm64-v8a/libmodpng.so: UNALIGNED (2**12)
lib/arm64-v8a/libmodft2.so: UNALIGNED (2**12)
lib/arm64-v8a/libc++_shared.so: UNALIGNED (2**12)
lib/arm64-v8a/libmodpdfium.so: UNALIGNED (2**12)
lib/arm64-v8a/libjniPdfium.so: UNALIGNED (2**12)`}</Term>
      <P>
        That is half of the ten failures in the whole app, and x86_64 said the same for all five. Ten names looked like
        ten problems. This part was one.
      </P>

      <H2>Where they came from</H2>
      <P>Gradle keeps every download on your machine, so you can search them for the file:</P>
      <Term>{FIND}</Term>
      <P>Mine printed one download, shortened here to name and version:</P>
      <Term>{`com.github.mhiew:pdfium-android:1.9.2`}</Term>
      <P>
        flutter_pdfview 1.3.4 uses that download to show PDFs, and it carries all five files. You can&apos;t fix them one
        by one. You change the plugin version, and the whole set changes with it.
      </P>

      <H2>The fix</H2>
      <P>
        I updated flutter_pdfview from 1.3.4 to 1.4.5. If your <code className="mono">pubspec.yaml</code> says{" "}
        <code className="mono">^1.3.4</code>, <code className="mono">flutter pub upgrade</code> is enough. The lock file
        is what holds it back.
      </P>
      <P>
        After the update, none of the five were in the APK. flutter_pdfview 1.4.5&apos;s build file asks for
        com.github.marain87:AndroidPdfViewer:3.2.8, and the search found the two new files in
        com.github.marain87:PdfiumAndroid:1.9.8:
      </P>
      <Term>{`$ ./check_elf_alignment.sh d-updated.apk
lib/arm64-v8a/libpdfium.cr.so: ALIGNED (2**14)
lib/arm64-v8a/libpdfiumandroid.so: ALIGNED (2**14)
lib/x86_64/libpdfium.cr.so: ALIGNED (2**14)
lib/x86_64/libpdfiumandroid.so: ALIGNED (2**14)`}</Term>
      <P>
        The 32-bit copies of both new files were still 4 KB. Play&apos;s 16 KB rule covers only the 64-bit ones, so the
        build passes. <A href="/check/16kb-page-size/check-elf-alignment-unaligned">Why the script still counts them</A>.
      </P>

      <H2>Also seeing libc++_shared.so?</H2>
      <P>
        In my app it came in the same download, and it went away with the same update. If the search finds it
        somewhere else in your app, <A href="/check/16kb-page-size/libc-shared-so-16kb">here is how to track it down</A>.
      </P>
    </ErrorPage>
  );
}
