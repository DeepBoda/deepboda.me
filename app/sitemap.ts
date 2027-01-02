import type { MetadataRoute } from "next";
import { execFileSync } from "node:child_process";
import { SITE } from "@/lib/content";
import { POSTS } from "@/lib/posts";
import { SHOP } from "@/lib/shop";
import { DETAILS } from "@/lib/shop-details";
import { BUILD } from "@/lib/build-info";

export const dynamic = "force-static";

const BUILT = new Date(BUILD.commitDate ?? BUILD.builtAt);

/* The day these files last changed in git. Saying every page changed on every
   deploy is how a sitemap stops being believed. */
function changed(...files: string[]): Date {
  try {
    const d = execFileSync("git", ["log", "-1", "--format=%cI", "--", ...files], {
      stdio: ["ignore", "pipe", "ignore"],
    }).toString().trim();
    return d ? new Date(d) : BUILT;
  } catch {
    return BUILT;
  }
}

/* path, then the files its words live in */
const PAGES: [string, string[]][] = [
  ["", ["app/page.tsx", "lib/content.ts"]],
  ["/hire", ["app/hire"]],
  ["/contact", ["app/contact", "app/forms.tsx"]],
  ["/deadlines-2027", ["app/deadlines-2027", "lib/deadlines-2027.ts"]],
  ["/services", ["app/services"]],
  ["/work", ["app/work/page.tsx"]],
  ["/work/anonymous-india", ["app/work/anonymous-india"]],
  ["/experience", ["app/experience"]],
  ["/writing", ["app/writing/page.tsx", "lib/posts.ts"]],
  ["/learn", ["app/learn", "lib/learn.ts"]],
  ["/release-check", ["app/release-check"]],
  ["/premortem/", ["public/premortem/index.html"]],
  ["/checkup", ["app/checkup", "lib/checkup.ts"]],
  ["/check", ["app/check/page.tsx"]],
  ["/check/16kb-page-size", ["app/check/16kb-page-size", "lib/elf16k.ts"]],
  ["/check/16kb-page-size/app-isnt-16kb-compatible", ["app/check/16kb-page-size/app-isnt-16kb-compatible", "app/check/16kb-page-size/error-page.tsx"]],
  ["/check/16kb-page-size/play-console-does-not-support-16kb", ["app/check/16kb-page-size/play-console-does-not-support-16kb", "app/check/16kb-page-size/error-page.tsx"]],
  ["/check/16kb-page-size/check-elf-alignment-unaligned", ["app/check/16kb-page-size/check-elf-alignment-unaligned", "app/check/16kb-page-size/error-page.tsx"]],
  ["/check/16kb-page-size/libc-shared-so-16kb", ["app/check/16kb-page-size/libc-shared-so-16kb", "app/check/16kb-page-size/error-page.tsx"]],
  ["/check/16kb-page-size/libsqlite3-so-16kb", ["app/check/16kb-page-size/libsqlite3-so-16kb", "app/check/16kb-page-size/error-page.tsx"]],
  ["/check/16kb-page-size/libbarhopper-v3-so-16kb", ["app/check/16kb-page-size/libbarhopper-v3-so-16kb", "app/check/16kb-page-size/error-page.tsx"]],
  ["/check/16kb-page-size/libmodpdfium-so-16kb", ["app/check/16kb-page-size/libmodpdfium-so-16kb", "app/check/16kb-page-size/error-page.tsx"]],
  ["/check/firebase-rules", ["app/check/firebase-rules", "lib/fbrules.ts"]],
  ["/check/supabase-rls", ["app/check/supabase-rls", "lib/sbrls.ts"]],
  ["/play", ["app/play", "lib/oncall.ts"]],
  ["/play/lab", ["app/play/lab", "lib/ops-lab.ts"]],
  ["/receipts", ["app/receipts", "lib/receipts.ts"]],
  ["/shop", ["app/shop/page.tsx", "lib/shop.ts"]],
  ["/log", ["."]],
  ["/tools", ["app/tools"]],
  ["/how-this-site-is-built", ["app/how-this-site-is-built"]],
  ["/privacy", ["app/privacy"]],
  ["/terms", ["app/terms", "server/products.js"]],
  ["/refund-policy", ["app/refund-policy"]],
  ["/delivery-policy", ["app/delivery-policy"]],
];

export default function sitemap(): MetadataRoute.Sitemap {
  const guides = changed("lib/shop.ts", "lib/shop-details.ts", "lib/peeks.ts");
  return [
    ...PAGES.map(([path, files]) => ({ url: `${SITE.url}${path}`, lastModified: changed(...files) })),
    ...SHOP.map((p) => ({
      url: `${SITE.url}/shop/${DETAILS[p.id].slug}`,
      lastModified: guides,
      images: [`${SITE.url}${p.img}`],
    })),
    ...POSTS.map((p) => ({
      url: `${SITE.url}/writing/${p.slug}`,
      lastModified: new Date(p.updated ?? p.date),
      images: [`${SITE.url}${p.image}`],
    })),
  ];
}
