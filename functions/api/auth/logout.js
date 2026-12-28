/* POST /api/auth/logout: end this session only. */
import { json, sameOrigin, currentUser, clearCookie } from "../../../server/auth.js";

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ ok: false, error: "origin" }, 403);
  const u = await currentUser(request, env);
  if (u) await env.DB.prepare("DELETE FROM sessions WHERE hash = ?").bind(u.hash).run();
  return json({ ok: true }, 200, { "set-cookie": clearCookie() });
}
