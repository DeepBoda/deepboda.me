/* The 16 KB page check, in the browser. Same rules as store-preflight:
   a 64-bit .so passes when every LOAD segment is aligned to 16 KB or more
   and its GNU_RELRO is safe (the RELRO rule on Google's page-sizes guide),
   an APK also needs uncompressed libs to start on a 16 KB boundary, and an
   AAB says in BundleConfig.pb how Play should align the APKs it builds.
   Only slices of the file are read, so a 300 MB bundle opens at once. */

export const PAGE = 16384;
const CHECKED = ["arm64-v8a", "x86_64"];

export type Lib = {
  path: string;
  abi: string;
  name: string;
  bits: 32 | 64 | null;
  align: number;
  relro: Relro;
  relroEnd: number;
  stored: boolean;
  offset: number;
  zipOk: boolean | null;
  checked: boolean;
  ok: boolean;
};

/* none: no GNU_RELRO. bad: it ends off a 16 KB line with writable data after it in the same LOAD. */
export type Relro = "none" | "ok" | "bad";

export type Bundle = { uncompressed: boolean; alignment: string | null; bundletool: string | null };

export type Report = {
  file: string;
  kind: "apk" | "aab" | "so";
  libs: Lib[];
  bundle: Bundle | null;
  verdict: "pass" | "fail" | "nolibs" | "only32";
  bad: Lib[];
  zipBad: Lib[];
  relroBad: Lib[];
  bundleBad: boolean;
};

type Entry = { name: string; method: number; csize: number; usize: number; off: number };

const bytes = async (b: Blob, pos: number, len: number) =>
  new Uint8Array(await b.slice(pos, pos + len).arrayBuffer());
const view = (u: Uint8Array) => new DataView(u.buffer, u.byteOffset, u.byteLength);

async function entries(b: Blob): Promise<Entry[]> {
  const tailLen = Math.min(b.size, 65557 + 20);
  const tail = await bytes(b, b.size - tailLen, tailLen);
  const t = view(tail);
  let eocd = -1;
  for (let i = tail.length - 22; i >= 0; i--) {
    if (t.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error("This is not a zip, so not an APK or AAB. It may be a cut off download.");
  let count = t.getUint16(eocd + 10, true);
  let cdSize = t.getUint32(eocd + 12, true);
  let cdOff = t.getUint32(eocd + 16, true);
  const loc = eocd - 20;
  if ((cdOff === 0xffffffff || count === 0xffff) && loc >= 0 && t.getUint32(loc, true) === 0x07064b50) {
    const rec = view(await bytes(b, Number(t.getBigUint64(loc + 8, true)), 56));
    count = Number(rec.getBigUint64(32, true));
    cdSize = Number(rec.getBigUint64(40, true));
    cdOff = Number(rec.getBigUint64(48, true));
  }
  const cdb = await bytes(b, cdOff, cdSize);
  const cd = view(cdb);
  const dec = new TextDecoder();
  const out: Entry[] = [];
  let p = 0;
  for (let i = 0; i < count && p + 46 <= cdb.length; i++) {
    if (cd.getUint32(p, true) !== 0x02014b50) break;
    const method = cd.getUint16(p + 10, true);
    let csize = cd.getUint32(p + 20, true);
    let usize = cd.getUint32(p + 24, true);
    const nlen = cd.getUint16(p + 28, true);
    const xlen = cd.getUint16(p + 30, true);
    const clen = cd.getUint16(p + 32, true);
    let off = cd.getUint32(p + 42, true);
    const name = dec.decode(cdb.subarray(p + 46, p + 46 + nlen));
    let x = p + 46 + nlen;
    const xend = x + xlen;
    while (x + 4 <= xend) {
      const id = cd.getUint16(x, true);
      const l = cd.getUint16(x + 2, true);
      if (id === 1) {
        let q = x + 4;
        if (usize === 0xffffffff) { usize = Number(cd.getBigUint64(q, true)); q += 8; }
        if (csize === 0xffffffff) { csize = Number(cd.getBigUint64(q, true)); q += 8; }
        if (off === 0xffffffff) off = Number(cd.getBigUint64(q, true));
      }
      x += 4 + l;
    }
    out.push({ name, method, csize, usize, off });
    p = xend + clen;
  }
  return out;
}

/* The local header has its own extra field (zipalign pads there), so the
   real data offset comes from it, not from the central directory. */
async function dataStart(b: Blob, e: Entry) {
  const h = view(await bytes(b, e.off, 30));
  return e.off + 30 + h.getUint16(26, true) + h.getUint16(28, true);
}

/* The first `want` bytes of an entry, inflating only as much as needed. */
async function head(b: Blob, e: Entry, want: number): Promise<Uint8Array> {
  const start = await dataStart(b, e);
  if (e.method === 0) return bytes(b, start, Math.min(want, e.csize));
  if (e.method !== 8) throw new Error(`${e.name} uses a compression this page cannot read`);
  const stream = b.slice(start, start + e.csize).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  const reader = stream.getReader();
  const parts: Uint8Array[] = [];
  let got = 0;
  while (got < want) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value);
    got += value.length;
  }
  reader.cancel().catch(() => {});
  const out = new Uint8Array(Math.min(got, want));
  let o = 0;
  for (const part of parts) {
    const n = Math.min(part.length, out.length - o);
    out.set(part.subarray(0, n), o);
    o += n;
    if (o >= out.length) break;
  }
  return out;
}

