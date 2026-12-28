/* POST /api/auth/google { credential }: Google's ID token in, our session cookie out. */
import { json, sameOrigin, verifyGoogle, newSession, publicUser, limited } from "../../../server/auth.js";

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ ok: false, error: "origin" }, 403);
  if (!env.DB) return json({ ok: false, error: "down" }, 503);
  if (await limited(request, env, "auth")) return json({ ok: false, error: "slow" }, 429);
  let d;
  try {
    d = await request.json();
  } catch {
    return json({ ok: false, error: "bad" }, 400);
  }
  let g;
  try {
    g = await verifyGoogle(d && d.credential, env);
  } catch {
    return json({ ok: false, error: "down" }, 502);
  }
  if (!g) return json({ ok: false, error: "invalid" }, 401);

  const now = Math.floor(Date.now() / 1000);
  const name = String(g.name || g.given_name || "").slice(0, 120);
  const picture = /^https:\/\/lh3\.googleusercontent\.com\//.test(g.picture || "") ? g.picture.slice(0, 500) : "";
  await env.DB.prepare(
    "INSERT INTO users (id, email, name, picture, created, seen) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET email = excluded.email, name = excluded.name, picture = excluded.picture, seen = excluded.seen"
  )
    .bind(g.sub, g.email.toLowerCase(), name, picture, now, now)
    .run();
  const set = await newSession(env, g.sub);
  return json({ ok: true, user: publicUser({ email: g.email.toLowerCase(), name, picture }) }, 200, { "set-cookie": set });
}
