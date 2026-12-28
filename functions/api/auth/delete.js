/* POST /api/auth/delete: remove the account, every session and every save. */
import { json, sameOrigin, currentUser, clearCookie } from "../../../server/auth.js";

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ ok: false, error: "origin" }, 403);
  const u = await currentUser(request, env);
  if (!u) return json({ ok: false, error: "signin" }, 401);
  await env.DB.batch([
    env.DB.prepare("DELETE FROM saves WHERE user_id = ?").bind(u.id),
    env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(u.id),
    env.DB.prepare("DELETE FROM users WHERE id = ?").bind(u.id),
  ]);
  return json({ ok: true }, 200, { "set-cookie": clearCookie() });
}
