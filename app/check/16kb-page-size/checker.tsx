"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { checkFile, hintFor, sampleApk, PAGE, type Lib, type Report } from "@/lib/elf16k";
import { track } from "@/lib/track";
import ReleasePrice from "@/app/release-price";
import Money from "@/app/money";

const kb = (n: number) => (n ? `${n / 1024} KB` : "none");
const hex = (n: number) => `0x${n.toString(16)}`;

function reportText(r: Report) {
  const libs = group(r.libs.filter((l) => l.checked && l.bits === 64));
  const rows = libs.map((l) => `${l.ok ? "ok " : "FIX"}  ${l.name}  ${kb(l.align)}  (${l.abi})${l.relro === "bad" ? `  RELRO ends at ${hex(l.relroEnd)}, not 16 KB aligned` : ""}${l.zipOk === false ? "  not on a 16 KB boundary in the zip" : ""}`);
  const head =
    r.verdict === "fail"
      ? `${r.file}: ${libs.filter((l) => !l.ok).length} to fix before 1 Feb 2027`
      : r.verdict === "pass"
        ? `${r.file}: all 64-bit native libraries pass 16 KB`
        : `${r.file}: ${r.verdict === "nolibs" ? "no native libraries" : "only 32-bit libraries"}`;
  return [head, ...rows, "", "Checked at deepboda.in/check/16kb-page-size"].join("\n");
}

/* One row per library name: arm64-v8a and x86_64 copies come from the same place. */
function group(libs: Lib[]): Lib[] {
  const by = new Map<string, Lib>();
  for (const l of libs) {
    const g = by.get(l.name);
    if (!g) { by.set(l.name, { ...l }); continue; }
    g.abi = `${g.abi}, ${l.abi}`;
    g.align = Math.min(g.align, l.align);
    g.ok = g.ok && l.ok;
    if (l.relro === "bad" && g.relro !== "bad") { g.relro = "bad"; g.relroEnd = l.relroEnd; }
    else if (g.relro === "none") g.relro = l.relro;
    g.zipOk = g.zipOk === false || l.zipOk === false ? false : g.zipOk ?? l.zipOk;
    g.stored = g.stored && l.stored;
  }
  return [...by.values()].sort((a, b) => Number(a.ok) - Number(b.ok) || a.name.localeCompare(b.name));
}

function Row({ l, kind }: { l: Lib; kind: Report["kind"] }) {
  const hint = !l.ok ? hintFor(l.name) : null;
  const why = l.align < PAGE
    ? `Loads at ${kb(l.align)}. Needs 16 KB or more.`
    : l.relro === "bad"
      ? `Loads at ${kb(l.align)}, which is fine. But its read-only part (RELRO) ends at ${hex(l.relroEnd)}, not on a 16 KB line, and writable data sits right after it. On a 16 KB phone that data turns read-only too, and the app can crash when it writes there. Rebuild with NDK r28 or newer, or add -Wl,-z,common-page-size=16384 next to max-page-size.`
      : l.zipOk === false ? "Library is fine, but it is stored uncompressed and does not start on a 16 KB boundary in the APK. Build with AGP 8.5.1 or newer, or run zipalign -P 16." : "";
  return (
    <li className={`k16-row ${l.ok ? "is-ok" : "is-bad"}`}>
      <span className="k16-mark" aria-hidden="true">{l.ok ? "ok" : "FIX"}</span>
      <span className="min-w-0">
        <span className="k16-name">{l.name}</span>
        <span className="k16-meta">
          {kind !== "so" && <>{l.abi} · </>}
          {kb(l.align)}
          {l.relro === "bad" && " · RELRO end not 16 KB"}
          {l.zipOk === true && " · zip ok"}
          {kind === "apk" && !l.stored && " · compressed"}
        </span>
        {why && <span className="k16-why">{why}</span>}
        {hint && <span className="k16-hint">{hint}</span>}
      </span>
    </li>
  );
}

