/* Rupee prices and seller details for the pages. The numbers live in
   server/products.js so the server and the buttons share one list. */
import { SELLER, PRODUCTS, PREMORTEM, ADVANCE } from "@/server/products.js";

export { SELLER, PREMORTEM, ADVANCE };

/* Flip to true once the Razorpay keys are in Cloudflare and a test payment
   went through. Until then no rupee button shows anywhere. */
export const PAY_INR = false;

export type InrItem = { name: string; inr: number; file: string };
export const INR: Record<string, InrItem> = PRODUCTS;

export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
