import type { Metadata } from "next";
import { SITE } from "@/lib/content";
import ErrorPage, { A, H2, P, Term } from "../error-page";

const PATH = "/check/16kb-page-size/libsqlite3-so-16kb";
const LINE = "libsqlite3.so is not 16 KB aligned";
const DESC =
  "In my Flutter test app libsqlite3.so came from sqlite3_flutter_libs 0.5.24, through sqlite3-native-library 3.46.0+1. 16 KB support starts at 0.5.25, and 0.5.42 fixed it. What 0.6.0+eol really means.";

export const metadata: Metadata = {
  title: "libsqlite3.so not 16 KB aligned: the sqlite3_flutter_libs fix",
  description: DESC,
  alternates: { canonical: `${SITE.url}${PATH}` },
  openGraph: { title: LINE, description: DESC, url: `${SITE.url}${PATH}`, images: ["/og/check-16kb.png"] },
  twitter: { card: "summary_large_image", title: LINE, images: ["/og/check-16kb.png"] },
};

const FIND = `so=libsqlite3.so
find ~/.gradle/caches -name '*.aar' -path '*files-2.1*' | while read a; do
  unzip -l "$a" | grep -q "arm64-v8a/$so" && echo "$a" | sed 's#.*files-2.1/##'
done`;

export default function LibSqlite3() {
  return (
    <ErrorPage
      path={PATH}
      name="libsqlite3.so"
      line={LINE}
      summary={DESC}
      eyebrow="16 KB library"
      published="2027-01-02"
      lede={
        <>
          In my test app it came from sqlite3_flutter_libs 0.5.24, the last version before 16 KB support. Moving to
          0.5.42 made it aligned. The newest version, 0.6.0+eol, is not the fix you want.
        </>
      }
      sources={[
        ["sqlite3_flutter_libs (pub.dev)", "https://pub.dev/packages/sqlite3_flutter_libs"],
        ["Support 16 KB page sizes (Android Developers)", "https://developer.android.com/guide/practices/page-sizes"],
      ]}
    >
      <H2>What the check said</H2>
      <P>Google&apos;s script on the old build of my lab app, a Flutter app with three old plugins:</P>
      <Term>{`$ ./check_elf_alignment.sh a-old.apk
lib/arm64-v8a/libsqlite3.so: UNALIGNED (2**12)`}</Term>
      <P>
        2**12 is 4 KB. Play wants 16 KB for the arm64-v8a and x86_64 copies. In Play Console the same file shows up
        under &quot;Libraries that do not support 16 KB&quot;.{" "}
        <A href="/check/16kb-page-size/play-console-does-not-support-16kb">What that Play message means</A>.
      </P>

      <H2>Where it came from</H2>
      <P>Gradle keeps every download on your machine, so you can search them for the file:</P>
      <Term>{FIND}</Term>
      <P>Mine printed one download, shortened here to name and version:</P>
      <Term>{`eu.simonbinder:sqlite3-native-library:3.46.0+1`}</Term>
      <P>
        sqlite3_flutter_libs gets its libsqlite3.so from that download. So you don&apos;t fix this file directly. You
        update the Flutter plugin, and it pulls a newer build.
      </P>

      <H2>The fix</H2>
      <P>
        The package changelog lists 16 KB support from 0.5.25. I went from 0.5.24 to 0.5.42, which asks for
        sqlite3-native-library 3.52.0 instead of 3.46.0+1. If your <code className="mono">pubspec.yaml</code> says{" "}
        <code className="mono">^0.5.24</code>, <code className="mono">flutter pub upgrade</code> is enough. The lock
        file is what holds it back.
      </P>
      <Term>{`$ ./check_elf_alignment.sh d-updated.apk
lib/armeabi-v7a/libsqlite3.so: UNALIGNED (2**12)
lib/arm64-v8a/libsqlite3.so: ALIGNED (2**14)
lib/x86_64/libsqlite3.so: ALIGNED (2**14)`}</Term>
      <P>
        The 32-bit copy, armeabi-v7a, stayed at 4 KB. That&apos;s fine. Play&apos;s 16 KB rule covers only the 64-bit
        ones, so this build passes.
      </P>

      <H2>What 0.6.0+eol means</H2>
      <P>
        Be careful with <code className="mono">flutter pub upgrade --major-versions</code>. The newest
        sqlite3_flutter_libs is <code className="mono">0.6.0+eol</code>, and it isn&apos;t a newer build. It retires the
        package: from version 3.x of <code className="mono">package:sqlite3</code>, sqlite3_flutter_libs isn&apos;t needed.
      </P>
      <P>
        If you use <code className="mono">package:sqlite3</code> 2.x, stay on 0.5.x. If you move to 3.x, remove
        sqlite3_flutter_libs and follow the sqlite3 upgrade notes.
      </P>
      <P>
        Not on Flutter? Other SQLite packages ship a file with the same name. The search above tells you which one is
        yours.
      </P>
    </ErrorPage>
  );
}