/* Smallest PT_LOAD alignment and the RELRO verdict, or null if this is not an ELF file.
   Google's three RELRO rules, as written: no GNU_RELRO, or it ends on a 16 KB
   line, or it ends exactly where its LOAD segment ends. */
export function elfAlign(buf: Uint8Array): { bits: 32 | 64; align: number; need: number; relro: Relro; relroEnd: number } | null {
  if (buf.length < 52 || buf[0] !== 0x7f || buf[1] !== 0x45 || buf[2] !== 0x4c || buf[3] !== 0x46) return null;
  const d = view(buf);
  const is64 = buf[4] === 2;
  const le = buf[5] === 1;
  const u16 = (o: number) => d.getUint16(o, le);
  const u32 = (o: number) => d.getUint32(o, le);
  const u64 = (o: number) => Number(d.getBigUint64(o, le));
  if (is64 && buf.length < 64) return null;
  const phoff = is64 ? u64(0x20) : u32(0x1c);
  const phent = u16(is64 ? 0x36 : 0x2a);
  const phnum = u16(is64 ? 0x38 : 0x2c);
  const need = phoff + phent * phnum;
  let align = Infinity;
  const loads: [number, number][] = [];
  let rel: [number, number] | null = null;
  for (let i = 0; i < phnum; i++) {
    const o = phoff + i * phent;
    if (o + phent > buf.length) break;
    const type = u32(o);
    const vaddr = is64 ? u64(o + 16) : u32(o + 8);
    const memsz = is64 ? u64(o + 40) : u32(o + 20);
    if (type === 0x6474e552) rel = [vaddr, memsz];
    if (type !== 1) continue;
    loads.push([vaddr, memsz]);
    align = Math.min(align, is64 ? u64(o + 48) : u32(o + 28));
  }
  let relro: Relro = "none";
  let relroEnd = 0;
  if (rel) {
    relroEnd = rel[0] + rel[1];
    const box = loads.find(([v, m]) => v <= rel[0] && rel[0] < v + m);
    relro = relroEnd % PAGE === 0 || !box || relroEnd === box[0] + box[1] ? "ok" : "bad";
  }
  return { bits: is64 ? 64 : 32, align: align === Infinity ? 0 : align, need, relro, relroEnd };
}

async function readElf(get: (n: number) => Promise<Uint8Array>) {
  let buf = await get(65536);
  let info = elfAlign(buf);
  if (info && info.need > buf.length && info.need < 8 * 1024 * 1024) {
    buf = await get(info.need);
    info = elfAlign(buf);
  }
  return info;
}

