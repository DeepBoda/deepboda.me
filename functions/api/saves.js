/* GET /api/saves: every saved app for the signed in user.
   PUT /api/saves { app, body }: replace one app's save. body is the small set of
   browser storage values that app keeps (progress, scores, a license key). */
import { json, sameOrigin, currentUser, publicUser, APPS } from "../../server/auth.js";

const MAX = 100 * 1024;

export async function onRequestGet({ request, env }) {
  const u = await currentUser(request, env);
  if (!u) return json({ ok: false, error: "signin" }, 401);
  const { results } = await env.DB.prepare("SELECT app, body, updated FROM saves WHERE user_id = ?").bind(u.id).all();
  const apps = {};
  for (const r of results || []) {
    try {
      apps[r.app] = { body: JSON.parse(r.body), updated: r.updated };
    } catch {}
  }
  return json({ ok: true, apps, user: publicUser(u) }, 200, u.renew ? { "set-cookie": u.renew } : {});
}

export async function onRequestPut({ request, env }) {
  if (!sameOrigin(request)) return json({ ok: false, error: "origin" }, 403);
  const u = await currentUser(request, env);
  if (!u) return json({ ok: false, error: "signin" }, 401);
  const text = await request.text();
  if (text.length > MAX + 200) return json({ ok: false, error: "big" }, 413);
  let d;
  try {
    d = JSON.parse(text);
  } catch {
    return json({ ok: false, error: "bad" }, 400);
  }
  if (!d || !APPS.includes(d.app) || !d.body || typeof d.body !== "object" || Array.isArray(d.body)) return json({ ok: false, error: "bad" }, 400);
  const clean = {};
  for (const [k, v] of Object.entries(d.body)) {
    if (/^[a-z0-9-]{1,40}$/.test(k) && typeof v === "string") clean[k] = v;
  }
  const body = JSON.stringify(clean);
  if (body.length > MAX) return json({ ok: false, error: "big" }, 413);
  const now = Date.now();
  await env.DB.prepare(
    "INSERT INTO saves (user_id, app, body, updated) VALUES (?, ?, ?, ?) ON CONFLICT(user_id, app) DO UPDATE SET body = excluded.body, updated = excluded.updated"
  )
    .bind(u.id, d.app, body, now)
    .run();
  return json({ ok: true, updated: now });
}

/* sendBeacon on page hide can only POST. */
export const onRequestPost = onRequestPut;
