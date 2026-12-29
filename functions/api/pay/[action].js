/* /api/pay/<action>: rupee payments through Razorpay. The money logic lives in
   server/razorpay.js; prices come only from server/products.js.
     POST order      create an order for a guide or a services advance
     POST verify     check Checkout's signature, confirm with Razorpay, give the download
     POST webhook    Razorpay's signed events (payments, refunds, subscriptions)
     GET  file?t=    the zip, for a valid download link
     GET  mine       the signed in buyer's purchases and Premortem plan
     POST find       a purchase made without signing in, by payment id + email or phone
     POST subscribe  start Premortem Pro (signed in only)
     POST subverify  check the subscription signature, turn Pro on
     POST cancel     stop Premortem Pro renewing, keep it to the month end */
import { json, sameOrigin, currentUser, limited } from "../../../server/auth.js";
import { PRODUCTS, PREMORTEM, ADVANCE } from "../../../server/products.js";
import { mask } from "../../../server/premortem.js";
import * as R from "../../../server/razorpay.js";

const ROUTES = {
  order: ["POST", order, true],
  verify: ["POST", verify, true],
  webhook: ["POST", webhook, false],
  file: ["GET", file, false],
  mine: ["GET", mine, false],
  find: ["POST", find, true],
  subscribe: ["POST", subscribe, true],
  subverify: ["POST", subverify, true],
  cancel: ["POST", cancel, true],
};

export async function onRequest(ctx) {
  const route = ROUTES[ctx.params.action];
  if (!route) return json({ ok: false, error: "none" }, 404);
  const [method, fn, ownPage] = route;
  if (ctx.request.method !== method) return json({ ok: false, error: "method" }, 405);
  if (ownPage && !sameOrigin(ctx.request)) return json({ ok: false, error: "origin" }, 403);
  if (!R.payReady(ctx.env)) return json({ ok: false, error: "off" }, 503);
  try {
    await R.schema(ctx.env);
    return await fn(ctx);
  } catch {
    return json({ ok: false, error: "down" }, 502);
  }
}

async function body(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

const withCookie = (u) => (u && u.renew ? { "set-cookie": u.renew } : {});

async function order({ request, env }) {
  if (await limited(request, env, "pay", 20)) return json({ ok: false, error: "slow" }, 429);
  const d = await body(request);
  if (!d) return json({ ok: false, error: "bad" }, 400);
  const id = String(d.product || "");
  let amount, name, note = "";
  if (id === "advance") {
    const n = Math.round(Number(d.amount));
    if (!(n >= ADVANCE.min && n <= ADVANCE.max)) return json({ ok: false, error: "amount" }, 400);
    note = String(d.note || "").replace(/\s+/g, " ").trim().slice(0, 200);
    if (note.length < 3) return json({ ok: false, error: "note" }, 400);
    amount = n * 100;
    name = "Services advance";
  } else if (PRODUCTS[id]) {
    amount = PRODUCTS[id].inr * 100;
    name = PRODUCTS[id].name;
  } else {
    return json({ ok: false, error: "product" }, 400);
  }

  const u = await currentUser(request, env);
  const r = await R.rzp(env, "/orders", "POST", {
    amount,
    currency: "INR",
    receipt: `${id.slice(0, 16)}-${Date.now().toString(36)}`,
    notes: { product: id, ...(u ? { user: u.id } : {}), ...(note ? { note } : {}) },
  });
  if (!r.ok || !r.d.id) return json({ ok: false, error: "down" }, 502);
  await env.DB.prepare("INSERT INTO rzp_orders (order_id, product, amount, user_id, email, note, created) VALUES (?, ?, ?, ?, ?, ?, ?)")
    .bind(r.d.id, id, amount, u ? u.id : null, u ? R.low(u.email) : null, note || null, R.now())
    .run();
  return json(
    { ok: true, key: env.RAZORPAY_KEY_ID, order: r.d.id, amount, name, prefill: u ? { name: u.name || "", email: u.email } : {} },
    200,
    withCookie(u)
  );
}

async function verify({ request, env }) {
  const d = await body(request);
  const oid = String((d && d.razorpay_order_id) || "");
  const pid = String((d && d.razorpay_payment_id) || "");
  if (!/^order_[A-Za-z0-9]+$/.test(oid) || !/^pay_[A-Za-z0-9]+$/.test(pid)) return json({ ok: false, error: "bad" }, 400);
  if (!R.same(await R.hmac(env.RAZORPAY_KEY_SECRET, `${oid}|${pid}`), d.razorpay_signature)) return json({ ok: false, error: "signature" }, 400);

  const o = await R.getOrder(env, oid);
  if (!o) return json({ ok: false, error: "none" }, 404);
  let p = (await R.rzp(env, `/payments/${pid}`)).d;
  if (p.order_id !== oid || p.amount !== o.amount || p.currency !== "INR") return json({ ok: false, error: "mismatch" }, 400);
  if (p.status === "authorized") {
    const c = await R.rzp(env, `/payments/${pid}/capture`, "POST", { amount: o.amount, currency: "INR" });
    if (c.ok && c.d.id) p = c.d;
  }
  if (p.status !== "captured") return json({ ok: false, error: "pending" });

  await R.record(env, p, o);
  const u = await currentUser(request, env);
  if (u) await env.DB.prepare("UPDATE purchases SET user_id = ? WHERE payment_id = ? AND user_id IS NULL").bind(u.id, pid).run();
  const out = { ok: true, product: o.product, name: R.productName(o.product), amount: o.amount / 100, payment: pid, saved: !!u };
  if (PRODUCTS[o.product]) {
    out.token = await R.dlToken(env, pid);
    out.own = await R.ownKey(env, pid);
  }
  return json(out, 200, withCookie(u));
}

async function webhook({ request, env }) {
  if (!env.RAZORPAY_WEBHOOK_SECRET) return json({ ok: false, error: "off" }, 503);
  const raw = await request.text();
  if (!R.same(await R.hmac(env.RAZORPAY_WEBHOOK_SECRET, raw), request.headers.get("x-razorpay-signature"))) {
    return json({ ok: false, error: "signature" }, 400);
  }
  let e;
  try {
    e = JSON.parse(raw);
  } catch {
    return json({ ok: false, error: "bad" }, 400);
  }
  const ev = String(e.event || "");
  const pl = e.payload || {};
  const p = pl.payment && pl.payment.entity;
  const s = pl.subscription && pl.subscription.entity;

  if ((ev === "payment.captured" || ev === "order.paid") && p && p.order_id && p.status === "captured") {
    const o = await R.getOrder(env, p.order_id);
    if (o && p.amount === o.amount) await R.record(env, p, o);
  }
  if (ev === "payment.refunded" && p && p.refund_status === "full") {
    await env.DB.prepare("UPDATE purchases SET refunded = 1 WHERE payment_id = ?").bind(p.id).run();
  }
  if (ev.startsWith("subscription.") && s && s.id) {
    const known = await env.DB.prepare("SELECT * FROM rzp_subs WHERE sub_id = ?").bind(s.id).first();
    await R.saveSub(env, s, known);
  }
  return json({ ok: true });
}

const page = (msg, status) =>
  new Response(
    `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>Download</title><body style="font:16px/1.5 system-ui;max-width:34em;margin:4em auto;padding:0 1em"><p>${msg}</p><p><a href="/downloads">Your downloads</a> · <a href="/contact">Write to me</a></p>`,
    { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } }
  );