function protoFields(buf: Uint8Array) {
  const out: [number, number | Uint8Array][] = [];
  let i = 0;
  const varint = () => {
    let r = 0;
    let s = 0;
    let c: number;
    do { c = buf[i++]; r += (c & 0x7f) * 2 ** s; s += 7; } while (c & 0x80 && i < buf.length);
    return r;
  };
  while (i < buf.length) {
    const key = varint();
    const t = key & 7;
    if (t === 0) out.push([Math.floor(key / 8), varint()]);
    else if (t === 2) { const l = varint(); out.push([Math.floor(key / 8), buf.subarray(i, i + l)]); i += l; }
    else if (t === 1) i += 8;
    else if (t === 5) i += 4;
    else break;
  }
  return out;
}
const field = (buf: unknown, n: number) =>
  buf instanceof Uint8Array ? protoFields(buf).find(([f]) => f === n)?.[1] : undefined;

/* BundleConfig.pb: optimizations(2) > uncompress_native_libraries(2) > enabled(1), alignment(2) */
export function bundleConfig(buf: Uint8Array): Bundle {
  const unl = field(field(buf, 2), 2);
  const ver = field(field(buf, 1), 2);
  return {
    bundletool: ver instanceof Uint8Array ? new TextDecoder().decode(ver) : null,
    uncompressed: field(unl, 1) === 1,
    alignment: ([null, "4K", "16K", "64K"] as const)[Number(field(unl, 2) || 0)] || null,
  };
}

function verdictOf(libs: Lib[], bundle: Bundle | null, kind: Report["kind"]): Report {
  const checked = libs.filter((l) => l.checked && l.bits === 64);
  const bad = checked.filter((l) => l.align < PAGE);
  const relroBad = checked.filter((l) => l.relro === "bad");
  const zipBad = kind === "apk" ? checked.filter((l) => l.zipOk === false) : [];
  const bundleBad = !!(kind === "aab" && bundle && bundle.uncompressed && bundle.alignment === "4K" && checked.length);
  let verdict: Report["verdict"] = "pass";
  if (!libs.length) verdict = "nolibs";
  else if (!checked.length) verdict = "only32";
  else if (bad.length || relroBad.length || zipBad.length || bundleBad) verdict = "fail";
  return { file: "", kind, libs, bundle, verdict, bad, zipBad, relroBad, bundleBad };
}

export async function checkFile(file: File | Blob, name = (file as File).name || "file"): Promise<Report> {
  if (/\.so$/i.test(name)) {
    const info = await readElf((n) => bytes(file, 0, n));
    if (!info) throw new Error(`${name} is not a native library (no ELF header).`);
    const lib: Lib = {
      path: name, abi: info.bits === 64 ? "64-bit" : "32-bit", name, bits: info.bits, align: info.align,
      relro: info.relro, relroEnd: info.relroEnd, stored: true, offset: 0, zipOk: null, checked: info.bits === 64,
      ok: info.bits === 32 || (info.align >= PAGE && info.relro !== "bad"),
    };
    return { ...verdictOf([lib], null, "so"), file: name };
  }
  const list = await entries(file);
  const isAab = /\.aab$/i.test(name) || list.some((e) => e.name === "BundleConfig.pb");
  if (!isAab && !list.some((e) => e.name === "AndroidManifest.xml") && list.some((e) => /\.apk$/i.test(e.name))) {
    throw new Error("This zip holds APK files inside (an .apks or .xapk). Unzip it and check base.apk or the AAB you upload.");
  }
  const libs: Lib[] = [];
  for (const e of list) {
    const m = e.name.match(/(?:^|\/)lib\/([^/]+)\/([^/]+\.so)$/);
    if (!m) continue;
    const info = await readElf((n) => head(file, e, n)).catch(() => null);
    const offset = await dataStart(file, e);
    const stored = e.method === 0;
    const checked = CHECKED.includes(m[1]);
    const bits = info ? info.bits : null;
    const align = info ? info.align : 0;
    const relro: Relro = info ? info.relro : "none";
    const zipOk = !isAab && stored && bits === 64 ? offset % PAGE === 0 : null;
    libs.push({
      path: e.name, abi: m[1], name: m[2], bits, align, relro, relroEnd: info ? info.relroEnd : 0, stored, offset, zipOk, checked,
      ok: !checked || bits !== 64 || (align >= PAGE && relro !== "bad" && zipOk !== false),
    });
  }
  let bundle: Bundle | null = null;
  const cfg = isAab ? list.find((e) => e.name === "BundleConfig.pb") : undefined;
  if (cfg) bundle = bundleConfig(await head(file, cfg, Math.max(cfg.usize, 1)));
  libs.sort((a, b) => Number(a.ok) - Number(b.ok) || a.abi.localeCompare(b.abi) || a.name.localeCompare(b.name));
  return { ...verdictOf(libs, bundle, isAab ? "aab" : "apk"), file: name };
}

