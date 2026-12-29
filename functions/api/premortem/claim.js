/* POST /api/premortem/claim: a signed in visitor who bought Premortem on Gumroad
   with the same email as their Google account gets their license key back, so
   Pro turns on with nothing to paste. Only ever answers for the signed in email. */
import { json, sameOrigin, currentUser, limited } from "../../../server/auth.js";
import { checkLicense, keysForEmail } from "../../../server/premortem.js";
import { rzpClaim } from "../../../server/razorpay.js";

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ ok: false, error: "origin" }, 403);
  const u = await currentUser(request, env);
  if (!u) return json({ ok: false, error: "signin" }, 401);
  if (await limited(request, env, "claim", 20)) return json({ ok: false, error: "slow" }, 429);

  /* Razorpay first: Gumroad being unset or down must not block a rupee buyer. */
  try {
    const rz = await rzpClaim(env, u.email);
    if (rz) return json(rz);
  } catch {}

  const found = await keysForEmail(env, u.email);
  if (found.error) return json({ ok: false, error: found.error }, found.error === "down" ? 502 : 200);
  if (!found.keys.length) return json({ ok: false, error: "none" });

  let last = "none";
  for (const key of found.keys.slice(0, 5)) {
    const r = await checkLicense(env, key, true);
    if (r.ok) return json({ ok: true, key, tier: r.tier, email: r.email });
    last = r.error;
  }
  return json({ ok: false, error: last });
}

export const onRequest = () => json({ ok: false, error: "method" }, 405);
