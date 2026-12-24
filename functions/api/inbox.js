/* /api/inbox: Deep's own view of messages and signups. GET lists, DELETE clears one. Needs the INBOX_KEY secret. */

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store", "x-robots-tag": "noindex" },
  });

function same(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let x = 0;
  for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return x === 0;
}

async function all(env, prefix) {
  const keys = [];
  let cursor;
  do {
    const r = await env.INBOX.list({ prefix, cursor, limit: 1000 });
    keys.push(...r.keys);
    cursor = r.list_complete ? undefined : r.cursor;
  } while (cursor && keys.length < 5000);
  return keys;
}

function locked(request, env) {
  const got = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!env.INBOX_KEY || !same(got, env.INBOX_KEY)) return json({ ok: false, error: "key" }, 401);
  if (!env.INBOX) return json({ ok: false, error: "store" }, 503);
  return null;
}

export async function onRequestGet({ request, env }) {
  const no = locked(request, env);
  if (no) return no;

  const msgKeys = (await all(env, "msg:")).sort((a, b) => (a.name < b.name ? 1 : -1)).slice(0, 200);
  const messages = (
    await Promise.all(msgKeys.map(async (k) => {
      const v = await env.INBOX.get(k.name);
      return v ? { id: k.name, ...JSON.parse(v) } : null;
    }))
  ).filter(Boolean);

  const subs = (await all(env, "sub:"))
    .map((k) => ({ email: k.name.slice(4), source: k.metadata?.source || "", at: k.metadata?.at || "" }))
    .sort((a, b) => (a.at < b.at ? 1 : -1));

  return json({ ok: true, messages, subs });
}

export async function onRequestDelete({ request, env }) {
  const no = locked(request, env);
  if (no) return no;
  let id = "";
  try {
    id = String((await request.json()).id || "");
  } catch {
    return json({ ok: false, error: "bad" }, 400);
  }
  if (!/^(msg|sub):/.test(id) || id.length > 300) return json({ ok: false, error: "bad" }, 400);
  await env.INBOX.delete(id);
  return json({ ok: true });
}

export const onRequest = () => json({ ok: false, error: "method" }, 405);
