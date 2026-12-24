/* Red Friday, 24 to 26 Dec 2026. The Gumroad code REDFRIDAY is set to
   apply itself on every product page until the same moment, so the
   prices here only tell people what Gumroad will show them.
   Everything sale related hides itself after END (see the head script in
   app/layout.tsx), even if nobody redeploys the site. */

export const SALE = {
  name: "Red Friday",
  code: "REDFRIDAY",
  off: 60,
  /* 26 Dec 2026, 11:59 PM IST */
  end: "2026-12-26T18:29:00Z",
  endText: "26 Dec, 11:59 PM IST",
};

/* "$12" -> "$4.80". "Free" stays as it is. */
export function salePrice(price: string): string | null {
  const n = Number(price.replace("$", ""));
  if (!price.startsWith("$") || !n) return null;
  const v = Math.round(n * (100 - SALE.off)) / 100;
  return `$${Number.isInteger(v) ? v : v.toFixed(2)}`;
}
