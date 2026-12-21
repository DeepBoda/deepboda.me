/* Small copies of the covers and blog pictures, for phones and card grids.
   Run after adding a picture: node scripts/small-images.mjs
   It only writes the ones that are missing or older than the original. */
import sharp from "sharp";
import { readdir, stat } from "node:fs/promises";
import { join } from "node:path";

const SETS = [
  ["public/shop", 480],
  ["public/writing/cards", 800],
  ["public/writing", 720],
];

const age = (f) => stat(f).then((s) => s.mtimeMs, () => 0);

for (const [dir, w] of SETS) {
  for (const f of await readdir(dir)) {
    if (!f.endsWith(".webp") || /-\d+w\.webp$/.test(f)) continue;
    const from = join(dir, f);
    const to = join(dir, f.replace(/\.webp$/, `-${w}w.webp`));
    if ((await age(to)) >= (await age(from))) continue;
    const { size } = await sharp(from).resize({ width: w, withoutEnlargement: true }).webp({ quality: 80, effort: 6 }).toFile(to);
    console.log(`${to} ${Math.round(size / 1024)} KB`);
  }
}
