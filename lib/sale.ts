/* New Year week, 27 Dec 2026 to 2 Jan 2027. On Gumroad, NEWYEAR27 (27% off
   every product) applies itself on every product page, and PACK2027 takes
   the Everything Pack (Personal) to $20.27. PACK2027 only works from a link,
   so the pack's buy links get it added while the sale is on (PackCode in
   app/winter-live.tsx). The prices here only tell people what Gumroad will
   show them. Everything sale related hides itself after END (see the head
   script in app/layout.tsx), even if nobody redeploys the site. */

export const SALE = {
  name: "New Year week",
  code: "NEWYEAR27",
  off: 27,
  /* 2 Jan 2027, 11:59 PM IST */
  end: "2027-01-02T18:29:00Z",
  endText: "2 Jan, 11:59 PM IST",
  /* midnight in India, for the 31 Dec countdown and the 1 Jan fireworks */
  newYear: "2026-12-31T18:30:00Z",
  pack: { slug: "devops-a-to-z", price: "$49", sale: "$20.27", code: "PACK2027" },
};

/* "$12" -> "$8.76". "Free" stays as it is. The pack has its own price. */
export function salePrice(price: string, pack = false): string | null {
  if (pack && price === SALE.pack.price) return SALE.pack.sale;
  const n = Number(price.replace("$", ""));
  if (!price.startsWith("$") || !n) return null;
  const v = Math.round(n * (100 - SALE.off)) / 100;
  return `$${Number.isInteger(v) ? v : v.toFixed(2)}`;
}
