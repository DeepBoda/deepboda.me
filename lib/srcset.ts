import { existsSync } from "node:fs";
import { join } from "node:path";

/* The full picture plus its small copy from scripts/small-images.mjs. If the
   small copy was never made the page just uses the full one. Build time only,
   so never import this in a client component. */
export function srcSet(src: string, small: number, full: number): string | undefined {
  const s = src.replace(/\.webp$/, `-${small}w.webp`);
  return existsSync(join(process.cwd(), "public", s)) ? `${s} ${small}w, ${src} ${full}w` : undefined;
}
