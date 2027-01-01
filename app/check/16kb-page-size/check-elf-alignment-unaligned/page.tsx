import type { Metadata } from "next";
import { SITE } from "@/lib/content";
import ErrorPage, { A, H2, P, Term } from "../error-page";

const PATH = "/check/16kb-page-size/check-elf-alignment-unaligned";
const LINE = "check_elf_alignment.sh says UNALIGNED (2**12)";
const DESC =
  "Google's script flagged 30 libraries in my old Flutter app and still said 6 after the fix. What 2**12 means, which lines count for Play, and how to fix them.";

export const metadata: Metadata = {
  title: "check_elf_alignment.sh UNALIGNED (2**12): what to fix",
  description: DESC,
  alternates: { canonical: `${SITE.url}${PATH}` },
  openGraph: { title: LINE, description: DESC, url: `${SITE.url}${PATH}`, images: ["/og/check-16kb.png"] },
  twitter: { card: "summary_large_image", title: LINE, images: ["/og/check-16kb.png"] },
};

export default function CheckElfAlignment() {
  return (
    <ErrorPage
      path={PATH}
      name="check_elf_alignment.sh UNALIGNED"
      line={LINE}
      summary={DESC}
      lede={
        <>
          2**12 is 4 KB, and Google Play wants 16 KB. But the script&apos;s last line also counts 32-bit libraries.
          After a full fix, mine still said &quot;Found 6 unaligned libs&quot;.
        </>
      }
      sources={[
        ["check_elf_alignment.sh (Android source)", "https://android.googlesource.com/platform/system/extras/+/refs/heads/main/tools/check_elf_alignment.sh"],
        ["Support 16 KB page sizes (Android Developers)", "https://developer.android.com/guide/practices/page-sizes"],
      ]}
    >
      <H2>My old app</H2>
      <P>
        I ran Google&apos;s script on the old build of my lab app, a Flutter app with three old plugins. Trimmed, with
        the temp folder taken out of each path:
      </P>
      <Term>{`$ ./check_elf_alignment.sh a-old.apk

=== APK zip-alignment ===
  933888 lib/arm64-v8a/libapp.so (OK)
 4292608 lib/arm64-v8a/libbarhopper_v3.so (OK)
 # 20 more lines, all (OK)
Verification successful
=========================

=== ELF alignment ===
lib/arm64-v8a/libin_app.so: UNALIGNED (2**12)
lib/arm64-v8a/libflutter.so: ALIGNED (2**16)
lib/arm64-v8a/libapp.so: ALIGNED (2**16)
lib/arm64-v8a/libmodpng.so: UNALIGNED (2**12)
lib/arm64-v8a/libown_native.so: UNALIGNED (2**12)
lib/arm64-v8a/libbarhopper_v3.so: UNALIGNED (2**12)
lib/arm64-v8a/libmodft2.so: UNALIGNED (2**12)
lib/arm64-v8a/libc++_shared.so: UNALIGNED (2**12)
lib/arm64-v8a/libmodpdfium.so: UNALIGNED (2**12)
lib/arm64-v8a/libsqlite3.so: UNALIGNED (2**12)
lib/arm64-v8a/libimage_processing_util_jni.so: UNALIGNED (2**12)
lib/arm64-v8a/libjniPdfium.so: UNALIGNED (2**12)
 # the same 10 again for armeabi-v7a and x86_64
Found 30 unaligned libs (only arm64-v8a/x86_64 libs need to be aligned).
=====================`}</Term>
      <P>
        The zip part said OK for every library, and &quot;Verification successful&quot;. The ELF part found the
        problem. They check different things: the zip part checks where each library sits in the APK, and the ELF part
        looks inside it. More on that:{" "}
        <A href="/writing/zipalign-16kb-said-ok">zipalign said OK, the library was 4 KB</A>.
      </P>

      <H2>What 2**12 means</H2>
      <P>
        It&apos;s the alignment of the library&apos;s LOAD segment, written as a power of two. The script reads it with{" "}
        <code className="mono">objdump -p</code>.
      </P>
      <div className="mt-5 overflow-x-auto">
        <table className="w-full t-sm">
          <thead>
            <tr className="text-left border-b border-[var(--hair)]">
              <th className="py-2 pr-4">It says</th>
              <th className="py-2 pr-4">Bytes</th>
              <th className="py-2">Result</th>
            </tr>
          </thead>
          <tbody className="text-[var(--soft)]">
            <tr className="border-b border-[var(--hair)]"><td className="py-2 pr-4 mono">2**12</td><td className="py-2 pr-4">4,096 (4 KB)</td><td className="py-2">UNALIGNED, fails</td></tr>
            <tr className="border-b border-[var(--hair)]"><td className="py-2 pr-4 mono">2**13</td><td className="py-2 pr-4">8,192 (8 KB)</td><td className="py-2">UNALIGNED, fails</td></tr>
            <tr className="border-b border-[var(--hair)]"><td className="py-2 pr-4 mono">2**14</td><td className="py-2 pr-4">16,384 (16 KB)</td><td className="py-2">ALIGNED</td></tr>
            <tr><td className="py-2 pr-4 mono">2**16</td><td className="py-2 pr-4">65,536 (64 KB)</td><td className="py-2">ALIGNED. Flutter&apos;s own two libraries use this</td></tr>
          </tbody>
        </table>
      </div>

      <H2>Why 30, when 10 libraries were old</H2>
      <P>
        It&apos;s the same 10 libraries, once for each CPU type in the APK: <span className="mono">armeabi-v7a</span>,{" "}
        <span className="mono">arm64-v8a</span> and <span className="mono">x86_64</span>. 10 × 3 = 30.
      </P>
      <P>
        Only <span className="mono">arm64-v8a</span> and <span className="mono">x86_64</span> count for 16 KB. The
        script&apos;s own last line says so. So 20 lines mattered, and they were the same 10 libraries twice.
      </P>

      <H2>After the fix it still said 6</H2>
      <P>I updated the three plugins and rebuilt my own code with NDK r28. Then I ran the script again:</P>
      <Term>{`=== ELF alignment ===
lib/armeabi-v7a/libin_app.so: UNALIGNED (2**12)
lib/armeabi-v7a/libpdfium.cr.so: UNALIGNED (2**12)
lib/armeabi-v7a/libpdfiumandroid.so: UNALIGNED (2**12)
lib/armeabi-v7a/libown_native.so: UNALIGNED (2**12)
lib/armeabi-v7a/libbarhopper_v3.so: UNALIGNED (2**12)
lib/armeabi-v7a/libsurface_util_jni.so: ALIGNED (2**14)
lib/armeabi-v7a/libsqlite3.so: UNALIGNED (2**12)
lib/armeabi-v7a/libimage_processing_util_jni.so: ALIGNED (2**14)
lib/arm64-v8a/libin_app.so: ALIGNED (2**14)
lib/arm64-v8a/libpdfium.cr.so: ALIGNED (2**14)
lib/arm64-v8a/libflutter.so: ALIGNED (2**16)
lib/arm64-v8a/libpdfiumandroid.so: ALIGNED (2**14)
lib/arm64-v8a/libapp.so: ALIGNED (2**16)
lib/arm64-v8a/libown_native.so: ALIGNED (2**14)
lib/arm64-v8a/libbarhopper_v3.so: ALIGNED (2**14)
lib/arm64-v8a/libsurface_util_jni.so: ALIGNED (2**14)
lib/arm64-v8a/libsqlite3.so: ALIGNED (2**14)
lib/arm64-v8a/libimage_processing_util_jni.so: ALIGNED (2**14)
 # x86_64: all 8 ALIGNED (2**14)
Found 6 unaligned libs (only arm64-v8a/x86_64 libs need to be aligned).
=====================`}</Term>
      <P>
        Every 64-bit library passed. The 6 are all <span className="mono">armeabi-v7a</span>, the 32-bit ones, and
        the 16 KB rule doesn&apos;t cover them. But because the count isn&apos;t zero, the script never prints
        &quot;ELF Verification Successful&quot;. The checker below only counts 64-bit libraries, so it shows this build
        as clean.
      </P>

      <H2>How to fix the UNALIGNED ones</H2>
      <ol className="mt-4 space-y-3 t-md text-[var(--soft)] leading-relaxed list-decimal pl-5">
        <li>Find which plugin or SDK brought each library, then update it. That fixed 8 of my 10.</li>
        <li>Rebuild your own C or C++ code with NDK r28 or newer. That fixed the other 2.</li>
        <li>Run the check again and read only the arm64-v8a and x86_64 lines.</li>
      </ol>
      <P>
        Full steps with the commands: <A href="/writing/fix-16kb-flutter">my Flutter app had ten old libraries</A>.
      </P>

      <H2>Running it yourself</H2>
      <ul className="mt-4 space-y-2 t-md text-[var(--soft)] list-disc pl-5">
        <li>It needs bash, <code className="mono">objdump</code>, <code className="mono">file</code> and <code className="mono">unzip</code>.</li>
        <li>
          The zip part needs <code className="mono">zipalign</code> from build-tools 35.0.0-rc3 or newer. Without it, the
          script prints a notice and skips that part.
        </li>
        <li>
          On my Mac the colours came out as text, like <code className="mono">\e[31mUNALIGNED\e[0m</code>, because
          macOS ships bash 3.2. The result is the same.
        </li>
      </ul>
    </ErrorPage>
  );
}
