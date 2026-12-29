/* Razorpay for deepboda.in: one-time orders (guides, services advances), a
   monthly subscription (Premortem Pro), signed webhooks, and download links.
   Lives outside /functions so it is not a route.

   Cloudflare secrets, never in the repo:
     RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET   API keys from the Razorpay dashboard
     RAZORPAY_WEBHOOK_SECRET                the secret typed when adding the webhook
     RAZORPAY_PLAN_PREMORTEM                plan_... for Premortem Pro, monthly
   Bindings: DB (D1, tables made here on first use), INBOX (KV, rate limits),
   FILES (KV with the paid zips as file:<name>, falls back to INBOX). */
import { PRODUCTS } from "./products.js";
import { mask } from "./premortem.js";

const API = "https://api.razorpay.com/v1";
const enc = new TextEncoder();
const DAY = 86400;

export const now = () => Math.floor(Date.now() / 1000);
export const low = (e) => String(e || "").trim().toLowerCase().slice(0, 200);
export const payReady = (env) => !!(env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET && env.DB && env.INBOX);
export const files = (env) => env.FILES || env.INBOX;

export async function rzp(env, path, method = "GET", body) {
  const r = await fetch((env.RAZORPAY_API || API) + path, {
    method,
    headers: {
      authorization: "Basic " + btoa(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`),
      ...(body ? { "content-type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  let d = null;
  try {
    d = await r.json();
  } catch {}
  return { ok: r.ok, status: r.status, d: d || {} };
}

export async function hmac(secret, msg) {
  const k = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const s = await crypto.subtle.sign("HMAC", k, enc.encode(msg));
  return [...new Uint8Array(s)].map((x) => x.toString(16).padStart(2, "0")).join("");
}

/* Compares without stopping at the first wrong character. */
export function same(a, b) {
  a = String(a || "");
  b = String(b || "");
  if (!a.length || a.length !== b.length) return false;
  let x = 0;
  for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return x === 0;
}

let made = false;
export async function schema(env) {
  if (made) return;
  await env.DB.batch([
    env.DB.prepare(
      "CREATE TABLE IF NOT EXISTS rzp_orders (order_id TEXT PRIMARY KEY, product TEXT NOT NULL, amount INTEGER NOT NULL, user_id TEXT, email TEXT, note TEXT, created INTEGER NOT NULL)"
    ),
    env.DB.prepare(
      "CREATE TABLE IF NOT EXISTS purchases (payment_id TEXT PRIMARY KEY, order_id TEXT NOT NULL, product TEXT NOT NULL, amount INTEGER NOT NULL, email TEXT, contact TEXT, user_id TEXT, created INTEGER NOT NULL, refunded INTEGER NOT NULL DEFAULT 0)"
    ),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS purchases_email ON purchases (email)"),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS purchases_user ON purchases (user_id)"),
    env.DB.prepare(
      "CREATE TABLE IF NOT EXISTS rzp_subs (sub_id TEXT PRIMARY KEY, email TEXT NOT NULL, user_id TEXT, status TEXT NOT NULL, current_end INTEGER, cancel_at_end INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL, updated INTEGER NOT NULL)"
    ),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS rzp_subs_email ON rzp_subs (email)"),
  ]);
  made = true;
}

export const getOrder = (env, id) => env.DB.prepare("SELECT * FROM rzp_orders WHERE order_id = ?").bind(id).first();

/* A captured payment for one of our orders. Safe to call twice (browser and webhook). */
export async function record(env, pay, order) {
  await env.DB.prepare(
    "INSERT OR IGNORE INTO purchases (payment_id, order_id, product, amount, email, contact, user_id, created) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
  )
    .bind(pay.id, order.order_id, order.product, pay.amount, low(pay.email || order.email) || null, String(pay.contact || "").slice(0, 20) || null, order.user_id || null, now())
    .run();
}

/* Download links carry their own proof, so making one writes nothing:
   pay_xxx.<expiry>.<first 32 hex of an HMAC>. The file route checks the
   purchase in D1 again, so a refund stops old links too. */
export async function dlToken(env, paymentId, life = 7 * DAY) {
  const exp = now() + life;
  const sig = (await hmac(env.RAZORPAY_KEY_SECRET, `dl|${paymentId}|${exp}`)).slice(0, 32);
  return `${paymentId}.${exp}.${sig}`;
}

export async function readToken(env, t) {
  const m = /^(pay_[A-Za-z0-9]{1,40})\.(\d{10})\.([a-f0-9]{32})$/.exec(String(t || ""));
  if (!m || Number(m[2]) < now()) return null;
  const sig = (await hmac(env.RAZORPAY_KEY_SECRET, `dl|${m[1]}|${m[2]}`)).slice(0, 32);
  return same(sig, m[3]) ? m[1] : null;
}

/* The key a buyer's browser keeps for good: pay_xxx.own.<32 hex>. It proves
   the purchase and works as a download link until a refund, so the guide page
   can say "you own this" even when nobody is signed in. */
export async function ownKey(env, paymentId) {
  return `${paymentId}.own.${(await hmac(env.RAZORPAY_KEY_SECRET, `own|${paymentId}`)).slice(0, 32)}`;
}

export async function readOwn(env, k) {
  const m = /^(pay_[A-Za-z0-9]{1,40})\.own\.([a-f0-9]{32})$/.exec(String(k || ""));
  if (!m) return null;
  const sig = (await hmac(env.RAZORPAY_KEY_SECRET, `own|${m[1]}`)).slice(0, 32);
  return same(sig, m[2]) ? m[1] : null;
}

/* Subscriptions: Pro stays on while Razorpay says active (or retrying a failed
   charge), and after a cancel until the paid month ends. */
export function subLive(row) {
  if (!row) return { ok: false, error: "invalid" };
  const t = now();
  const paidUp = !row.current_end || row.current_end > t;
  if (["active", "authenticated", "pending"].includes(row.status)) return paidUp || !row.cancel_at_end ? { ok: true } : { ok: false, error: "ended" };
  if (row.status === "cancelled" && row.current_end && row.current_end > t) return { ok: true };
  if (row.status === "halted") return { ok: false, error: "payment" };
  if (row.status === "created") return { ok: false, error: "invalid" };
  return { ok: false, error: "ended" };
}

export async function saveSub(env, s, known) {
  const email = low((s.notes && s.notes.email) || (known && known.email));
  if (!s.id || !email) return;
  const user = (s.notes && s.notes.user) || (known && known.user_id) || null;
  await env.DB.prepare(
    `INSERT INTO rzp_subs (sub_id, email, user_id, status, current_end, created, updated) VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(sub_id) DO UPDATE SET status = excluded.status, current_end = COALESCE(excluded.current_end, rzp_subs.current_end), updated = excluded.updated`
  )
    .bind(s.id, email, user, String(s.status || "created"), s.current_end || null, now(), now())
    .run();
}

export const latestSub = (env, email) =>
  env.DB.prepare("SELECT * FROM rzp_subs WHERE email = ? AND status != 'created' ORDER BY updated DESC LIMIT 1").bind(low(email)).first();

/* Premortem: a Razorpay "key" is rzp:<sub_id>, checked against the signed in
   Google account. Signed out means off; signing in again turns it back on. */
export async function rzpLicense(env, user, subId) {
  if (!/^sub_[A-Za-z0-9]{1,40}$/.test(subId) || !env.DB) return { ok: false, error: "invalid" };
  if (!user) return { ok: false, error: "signin" };
  await schema(env);
  const row = await env.DB.prepare("SELECT * FROM rzp_subs WHERE sub_id = ? AND email = ?").bind(subId, low(user.email)).first();
  const l = subLive(row);
  return l.ok ? { ok: true, tier: "pro", email: mask(row.email), recurrence: "monthly" } : l;
}

export async function rzpClaim(env, email) {
  if (!env.DB) return null;
  await schema(env);
  const row = await latestSub(env, email);
  return row && subLive(row).ok ? { ok: true, key: `rzp:${row.sub_id}`, tier: "pro", email: mask(row.email) } : null;
}

export const productName = (id) => (PRODUCTS[id] ? PRODUCTS[id].name : id === "advance" ? "Services advance" : id);
