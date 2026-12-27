/* POST /api/premortem/verify: is this Gumroad license key a live Premortem membership?
   The product id is public (it is in every license check), so it lives here, not in a secret. */

const PRODUCT_ID = "I4VdT3YFLE-6YUIFcgnfGg==";
const GUMROAD = "https://api.gumroad.com/v2/licenses/verify";
const SEATS = { pro: 5, agency: 20 };

const ALLOWED = /^https:\/\/(deepboda\.in|www\.deepboda\.in|[a-z0-9-]+\.deepboda\.pages\.dev)$|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
const KEY = /^[A-Z0-9]{8}(-[A-Z0-9]{8}){3}$/;

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

async function hash(s) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("").slice(0, 20);
}

const mask = (e) => {
  const [u, d] = String(e || "").split("@");
  return d ? `${u.slice(0, 1)}***@${d}` : "";
};

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get("origin");
  if (origin && !ALLOWED.test(origin)) return json({ ok: false, error: "origin" }, 403);

  let d;
  try {
    d = await request.json();
  } catch {
    return json({ ok: false, error: "bad" }, 400);
  }
  const key = String(d.key || "").trim().toUpperCase();
  if (!KEY.test(key)) return json({ ok: false, error: "bad" }, 400);

  if (env.INBOX) {
    const ip = request.headers.get("cf-connecting-ip") || "none";
    const rl = `rl:pm:${await hash(ip + new Date().toISOString().slice(0, 13))}`;
    const n = Number((await env.INBOX.get(rl)) || 0);
    if (n >= 30) return json({ ok: false, error: "slow" }, 429);
    await env.INBOX.put(rl, String(n + 1), { expirationTtl: 3700 });
  }

  const product = env.PREMORTEM_PRODUCT_ID || PRODUCT_ID;
  if (!product) return json({ ok: false, error: "down" }, 503);

  let g;
  try {
    const r = await fetch(env.GUMROAD_VERIFY_URL || GUMROAD, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ product_id: product, license_key: key, increment_uses_count: d.first ? "true" : "false" }),
    });
    g = await r.json();
    if (!g.success) return json({ ok: false, error: r.status >= 500 ? "down" : "invalid" }, r.status >= 500 ? 502 : 200);
  } catch {
    return json({ ok: false, error: "down" }, 502);
  }

  const p = g.purchase || {};
  if (p.refunded || p.chargebacked || (p.disputed && !p.dispute_won)) return json({ ok: false, error: "refunded" });
  if (p.subscription_ended_at) return json({ ok: false, error: "ended" });
  if (p.subscription_failed_at) return json({ ok: false, error: "payment" });

  const tier = /agency/i.test(String(p.variants || "")) ? "agency" : "pro";
  const seats = SEATS[tier] * Math.max(1, Number(p.quantity) || 1);
  if (d.first && Number(g.uses) > seats) return json({ ok: false, error: "seats" });

  return json({ ok: true, tier, email: mask(p.email), recurrence: p.recurrence || "" });
}

export const onRequest = () => json({ ok: false, error: "method" }, 405);
