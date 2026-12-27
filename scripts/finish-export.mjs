import { readFile, writeFile, mkdir, readdir, stat, copyFile } from "node:fs/promises";
import { join, dirname, relative } from "node:path";

const OUT = "out";

/**
 * next build --output export writes /work as out/work.html. Servers differ on
 * whether they will find that from a request for /work: `serve` and Vercel do,
 * nginx needs try_files, python -m http.server never will.
 *
 * This writes out/work/index.html alongside it so the site works on any static
 * server with no configuration at all, and adds the two redirects that used to
 * live in next.config.ts, which output: export cannot carry.
 */

const REDIRECTS = [
  ["uses", "/tools"],
  ["colophon", "/how-this-site-is-built"],
];

async function htmlFiles(dir) {
  const found = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) found.push(...(await htmlFiles(p)));
    else if (entry.name.endsWith(".html")) found.push(p);
  }
  return found;
}

let mirrored = 0;

for (const file of await htmlFiles(OUT)) {
  const route = relative(OUT, file).replace(/\.html$/, "");
  /* index.html is already the root document (or a folder's own index, like
     public/premortem/), 404.html is served by config */
  if (route === "index" || route === "404" || route.endsWith("/index")) continue;

  const target = join(OUT, route, "index.html");
  try {
    await stat(target);
    continue; // already there
  } catch {
    /* not there, write it */
  }
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, await readFile(file));
  mirrored++;
}

for (const [from, to] of REDIRECTS) {
  const body = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Moved</title>
<link rel="canonical" href="https://deepboda.in${to}">
<meta http-equiv="refresh" content="0; url=${to}">
<meta name="robots" content="noindex">
</head>
<body>
<p>This page moved to <a href="${to}">${to}</a>.</p>
<script>location.replace(${JSON.stringify(to)})</script>
</body>
</html>
`;
  await mkdir(join(OUT, from), { recursive: true });
  await writeFile(join(OUT, from, "index.html"), body);
  await writeFile(join(OUT, `${from}.html`), body);
}

// A drag-and-drop deploy reads netlify.toml from inside the published folder.
// Copy it in, otherwise a manual deploy silently drops the security headers
// and the netlify.app redirect.
const MARKER = "# ===========================================================================";
const toml = await readFile("netlify.toml", "utf8");
const i = toml.indexOf(MARKER);
if (i === -1) throw new Error("netlify.toml is missing the copy marker");
// only the headers and redirects travel with the export, never the build block
await writeFile(join(OUT, "netlify.toml"), toml.slice(i));

// Cloudflare Pages ignores netlify.toml and reads out/_headers instead. Write it
// from the same [[headers]] blocks, only on a Cloudflare build (CF_PAGES=1), so
// Netlify never sees the headers twice.
if (process.env.CF_PAGES) {
  const blocks = [...toml.matchAll(/\[\[headers\]\]\s*\n\s*for = "([^"]+)"\s*\n\s*\[headers\.values\]\n([\s\S]*?)(?=\n\[\[|\n# -{5,}|$)/g)];
  const lines = [];
  for (const [, path, body] of blocks) {
    lines.push(path);
    for (const m of body.matchAll(/^\s*([A-Za-z-]+) = "(.*)"\s*$/gm)) lines.push(`  ${m[1]}: ${m[2]}`);
  }
  if (blocks.length < 4) throw new Error("could not read the header blocks from netlify.toml");
  // Next writes a .txt next to every page for its own router. Keep those out of
  // search, but not the two text files people are meant to read.
  lines.push("/*.txt", "  X-Robots-Tag: noindex", "/cv.txt", "  ! X-Robots-Tag", "/llms.txt", "  ! X-Robots-Tag");
  await writeFile(join(OUT, "_headers"), lines.join("\n") + "\n");
  console.log(`cloudflare _headers: ${blocks.length} rules`);
  // real 301s here, the HTML files above are the fallback for other hosts
  await writeFile(
    join(OUT, "_redirects"),
    REDIRECTS.flatMap(([from, to]) => [`/${from} ${to} 301`, `/${from}/ ${to} 301`]).join("\n") + "\n"
  );
}

console.log(
  `export finished: ${mirrored} directory index files, ${REDIRECTS.length} redirects`
);
