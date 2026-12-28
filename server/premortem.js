/* Premortem's Gumroad checks, shared by /api/premortem/verify (a pasted key)
   and /api/premortem/claim (a signed in buyer, found by email). */

export const PRODUCT_ID = "I4VdT3YFLE-6YUIFcgnfGg==";
const VERIFY = "https://api.gumroad.com/v2/licenses/verify";
const SALES = "https://api.gumroad.com/v2/sales";
const SEATS = { pro: 5, agency: 20 };
export const KEY = /^[A-Z0-9]{8}(-[A-Z0-9]{8}){3}$/;

export const mask = (e) => {
  const [u, d] = String(e || "").split("@");
  return d ? `${u.slice(0, 1)}***@${d}` : "";
};

/* Is this license key a live Premortem membership? first: count this browser
   as a seat. Returns { ok, tier, email, recurrence } or { ok: false, error }. */
export async function checkLicense(env, key, first) {
  const product = env.PREMORTEM_PRODUCT_ID || PRODUCT_ID;
  let g, status;
  try {
    const r = await fetch(env.GUMROAD_VERIFY_URL || VERIFY, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ product_id: product, license_key: key, increment_uses_count: first ? "true" : "false" }),
    });
    status = r.status;
    g = await r.json();
  } catch {
    return { ok: false, error: "down" };
  }
  if (!g.success) return { ok: false, error: status >= 500 ? "down" : "invalid" };

  const p = g.purchase || {};
  if (p.refunded || p.chargebacked || (p.disputed && !p.dispute_won)) return { ok: false, error: "refunded" };
  if (p.subscription_ended_at) return { ok: false, error: "ended" };
  if (p.subscription_failed_at) return { ok: false, error: "payment" };

  const tier = /agency/i.test(String(p.variants || "")) ? "agency" : "pro";
  const seats = SEATS[tier] * Math.max(1, Number(p.quantity) || 1);
  if (first && Number(g.uses) > seats) return { ok: false, error: "seats" };
  return { ok: true, tier, email: mask(p.email), recurrence: p.recurrence || "" };
}

/* License keys of Premortem purchases made with this email, newest first,
   skipping refunds, chargebacks and memberships that are already over.
   Needs env.GUMROAD_TOKEN (a Cloudflare secret, never in the repo). */
export async function keysForEmail(env, email) {
  if (!env.GUMROAD_TOKEN) return { error: "off" };
  const u = new URL(env.GUMROAD_SALES_URL || SALES);
  u.searchParams.set("product_id", env.PREMORTEM_PRODUCT_ID || PRODUCT_ID);
  u.searchParams.set("email", email);
  let d;
  try {
    const r = await fetch(u, { headers: { authorization: `Bearer ${env.GUMROAD_TOKEN}` } });
    if (!r.ok) return { error: "down" };
    d = await r.json();
  } catch {
    return { error: "down" };
  }
  if (!d.success) return { error: "down" };
  const want = String(email).toLowerCase();
  const keys = (d.sales || [])
    .filter((s) => s.license_key && String(s.email || s.purchase_email || "").toLowerCase() === want)
    .filter((s) => !s.refunded && !s.chargedback && !s.disputed && !s.dead && !s.ended)
    .map((s) => s.license_key);
  return { keys: [...new Set(keys)] };
}
