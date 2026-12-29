/* POST /api/premortem/verify: is this Gumroad license key a live Premortem membership?
   The checks live in server/premortem.js, shared with /api/premortem/claim. */
import { KEY, checkLicense } from "../../../server/premortem.js";
import { currentUser } from "../../../server/auth.js";
import { rzpLicense } from "../../../server/razorpay.js";

const ALLOWED = /^https:\/\/(deepboda\.in|www\.deepboda\.in|[a-z0-9-]+\.deepboda\.pages\.dev)$|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

async function hash(s) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("").slice(0, 20);
}

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get("origin");
  if (origin && !ALLOWED.test(origin)) return json({ ok: false, error: "origin" }, 403);

  let d;
  try {
    d = await request.json();
  } catch {
    return json({ ok: false, error: "bad" }, 400);
  }
  /* Paid with Razorpay: the "key" is rzp:<sub_id>, good only for the signed in
     Google account that paid. Checked before the Gumroad key format. */
  const rawKey = String(d.key || "").trim();
  if (rawKey.startsWith("rzp:")) {
    try {
      return json(await rzpLicense(env, await currentUser(request, env), rawKey.slice(4)));
    } catch {
      return json({ ok: false, error: "down" }, 502);
    }
  }

  const key = rawKey.toUpperCase();
  if (!KEY.test(key)) return json({ ok: false, error: "bad" }, 400);

  if (env.INBOX) {
    const ip = request.headers.get("cf-connecting-ip") || "none";
    const rl = `rl:pm:${await hash(ip + new Date().toISOString().slice(0, 13))}`;
    const n = Number((await env.INBOX.get(rl)) || 0);
    if (n >= 30) return json({ ok: false, error: "slow" }, 429);
    await env.INBOX.put(rl, String(n + 1), { expirationTtl: 3700 });
  }

  const r = await checkLicense(env, key, !!d.first);
  if (!r.ok) return json(r, r.error === "down" ? 502 : 200);
  return json(r);
}

export const onRequest = () => json({ ok: false, error: "method" }, 405);
