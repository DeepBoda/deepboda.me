/* GET /api/auth/me: who is signed in, or user: null. */
import { json, currentUser, publicUser } from "../../../server/auth.js";

export async function onRequestGet({ request, env }) {
  const u = await currentUser(request, env);
  return json({ ok: true, user: u ? publicUser(u) : null }, 200, u && u.renew ? { "set-cookie": u.renew } : {});
}