async function file({ request, env }) {
  const t = new URL(request.url).searchParams.get("t");
  const pid = (await R.readToken(env, t)) || (await R.readOwn(env, t));
  if (!pid) return page("This download link has expired or is not right. Open your downloads page for a fresh one, or write to me with your payment id.", 403);
  const row = await env.DB.prepare("SELECT product, refunded FROM purchases WHERE payment_id = ?").bind(pid).first();
  if (!row || row.refunded || !PRODUCTS[row.product]) return page("This purchase was refunded or could not be found.", 410);
  const f = await R.files(env).getWithMetadata(`file:${PRODUCTS[row.product].file}`, { type: "stream" });
  if (!f || !f.value) return page("The file is not ready on my side. Write to me with your payment id and I will send it within 24 hours.", 503);
  const name = String((f.metadata && f.metadata.name) || `${PRODUCTS[row.product].file}.zip`).replace(/[^\w.-]/g, "-");
  return new Response(f.value, {
    headers: {
      "content-type": "application/zip",
      "content-disposition": `attachment; filename="${name}"`,
      "cache-control": "private, no-store",
      "x-robots-tag": "noindex",
    },
  });
}

async function mine({ request, env }) {
  const u = await currentUser(request, env);
  if (!u) return json({ ok: false, error: "signin" }, 401);
  const rows = await env.DB.prepare(
    "SELECT payment_id, product, amount, created FROM purchases WHERE refunded = 0 AND (user_id = ? OR email = ?) ORDER BY created DESC LIMIT 50"
  )
    .bind(u.id, R.low(u.email))
    .all();
  const items = [];
  for (const r of rows.results || []) {
    items.push({
      product: r.product,
      name: R.productName(r.product),
      amount: r.amount / 100,
      at: r.created,
      payment: r.payment_id,
      token: PRODUCTS[r.product] ? await R.dlToken(env, r.payment_id, 86400) : null,
      own: PRODUCTS[r.product] ? await R.ownKey(env, r.payment_id) : null,
    });
  }
  const sub = await R.latestSub(env, u.email);
  return json(
    {
      ok: true,
      items,
      sub: sub ? { status: sub.status, until: sub.current_end, cancelling: !!sub.cancel_at_end || sub.status === "cancelled", live: R.subLive(sub).ok } : null,
    },
    200,
    withCookie(u)
  );
}

/* Paid without signing in, or on another phone: the payment id from
   Razorpay's receipt plus the email or phone it was paid with gets the
   purchase back. Same answer for "no such payment" and "wrong email". */
