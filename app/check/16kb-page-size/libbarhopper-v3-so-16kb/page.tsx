import type { Metadata } from "next";
import { SITE } from "@/lib/content";
import ErrorPage, { A, H2, P, Term } from "../error-page";

const PATH = "/check/16kb-page-size/libbarhopper-v3-so-16kb";
const LINE = "libbarhopper_v3.so and libimage_processing_util_jni.so are not 16 KB aligned";
const DESC =
  "libbarhopper_v3.so and libimage_processing_util_jni.so came from mobile_scanner 5.2.3 in my Flutter test app: ML Kit 17.2.0 and CameraX 1.3.3. mobile_scanner 7.5.1 fixed both.";

export const metadata: Metadata = {
  title: "libbarhopper_v3.so not 16 KB aligned: the mobile_scanner fix",
  description: DESC,
  alternates: { canonical: `${SITE.url}${PATH}` },
  openGraph: { title: LINE, description: DESC, url: `${SITE.url}${PATH}`, images: ["/og/check-16kb.png"] },
  twitter: { card: "summary_large_image", title: LINE, images: ["/og/check-16kb.png"] },
};

const FIND = `so=libbarhopper_v3.so
find ~/.gradle/caches -name '*.aar' -path '*files-2.1*' | while read a; do
  unzip -l "$a" | grep -q "arm64-v8a/$so" && echo "$a" | sed 's#.*files-2.1/##'
done`;

export default function LibBarhopper() {
  return (
    <ErrorPage
      path={PATH}
      name="libbarhopper_v3.so"
      line={LINE}
      summary={DESC}
      eyebrow="16 KB library"
      published="2027-01-02"
      lede={
        <>
          One is the barcode reader and one is the camera. In my test app both came in with mobile_scanner 5.2.3, and{" "}
          <code className="mono">flutter pub upgrade</code> could not fix them. The fix is in a newer major version.
        </>
      }
      sources={[
        ["mobile_scanner changelog (pub.dev)", "https://pub.dev/packages/mobile_scanner/changelog"],
        ["Support 16 KB page sizes (Android Developers)", "https://developer.android.com/guide/practices/page-sizes"],
      ]}
    >
      <H2>What the check said</H2>
      <P>Google&apos;s script on the old build of my lab app, a Flutter app with three old plugins:</P>
      <Term>{`$ ./check_elf_alignment.sh a-old.apk
lib/arm64-v8a/libbarhopper_v3.so: UNALIGNED (2**12)
lib/arm64-v8a/libimage_processing_util_jni.so: UNALIGNED (2**12)`}</Term>
      <P>
        2**12 is 4 KB. Play wants 16 KB for the arm64-v8a and x86_64 copies, and both names failed on both.
      </P>

      <H2>Where they came from</H2>
      <P>Gradle keeps every download on your machine, so you can search them for the file:</P>
      <Term>{FIND}</Term>
      <P>I ran it once for each name. Shortened to name and version:</P>
      <Term>{`libbarhopper_v3.so               com.google.mlkit:barcode-scanning:17.2.0
libimage_processing_util_jni.so  androidx.camera:camera-core:1.3.3`}</Term>
      <P>
        So libbarhopper_v3.so ships inside Google&apos;s ML Kit barcode scanning, and libimage_processing_util_jni.so
        inside CameraX, Android&apos;s camera library. mobile_scanner uses both, so the version of mobile_scanner decides
        which builds you get.
      </P>

      <H2>The fix</H2>
      <P>
        mobile_scanner&apos;s changelog moves the bundled ML Kit barcode library to 17.3.0 in 6.0.7, and updates CameraX
        for 16 KB pages in 6.0.11. A <code className="mono">pubspec.yaml</code> line of{" "}
        <code className="mono">^5.2.3</code> will never reach 6.x, so change the number yourself. I went to 7.5.1.
        Read the changelog first, because a major version can need small edits on your scanner screen.
      </P>
      <Term>{`$ ./check_elf_alignment.sh d-updated.apk
lib/arm64-v8a/libbarhopper_v3.so: ALIGNED (2**14)
lib/arm64-v8a/libsurface_util_jni.so: ALIGNED (2**14)
lib/arm64-v8a/libimage_processing_util_jni.so: ALIGNED (2**14)`}</Term>
      <P>
        Both passed, on x86_64 too. The new version also brought one more library, libsurface_util_jni.so, and it was
        aligned from the start.
      </P>
      <P>
        mobile_scanner 7.5.1&apos;s Android build file asks for barcode-scanning 17.3.0 and CameraX 1.6.1. Running the
        search again after the update printed both versions of each, because Gradle keeps old downloads too:
      </P>
      <Term>{`libbarhopper_v3.so               com.google.mlkit:barcode-scanning:17.2.0
                                 com.google.mlkit:barcode-scanning:17.3.0
libimage_processing_util_jni.so  androidx.camera:camera-core:1.3.3
                                 androidx.camera:camera-core:1.6.1`}</Term>
      <P>So a hit on an old version doesn&apos;t mean your build still uses it. The check on the built APK is what counts.</P>
      <P>
        The 32-bit libbarhopper_v3.so stayed at 4 KB. Play&apos;s 16 KB rule covers only the 64-bit ones, so that
        doesn&apos;t block anything. <A href="/check/16kb-page-size/check-elf-alignment-unaligned">Why the script still
        counts it</A>.
      </P>

      <H2>Not using mobile_scanner?</H2>
      <P>
        Some other barcode and camera plugins are built on the same ML Kit and CameraX downloads. Run the search with your file name.
        If it prints an ML Kit or CameraX version, look for the plugin release that moved to a newer one.
      </P>
    </ErrorPage>
  );
}