/* Where a library usually comes from. Only names seen in my own lab builds. */
export const HINTS: [RegExp, string][] = [
  [/^lib(flutter|app)\.so$/, "Flutter itself and your Dart code. In my lab a fresh Flutter build made both at 64 KB, which passes."],
  [/^libbarhopper_v3\.so$/, "Google ML Kit barcode scanning. In my lab it came with mobile_scanner 5.2.3. Its changelog has the 16 KB update in 6.0.11."],
  [/^libimage_processing_util_jni\.so$/, "AndroidX camera (1.3.3 in my lab), brought by mobile_scanner. Updating mobile_scanner fixed it."],
  [/^lib(modpdfium|jnipdfium|modft2|modpng)\.so$/i, "pdfium-android 1.9.2, brought by flutter_pdfview 1.3.4 in my lab. flutter_pdfview 1.4.5 fixed it."],
  [/^libsqlite3\.so$/, "SQLite. In my lab it came with sqlite3_flutter_libs 0.5.24, and 0.5.42 fixed it."],
  [/^libc\+\+_shared\.so$/, "The C++ runtime. It ships with another library built on an old NDK, so fix that one and this one usually goes with it."],
];
export const hintFor = (name: string) => HINTS.find(([re]) => re.test(name))?.[1] ?? null;

/* A made up APK shaped like my lab app, so people can see a result without a file. */
export function sampleApk(): File {
  const elf = (align: number) => {
    const b = new Uint8Array(64 + 56 * 2);
    const d = new DataView(b.buffer);
    b.set([0x7f, 0x45, 0x4c, 0x46, 2, 1, 1]);
    d.setUint16(16, 3, true);
    d.setUint16(18, 183, true);
    d.setBigUint64(0x20, BigInt(64), true);
    d.setUint16(0x34, 64, true);
    d.setUint16(0x36, 56, true);
    d.setUint16(0x38, 2, true);
    for (let i = 0; i < 2; i++) {
      d.setUint32(64 + i * 56, 1, true);
      d.setBigUint64(64 + i * 56 + 48, BigInt(align), true);
    }
    return b;
  };
  const files: [string, Uint8Array][] = [
    ["AndroidManifest.xml", new Uint8Array(32)],
    ["lib/arm64-v8a/libapp.so", elf(65536)],
    ["lib/arm64-v8a/libflutter.so", elf(65536)],
    ["lib/arm64-v8a/libbarhopper_v3.so", elf(4096)],
    ["lib/arm64-v8a/libsqlite3.so", elf(4096)],
    ["lib/armeabi-v7a/libflutter.so", elf(4096)],
  ];
  const enc = new TextEncoder();
  const parts: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let pos = 0;
  for (const [name, data] of files) {
    const n = enc.encode(name);
    let pad = 0;
    if (name.endsWith(".so")) pad = (PAGE - ((pos + 30 + n.length) % PAGE)) % PAGE;
    const local = new Uint8Array(30 + n.length + pad);
    const l = new DataView(local.buffer);
    l.setUint32(0, 0x04034b50, true);
    l.setUint16(4, 10, true);
    l.setUint32(18, data.length, true);
    l.setUint32(22, data.length, true);
    l.setUint16(26, n.length, true);
    l.setUint16(28, pad, true);
    local.set(n, 30);
    const c = new Uint8Array(46 + n.length);
    const cv = new DataView(c.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 10, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, n.length, true);
    cv.setUint32(42, pos, true);
    c.set(n, 46);
    central.push(c);
    parts.push(local, data);
    pos += local.length + data.length;
  }
  const cdSize = central.reduce((s, c) => s + c.length, 0);
  const end = new Uint8Array(22);
  const ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, cdSize, true);
  ev.setUint32(16, pos, true);
  return new File([...parts, ...central, end] as BlobPart[], "sample-lab-app.apk");
}
