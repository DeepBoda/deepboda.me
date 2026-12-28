/* Shared by the /api/auth and /api/saves functions. Lives outside /functions so
   it is not a route. Sign in is Google only: the browser gets an ID token from
   Google, we check it here, then keep our own session in an httpOnly cookie. */

export const CLIENT_ID = "259246901972-jqeju2iq7if837i1jbc9j6jh8nqi34tm.apps.googleusercontent.com";
const CERTS = "https://www.googleapis.com/oauth2/v3/certs";
const COOKIE = "__Host-dbs";
const DAY = 86400;
const LIFE = 60 * DAY;

export const APPS = ["learn", "play", "lab", "checkup", "premortem"];

const ALLOWED = /^https:\/\/(deepboda\.in|www\.deepboda\.in|[a-z0-9-]+\.deepboda\.pages\.dev)$|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

export const json = (body, status = 200, headers = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store", ...headers },
  });

/* Writes must come from our own pages. SameSite=Lax already keeps the cookie off
   cross-site posts; this is the second lock. */
export function sameOrigin(request) {
  const o = request.headers.get("origin");
  return !!o && ALLOWED.test(o);
}

const b64u = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
const hex = (buf) => [...new Uint8Array(buf)].map((x) => x.toString(16).padStart(2, "0")).join("");
export const sha = async (s) => hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));

let keys = null;
let keysAt = 0;
async function googleKeys(env, fresh) {
  if (!fresh && keys && Date.now() - keysAt < 3600e3) return keys;
  const r = await fetch(env.GOOGLE_CERTS_URL || CERTS, { cf: { cacheTtl: 3600, cacheEverything: true } });
  if (!r.ok) throw new Error("certs");
  keys = (await r.json()).keys || [];
  keysAt = Date.now();
  return keys;
}

/* The checks Google lists for an ID token: signed by Google, aud is our client,
   iss is Google, not expired. Plus a verified email, since we key nothing on it
   but still show it. */
export async function verifyGoogle(token, env) {
  const parts = String(token || "").split(".");
  if (parts.length !== 3) return null;
  let head, body;
  try {
    head = JSON.parse(new TextDecoder().decode(b64u(parts[0])));
    body = JSON.parse(new TextDecoder().decode(b64u(parts[1])));
  } catch {
    return null;
  }
  if (head.alg !== "RS256" || !head.kid) return null;
  let jwk = (await googleKeys(env)).find((k) => k.kid === head.kid);
  if (!jwk) jwk = (await googleKeys(env, true)).find((k) => k.kid === head.kid);
  if (!jwk) return null;
  const key = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  const ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, b64u(parts[2]), new TextEncoder().encode(parts[0] + "." + parts[1]));
  if (!ok) return null;
  const now = Math.floor(Date.now() / 1000);
  if (body.aud !== (env.GOOGLE_CLIENT_ID || CLIENT_ID)) return null;
  if (body.iss !== "accounts.google.com" && body.iss !== "https://accounts.google.com") return null;
  if (!(body.exp > now) || (body.iat && body.iat > now + 300)) return null;
  if (!body.sub || !body.email || body.email_verified === false || body.email_verified === "false") return null;
  return body;
}

export async function newSession(env, userId) {
  const raw = new Uint8Array(32);
  crypto.getRandomValues(raw);
  const token = btoa(String.fromCharCode(...raw)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const now = Math.floor(Date.now() / 1000);
  await env.DB.prepare("INSERT INTO sessions (hash, user_id, created, expires) VALUES (?, ?, ?, ?)")
    .bind(await sha(token), userId, now, now + LIFE)
    .run();
  return cookie(token, LIFE);
}

export const cookie = (value, maxAge) =>
  `${COOKIE}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;

export const clearCookie = () => cookie("", 0);

function readCookie(request) {
  const m = (request.headers.get("cookie") || "").match(/(?:^|;\s*)__Host-dbs=([A-Za-z0-9_-]{20,})/);
  return m ? m[1] : null;
}

/* The signed in user for this request, or null. Sessions slide: one used in its
   last 30 days gets another 60. */
export async function currentUser(request, env) {
  const token = readCookie(request);
  if (!token || !env.DB) return null;
  const h = await sha(token);
  const row = await env.DB.prepare(
    "SELECT s.expires, u.id, u.email, u.name, u.picture, u.seen FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.hash = ?"
  )
    .bind(h)
    .first();
  const now = Math.floor(Date.now() / 1000);
  if (!row) return null;
  if (row.expires < now) {
    await env.DB.prepare("DELETE FROM sessions WHERE hash = ?").bind(h).run();
    return null;
  }
  const user = { id: row.id, email: row.email, name: row.name, picture: row.picture, hash: h };
  if (row.expires - now < 30 * DAY) {
    await env.DB.prepare("UPDATE sessions SET expires = ? WHERE hash = ?").bind(now + LIFE, h).run();
    user.renew = cookie(token, LIFE);
  }
  if (now - row.seen > DAY) await env.DB.prepare("UPDATE users SET seen = ? WHERE id = ?").bind(now, row.id).run();
  return user;
}

/* Google serves profile photos from several googleusercontent.com hosts (lh3, lh4, lh5 and more). */
export const cleanPicture = (url) => (/^https:\/\/[a-z0-9-]+\.googleusercontent\.com\//.test(url || "") ? String(url).slice(0, 500) : "");

export const publicUser = (u) => ({ name: u.name || "", email: u.email, picture: u.picture || "" });

/* 30 tries an hour per address for anything that can create rows. */
export async function limited(request, env, tag, max = 30) {
  if (!env.INBOX) return false;
  const ip = request.headers.get("cf-connecting-ip") || "none";
  const k = `rl:${tag}:${(await sha(ip + new Date().toISOString().slice(0, 13))).slice(0, 20)}`;
  const n = Number((await env.INBOX.get(k)) || 0);
  if (n >= max) return true;
  await env.INBOX.put(k, String(n + 1), { expirationTtl: 3700 });
  return false;
}
