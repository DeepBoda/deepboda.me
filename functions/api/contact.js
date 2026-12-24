/* POST /api/contact: a message from any form on the site, kept in KV (INBOX). */

const ALLOWED = /^https:\/\/(deepboda\.in|www\.deepboda\.in|[a-z0-9-]+\.deepboda\.pages\.dev)$|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

const clip = (v, n) => String(v ?? "").replace(/\u0000/g, "").trim().slice(0, n);

async function hash(s) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("").slice(0, 20);
}

/* 6 sends per hour per address is plenty for a person and useless for a script */
async function tooMany(env, request, kind, limit) {
  const ip = request.headers.get("cf-connecting-ip") || "none";
  const key = `rl:${kind}:${await hash(ip + new Date().toISOString().slice(0, 13))}`;
  const n = Number((await env.INBOX.get(key)) || 0);
  if (n >= limit) return true;
  await env.INBOX.put(key, String(n + 1), { expirationTtl: 3700 });
  return false;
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

  /* bots fill the hidden field, or send faster than anyone can type */
  if (d.website) return json({ ok: true });
  const started = Number(d.t || 0);
  if (started && Date.now() - started < 2500) return json({ ok: true });

  const email = clip(d.email, 200).toLowerCase();
  const message = clip(d.message, 6000);
  if (!EMAIL.test(email)) return json({ ok: false, error: "email" }, 400);
  if (message.length < 4) return json({ ok: false, error: "message" }, 400);
  if (await tooMany(env, request, "msg", 6)) return json({ ok: false, error: "slow" }, 429);

  const at = new Date().toISOString();
  const rec = {
    kind: clip(d.kind, 30) || "message",
    name: clip(d.name, 120),
    email,
    topic: clip(d.topic, 80),
    subject: clip(d.subject, 200),
    message,
    page: clip(d.page, 200),
    country: request.cf?.country || "",
    at,
  };
  const id = `msg:${at}:${crypto.randomUUID().slice(0, 8)}`;
  await env.INBOX.put(id, JSON.stringify(rec), {
    metadata: { kind: rec.kind, email, topic: rec.topic, at },
  });
  return json({ ok: true });
}

export const onRequest = () => json({ ok: false, error: "method" }, 405);
