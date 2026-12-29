/* Rupee prices and seller details for the pages. The numbers live in
   server/products.js so the server and the buttons share one list. */
import { SELLER, PRODUCTS, PREMORTEM, ADVANCE, RELEASE } from "@/server/products.js";

export { SELLER, PREMORTEM, ADVANCE, RELEASE };

/* Flip to true once the Razorpay keys are in Cloudflare and a test payment
   went through. Until then no rupee button shows anywhere. */
export const PAY_INR = true;

export type InrItem = { name: string; inr: number; was?: number; file: string };
export const INR: Record<string, InrItem> = PRODUCTS;

export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/* The sale in rupees: the round "was" price struck out, the real price next
   to it. Only shown while the sale is on (.sale-on), charged price never moves. */
export const offPct = (id: string) => {
  const p = INR[id];
  return p?.was ? Math.round((1 - p.inr / p.was) * 100) : 0;
};
const PAID = Object.keys(INR).filter((id) => INR[id].was);
export const INR_SALE = {
  upTo: Math.max(...PAID.map(offPct)),
  pack: rupees(INR.everything.inr),
  packWas: rupees(INR.everything.was ?? 0),
  team: rupees(INR["everything-team"].inr),
  teamWas: rupees(INR["everything-team"].was ?? 0),
  from: rupees(Math.min(...PAID.map((id) => INR[id].inr))),
};