async function find({ request, env }) {
  if (await limited(request, env, "payfind", 10)) return json({ ok: false, error: "slow" }, 429);
  const d = await body(request);
  const pid = String((d && d.payment) || "").trim();
  const who = String((d && d.who) || "").trim();
  if (!/^pay_[A-Za-z0-9]{1,40}$/.test(pid) || who.length < 5) return json({ ok: false, error: "nomatch" }, 400);
  const row = await env.DB.prepare("SELECT product, amount, email, contact, refunded, created FROM purchases WHERE payment_id = ?").bind(pid).first();
  const tail = (v) => String(v || "").replace(/\D/g, "").slice(-10);
  const byMail = row && row.email && R.low(who) === row.email;
  const byPhone = row && tail(who).length === 10 && tail(who) === tail(row.contact);
  if (!row || row.refunded || !PRODUCTS[row.product] || !(byMail || byPhone)) return json({ ok: false, error: "nomatch" }, 404);
  const u = await currentUser(request, env);
  if (u) await env.DB.prepare("UPDATE purchases SET user_id = ? WHERE payment_id = ? AND user_id IS NULL").bind(u.id, pid).run();
  return json(
    { ok: true, product: row.product, name: R.productName(row.product), amount: row.amount / 100, at: row.created, payment: pid, own: await R.ownKey(env, pid) },
    200,
    withCookie(u)
  );
}

async function subscribe({ request, env }) {
  if (!env.RAZORPAY_PLAN_PREMORTEM) return json({ ok: false, error: "off" }, 503);
  if (await limited(request, env, "sub", 10)) return json({ ok: false, error: "slow" }, 429);
  const u = await currentUser(request, env);
  if (!u) return json({ ok: false, error: "signin" }, 401);
  const cur = await R.latestSub(env, u.email);
  if (cur && R.subLive(cur).ok) return json({ ok: true, already: true, license: `rzp:${cur.sub_id}`, tier: "pro", email: mask(cur.email) });

  const r = await R.rzp(env, "/subscriptions", "POST", {
    plan_id: env.RAZORPAY_PLAN_PREMORTEM,
    total_count: 120,
    customer_notify: true,
    notes: { email: R.low(u.email), user: u.id, product: "premortem-pro" },
  });
  if (!r.ok || !r.d.id) return json({ ok: false, error: "down" }, 502);
  await R.saveSub(env, r.d, { email: u.email, user_id: u.id });
  return json(
    { ok: true, key: env.RAZORPAY_KEY_ID, subscription: r.d.id, name: PREMORTEM.name, prefill: { name: u.name || "", email: u.email } },
    200,
    withCookie(u)
  );
}

async function subverify({ request, env }) {
  const d = await body(request);
  const pid = String((d && d.razorpay_payment_id) || "");
  const sid = String((d && d.razorpay_subscription_id) || "");
  if (!/^pay_[A-Za-z0-9]+$/.test(pid) || !/^sub_[A-Za-z0-9]+$/.test(sid)) return json({ ok: false, error: "bad" }, 400);
  if (!R.same(await R.hmac(env.RAZORPAY_KEY_SECRET, `${pid}|${sid}`), d.razorpay_signature)) return json({ ok: false, error: "signature" }, 400);

  const known = await env.DB.prepare("SELECT * FROM rzp_subs WHERE sub_id = ?").bind(sid).first();
  if (!known) return json({ ok: false, error: "none" }, 404);
  const s = (await R.rzp(env, `/subscriptions/${sid}`)).d;
  if (s.id === sid) await R.saveSub(env, s, known);
  /* The signature proves the payment went through; Razorpay can take a moment
     to move the plan past "created". The webhook corrects it either way. */
  await env.DB.prepare("UPDATE rzp_subs SET status = 'authenticated', updated = ? WHERE sub_id = ? AND status = 'created'").bind(R.now(), sid).run();
  return json({ ok: true, license: `rzp:${sid}`, tier: "pro", email: mask(known.email) });
}

async function cancel({ request, env }) {
  const u = await currentUser(request, env);
  if (!u) return json({ ok: false, error: "signin" }, 401);
  const row = await R.latestSub(env, u.email);
  if (!row || !R.subLive(row).ok) return json({ ok: false, error: "none" });
  if (row.status === "cancelled" || row.cancel_at_end) return json({ ok: true, until: row.current_end });

  /* At the cycle end if Razorpay allows it; otherwise now, and Pro still runs
     to current_end because subLive keeps a cancelled plan on until then. */
  let r = await R.rzp(env, `/subscriptions/${row.sub_id}/cancel`, "POST", { cancel_at_cycle_end: true });
  if (!r.ok) r = await R.rzp(env, `/subscriptions/${row.sub_id}/cancel`, "POST", { cancel_at_cycle_end: false });
  if (!r.ok) return json({ ok: false, error: "down" }, 502);
  if (r.d.id) await R.saveSub(env, r.d, row);
  await env.DB.prepare("UPDATE rzp_subs SET cancel_at_end = 1, updated = ? WHERE sub_id = ?").bind(R.now(), row.sub_id).run();
  return json({ ok: true, until: r.d.current_end || row.current_end });
}
