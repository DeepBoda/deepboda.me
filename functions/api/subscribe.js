/* POST /api/subscribe: someone asked to hear about new labs and guides. Kept in KV (INBOX). */

const ALLOWED = /^https:\/\/(deepboda\.in|www\.deepboda\.in|[a-z0-9-]+\.deepboda\.pages\.dev)$|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

const clip = (v, n) => String(v ?? "").replace(/\u0000/g, "").trim().slice(0, n);

async function hash(s) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("").slice(0, 20);
}

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get("origin");
  if (origin && !ALLOWED.test(origin)) return json({ ok: false, error: "origin" }, 403);
  if (!env.INBOX) return json({ ok: false, error: "store" }, 503);

  let d;
  try {
    d = await request.json();
  } catch {
    return json({ ok: false, error: "bad" }, 400);
  }
  if (d.website) return json({ ok: true });

  const email = clip(d.email, 200).toLowerCase();
  if (!EMAIL.test(email)) return json({ ok: false, error: "email" }, 400);

  const key = `sub:${email}`;
  if (await env.INBOX.get(key)) return json({ ok: true, already: true });

  const ip = request.headers.get("cf-connecting-ip") || "none";
  const rl = `rl:sub:${await hash(ip + new Date().toISOString().slice(0, 13))}`;
  const n = Number((await env.INBOX.get(rl)) || 0);
  if (n >= 8) return json({ ok: false, error: "slow" }, 429);
  await env.INBOX.put(rl, String(n + 1), { expirationTtl: 3700 });

  const at = new Date().toISOString();
  const rec = { email, source: clip(d.source, 60), page: clip(d.page, 200), country: request.cf?.country || "", at };
  await env.INBOX.put(key, JSON.stringify(rec), { metadata: { source: rec.source, at } });
  return json({ ok: true });
}

export const onRequest = () => json({ ok: false, error: "method" }, 405);