export default function Checker() {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [rep, setRep] = useState<Report | null>(null);
  const [over, setOver] = useState(false);
  const [copied, setCopied] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const out = useRef<HTMLDivElement>(null);

  async function run(f: File, sample = false) {
    setBusy(true);
    setErr("");
    setRep(null);
    setCopied(false);
    try {
      const r = await checkFile(f);
      setRep(r);
      track("check16_run", { kind: r.kind, verdict: r.verdict, bad: r.bad.length + r.zipBad.length, relro: r.relroBad.length, sample: sample ? 1 : 0 });
      requestAnimationFrame(() => out.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not read that file.");
      track("check16_error", { sample: sample ? 1 : 0 });
    } finally {
      setBusy(false);
    }
  }

  const pick = (files: FileList | null) => {
    const f = files?.[0];
    if (f) run(f);
  };

  const checked = rep ? group(rep.libs.filter((l) => l.checked && l.bits === 64)) : [];
  const other = rep ? rep.libs.filter((l) => !(l.checked && l.bits === 64)) : [];
  const toFix = checked.filter((l) => !l.ok).length;

  return (
    <div>
      <div
        className={`k16-drop ${over ? "is-over" : ""} ${busy ? "is-busy" : ""}`}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); pick(e.dataTransfer.files); }}
      >
        <svg viewBox="0 0 64 64" className="k16-drop-art" aria-hidden="true">
          <rect x="14" y="8" width="36" height="48" rx="6" />
          <path d="M22 22h20M22 30h20M22 38h12" />
          <path d="M44 40l6 6 10-12" className="k16-tick" />
        </svg>
        <p className="h3">{busy ? "Reading the libraries" : "Drop your APK or AAB here"}</p>
        <p className="t-sm text-[var(--soft)] mt-2 max-w-[44ch] mx-auto">
          Or a single .so file. It is read inside this tab. Nothing is uploaded, so a 200 MB bundle takes a second or two.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <button type="button" className="btn-primary" disabled={busy} onClick={() => input.current?.click()}>
            Choose a file
          </button>
          <button
            type="button"
            className="btn"
            disabled={busy}
            onClick={() => { track("check16_sample"); run(sampleApk(), true); }}
          >
            Try a sample app
          </button>
        </div>
        <input
          ref={input}
          type="file"
          accept=".apk,.aab,.so,application/vnd.android.package-archive"
          className="sr-only"
          aria-label="Choose an APK, AAB or .so file"
          onChange={(e) => { pick(e.target.files); e.target.value = ""; }}
        />
      </div>

      <div ref={out} aria-live="polite" className="scroll-mt-28">
        {err && <p className="k16-err mt-5">{err}</p>}

        {rep && (
          <div className="mt-6">
            <div className={`k16-verdict is-${rep.verdict}`}>
              <p className="mono text-[var(--faint)] break-all">{rep.file}</p>
              <p className="h3 mt-2">
                {rep.verdict === "fail" && `${toFix} of ${checked.length} libraries will block your updates`}
                {rep.verdict === "pass" && `All ${checked.length} 64-bit libraries pass`}
                {rep.verdict === "nolibs" && "No native libraries, so 16 KB does not apply"}
                {rep.verdict === "only32" && "Only 32-bit libraries in this file"}
              </p>
              <p className="t-sm mt-2 text-[var(--soft)] max-w-[60ch]">
                {rep.verdict === "fail" && "From 1 Feb 2027 Google Play refuses updates that do not support 16 KB pages, for apps targeting Android 15 and up. The app may still open on a phone, in a compatibility mode, so testing it by hand will not show this."}
                {rep.verdict === "pass" && (rep.kind === "so"
                  ? "This library loads at 16 KB or more, and its RELRO part ends safely."
                  : "Every 64-bit library loads at 16 KB or more and passes the RELRO rule" + (rep.kind === "apk" ? ", and the uncompressed ones sit on 16 KB boundaries in the zip." : "."))}
                {rep.verdict === "nolibs" && "Plain Kotlin or Java apps are fine, Google says. Check the AAB you upload too, in case this APK was built for one device."}
                {rep.verdict === "only32" && "The 16 KB rule is about 64-bit (arm64-v8a and x86_64). This looks like a 32-bit split. Check the 64-bit APK or the AAB you upload."}
              </p>
              {rep.kind === "aab" && rep.bundle && (
                <p className="t-sm mt-3">
                  {!rep.bundle.uncompressed
                    ? "Bundle setting: native libraries stay compressed, so zip alignment does not apply."
                    : rep.bundle.alignment === "4K"
                      ? "Bundle setting: PAGE_ALIGNMENT_4K. Play would build 4 KB aligned APKs from this. Build with AGP 8.5.1 or newer."
                      : rep.bundle.alignment
                        ? `Bundle setting: PAGE_ALIGNMENT_${rep.bundle.alignment}, so Play aligns the APKs it builds.`
                        : "Bundle setting: no alignment set. Build with AGP 8.5.1 or newer."}
                  {rep.bundle.bundletool && <span className="text-[var(--faint)]"> Built with bundletool {rep.bundle.bundletool}.</span>}
                </p>
              )}
              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    navigator.clipboard?.writeText(reportText(rep)).then(() => setCopied(true), () => {});
                    track("check16_copy");
                  }}
                >
                  {copied ? "Copied" : "Copy the result"}
                </button>
              </div>
            </div>

            {checked.length > 0 && (
              <ul className="k16-list mt-4">
                {checked.map((l) => <Row key={l.path} l={l} kind={rep.kind} />)}
              </ul>
            )}

            {other.length > 0 && (
              <details className="mt-4 t-sm text-[var(--soft)]">
                <summary className="cursor-pointer">
                  {other.length} more {other.length === 1 ? "library" : "libraries"} not part of this check (32-bit)
                </summary>
                <p className="mt-2 mono break-words">{other.map((l) => `${l.abi}/${l.name}`).join("  ")}</p>
              </details>
            )}

            <div className="k16-next mt-6">
              {rep.verdict === "fail" ? (
                <>
                  <p className="h3">What to do with each FIX</p>
                  <ol className="mt-3 space-y-2 t-body text-[var(--soft)] list-decimal pl-5">
                    <li>Find who brought it. Most came inside a plugin or SDK, not from your code.</li>
                    <li>Update that plugin or SDK. In my Flutter lab, three plugin updates fixed eight of ten.</li>
                    <li>For C or C++ code you build yourself, use NDK r28 or newer. Older NDKs need <code className="mono">-Wl,-z,max-page-size=16384</code> and <code className="mono">-Wl,-z,common-page-size=16384</code>.</li>
                    <li>Build again and drop the new file here.</li>
                  </ol>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <Link href="/writing/fix-16kb-flutter" className="btn" onClick={() => track("check16_next", { to: "post" })}>The full fix, step by step</Link>
                    <Link href="/shop/flutter-16kb-fix" className="btn" onClick={() => track("check16_next", { to: "kit" })}>Flutter 16 KB Fix Kit, <Money id="kb16" price="$12" className="" /></Link>
                    <Link href="/release-check" className="btn-primary" onClick={() => track("check16_next", { to: "release" })}>I check your build for <ReleasePrice /></Link>
                  </div>
                </>
              ) : (
                <>
                  <p className="h3">Libraries done. Now the rest of the app.</p>
                  <p className="mt-2 t-body text-[var(--soft)] max-w-[60ch]">
                    16 KB is one rule. Premortem reads your whole project for about 50 more: open database rules, keys left in
                    the app, payments anyone can fake. Also in the browser, also nothing uploaded.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <a href="/premortem/" className="btn-primary" onClick={() => track("check16_next", { to: "premortem" })}>Scan the whole app</a>
                    <Link href="/deadlines-2027" className="btn" onClick={() => track("check16_next", { to: "deadlines" })}>Other 2027 deadlines</Link>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
