/* Sign in with Google for deepboda.in, plus progress sync.
   Nothing here is needed to use the site. People sign in only to keep what they
   already did (lessons, scores, the checkup, a Premortem key) on every device.
   The apps keep writing to localStorage as before; this file watches a short
   list of keys and mirrors them to /api/saves for signed in visitors.
   Google's script loads only when a sign in card or prompt is about to show. */
(function () {
  "use strict";
  if (window.dbAuth) return;

  var CID = "259246901972-jqeju2iq7if837i1jbc9j6jh8nqi34tm.apps.googleusercontent.com";
  var WATCH = {
    "learn-v1": "learn",
    "oncall-best": "play",
    "opslab-best": "lab",
    "checkup-v1": "checkup",
    "premortem-license": "premortem",
    "premortem-brand": "premortem",
    "premortem-projects-v1": "premortem",
    "premortem-answers": "premortem"
  };
  var NAMES = { learn: "Lessons", play: "On-call game", lab: "Ops lab", checkup: "Checkup", premortem: "Premortem" };
  var COPY = {
    learn: ["Keep your XP and streak", "Sign in and your lessons, XP and streak follow you to any phone or laptop."],
    play: ["Keep your best score", "Sign in and your best on-call score is saved on every device."],
    lab: ["Keep your lab times", "Sign in and your best fix times are saved on every device."],
    checkup: ["Keep your checkup", "Sign in and your answers stay saved, so you can come back and finish."],
    premortem: ["Keep your Pro key and fixes", "Sign in once and Pro unlocks on any device, with your fix marks. Bought on Gumroad with this email? Pro turns on by itself. Your code never leaves this browser."],
    any: ["Save your progress", "Lessons, game scores, the checkup and Premortem, saved on every device. Free, one tap."]
  };
  var PAGE = (function (p) {
    if (/^\/premortem/.test(p)) return "premortem";
    if (/^\/play\/lab/.test(p)) return "lab";
    if (/^\/play/.test(p)) return "play";
    if (/^\/learn/.test(p)) return "learn";
    if (/^\/checkup/.test(p)) return "checkup";
    return "";
  })(location.pathname);

  var ls;
  try { ls = window.localStorage; ls.getItem("x"); } catch (e) { return; }
  var rawSet = Storage.prototype.setItem;
  var rawRemove = Storage.prototype.removeItem;
  var applying = false;
  var get = function (k) { try { return ls.getItem(k); } catch (e) { return null; } };
  var put = function (k, v) { try { v === null ? rawRemove.call(ls, k) : rawSet.call(ls, k, v); } catch (e) {} };
  var readJ = function (k, d) { try { var v = JSON.parse(get(k)); return v == null ? d : v; } catch (e) { return d; } };
  var user = readJ("dba-user", null);
  var mt = readJ("dba-mt", {});
  var timers = {};

  function emit() {
    try { window.dispatchEvent(new CustomEvent("dbauth", { detail: user })); } catch (e) {}
  }
  function track(name, params) {
    try { if (window.gtag) window.gtag("event", name, params || {}); } catch (e) {}
  }

  /* ---------- watch the apps' own writes ---------- */
  Storage.prototype.setItem = function (k, v) {
    rawSet.call(this, k, v);
    if (this === ls && !applying && WATCH[k]) changed(WATCH[k], k, String(v));
  };
  Storage.prototype.removeItem = function (k) {
    rawRemove.call(this, k);
    if (this === ls && !applying && WATCH[k]) changed(WATCH[k], k, null);
  };

  function changed(app, k, v) {
    if (user) {
      mt[app] = Date.now();
      put("dba-mt", JSON.stringify(mt));
      clearTimeout(timers[app]);
      timers[app] = setTimeout(function () { push(app); }, 1500);
      return;
    }
    if (v === null) return;
    if (k === "premortem-answers" || k === "premortem-brand") return;
    if (k === "checkup-v1") { try { if (!JSON.parse(v).show) return; } catch (e) { return; } }
    setTimeout(function () { nudge(app); }, 1400);
  }

  function local(app) {
    var o = {};
    for (var k in WATCH) if (WATCH[k] === app) { var v = get(k); if (v !== null) o[k] = v; }
    return o;
  }

  function api(method, path, body) {
    return fetch(path, {
      method: method,
      credentials: "same-origin",
      keepalive: method !== "GET" && body ? JSON.stringify(body).length < 60000 : false,
      headers: body ? { "content-type": "application/json" } : {},
      body: body ? JSON.stringify(body) : undefined
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) { d.status = r.status; return d; });
    });
  }

  function push(app) {
    if (!user) return Promise.resolve();
    return api("PUT", "/api/saves", { app: app, body: local(app) }).then(function (d) {
      if (d.status === 401) signedOut();
    }).catch(function () {});
  }

  /* ---------- merge: never lose progress made on either side ---------- */
  var uniq = function (a, b) { var s = {}; (a || []).concat(b || []).forEach(function (x) { s[x] = 1; }); return Object.keys(s); };
  var MERGE = {
    "learn-v1": function (a, b) {
      a = JSON.parse(a); b = JSON.parse(b);
      return JSON.stringify({ read: uniq(a.read, b.read), correct: uniq(a.correct, b.correct), days: uniq(a.days, b.days).sort().slice(-60) });
    },
    "oncall-best": function (a, b) { return String(Math.max(Number(a) || 0, Number(b) || 0)); },
    "opslab-best": function (a, b) {
      a = JSON.parse(a); b = JSON.parse(b);
      var o = {};
      uniq(Object.keys(a), Object.keys(b)).forEach(function (id) {
        var x = a[id], y = b[id];
        o[id] = !x ? y : !y ? x : (y.f < x.f || (y.f === x.f && y.t < x.t)) ? y : x;
      });
      return JSON.stringify(o);
    },
    "premortem-projects-v1": function (a, b) {
      a = JSON.parse(a); b = JSON.parse(b);
      var o = {};
      var at = function (p) { return p && p.hist && p.hist.length ? p.hist[p.hist.length - 1].at || 0 : 0; };
      uniq(Object.keys(a), Object.keys(b)).forEach(function (n) { o[n] = at(b[n]) > at(a[n]) ? b[n] : a[n] || b[n]; });
      return JSON.stringify(o);
    }
  };

  function merge(app, srv, updated) {
    var mine = local(app), out = {}, newer = (mt[app] || 0) > (updated || 0);
    for (var k in WATCH) {
      if (WATCH[k] !== app) continue;
      var s = srv[k], l = mine[k], v;
      if (s == null) v = l;
      else if (l == null) v = s;
      else if (s === l) v = s;
      else if (MERGE[k]) { try { v = MERGE[k](s, l); } catch (e) { v = newer ? l : s; } }
      else v = newer ? l : s;
      if (v != null) out[k] = v;
    }
    return out;
  }

  var same = function (a, b) {
    var ka = Object.keys(a), kb = Object.keys(b);
    return ka.length === kb.length && ka.every(function (k) { return a[k] === b[k]; });
  };

  function sync(fromSignIn) {
    return api("GET", "/api/saves").then(function (d) {
      if (d.status === 401) return signedOut();
      if (!d.ok) return;
      if (d.user && JSON.stringify(d.user) !== JSON.stringify(user)) signedIn(d.user);
      var apps = d.apps || {}, reload = false, pushes = [];
      Object.keys(NAMES).forEach(function (app) {
        var srv = (apps[app] && apps[app].body) || {};
        var mine = local(app);
        var out = merge(app, srv, apps[app] && apps[app].updated);
        if (!same(out, mine)) {
          applying = true;
          for (var k in WATCH) if (WATCH[k] === app) put(k, out[k] == null ? null : out[k]);
          applying = false;
          if (app === PAGE || (PAGE === "learn" && (app === "play" || app === "lab"))) reload = true;
        }
        if (!same(out, srv)) pushes.push(app);
      });
      return Promise.all(pushes.map(push)).then(function () {
        try { sessionStorage.setItem("dba-synced", "1"); } catch (e) {}
        if (!reload) { try { window.dispatchEvent(new Event("dbsynced")); } catch (e) {} }
        if (reload) {
          var once = false;
          try { once = sessionStorage.getItem("dba-reloaded") === location.pathname; sessionStorage.setItem("dba-reloaded", location.pathname); } catch (e) {}
          if (!once) { toast(fromSignIn ? "Signed in. Loading your saved progress." : "Loading your saved progress."); setTimeout(function () { location.reload(); }, 900); }
        } else if (fromSignIn) toast("Signed in. Your progress is saved.");
      });
    }).catch(function () {});
  }

  /* ---------- session ---------- */
  function signedIn(u) {
    user = u;
    put("dba-user", JSON.stringify(u));
    put("dba-was", "1");
    emit();
  }
  function signedOut() {
    user = null;
    put("dba-user", null);
    emit();
  }

  function onCredential(resp) {
    var c = card && card.querySelector(".dba-msg");
    if (c) c.textContent = "Signing you in";
    api("POST", "/api/auth/google", { credential: resp && resp.credential }).then(function (d) {
      if (!d.ok || !d.user) {
        if (c) c.textContent = d.error === "slow" ? "Too many tries. Wait a few minutes." : "That did not work. Try again.";
        track("signin_fail", { why: d.error || "x" });
        return;
      }
      signedIn(d.user);
      closeCard();
      track("signin", { page: PAGE || "site" });
      sync(true);
    }).catch(function () { if (c) c.textContent = "No connection. Try again."; });
  }

  var gisState = 0, gisWait = [];
  function gis(cb) {
    if (gisState === 2) return cb();
    gisWait.push(cb);
    if (gisState === 1) return;
    gisState = 1;
    var s = document.createElement("script");
    s.src = "https://accounts.google.com/gsi/client";
    s.async = true;
    s.onload = function () {
      try {
        window.google.accounts.id.initialize({
          client_id: CID,
          callback: onCredential,
          auto_select: true,
          cancel_on_tap_outside: true,
          context: "signin",
          ux_mode: "popup",
          itp_support: true
        });
        gisState = 2;
        gisWait.splice(0).forEach(function (f) { f(); });
      } catch (e) { gisState = 0; }
    };
    s.onerror = function () {
      gisState = 0;
      var m = card && card.querySelector(".dba-msg");
      if (m) m.textContent = "Google sign in is blocked here. A content blocker may be stopping it.";
    };
    document.head.appendChild(s);
  }

  /* ---------- UI ---------- */
  var css = "" +
    ".dba-card{position:fixed;z-index:95;right:16px;bottom:16px;width:min(360px,calc(100vw - 32px));box-sizing:border-box;padding:18px 18px 14px;border-radius:18px;" +
    "background:var(--bg,#fff);color:var(--ink,#141414);border:1px solid var(--hair,rgba(0,0,0,.14));box-shadow:0 22px 60px -18px rgba(0,0,0,.45);font:inherit;line-height:1.45;" +
    "animation:dba-in .28s cubic-bezier(.2,.8,.2,1)}" +
    ".dba-card.dba-top{bottom:auto;top:76px}" +
    "@keyframes dba-in{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}" +
    "@media (prefers-reduced-motion:reduce){.dba-card{animation:none}}" +
    ".dba-card h2{margin:0 34px 6px 0;font-size:1.06rem;font-weight:650;letter-spacing:-.01em}" +
    ".dba-card p{margin:0 0 12px;font-size:.9rem;opacity:.82}" +
    ".dba-card .dba-k{margin:0 0 6px;font-size:.72rem;letter-spacing:.08em;text-transform:uppercase;opacity:.6}" +
    ".dba-card .dba-small{margin:10px 0 0;font-size:.76rem;opacity:.62}" +
    ".dba-card .dba-small a{color:inherit}" +
    ".dba-card .dba-msg{min-height:1em;margin:8px 0 0;font-size:.8rem;opacity:.8}" +
    ".dba-x{position:absolute;z-index:2;top:8px;right:8px;width:40px;height:40px;border:0;border-radius:50%;background:transparent;color:inherit;font-size:22px;line-height:1;cursor:pointer}" +
    ".dba-x:hover{background:var(--hair,rgba(0,0,0,.08))}" +
    ".dba-g{min-height:44px;display:flex;color-scheme:light}" +
    ".dba-me{display:flex;gap:12px;align-items:center;margin:0 34px 12px 0}" +
    ".dba-me img,.dba-me span{width:44px;height:44px;border-radius:50%;flex:none;object-fit:cover;display:grid;place-items:center;background:var(--hair,#eee);font-weight:700}" +
    ".dba-me b{display:block;font-size:1rem}.dba-me i{display:block;font-style:normal;font-size:.82rem;opacity:.7;word-break:break-all}" +
    ".dba-list{margin:0 0 12px;padding:0;list-style:none;font-size:.86rem}.dba-list li{display:flex;justify-content:space-between;padding:6px 0;border-top:1px solid var(--hair,rgba(0,0,0,.1))}" +
    ".dba-row{display:flex;gap:8px;flex-wrap:wrap}" +
    ".dba-btn{min-height:44px;padding:0 16px;border-radius:999px;border:1px solid var(--hair,rgba(0,0,0,.2));background:transparent;color:inherit;font:inherit;font-size:.88rem;cursor:pointer}" +
    ".dba-btn:hover{background:var(--hair,rgba(0,0,0,.06))}" +
    ".dba-btn.dba-red{color:#c0392b}" +
    ".dba-toast{position:fixed;z-index:96;left:50%;bottom:20px;transform:translateX(-50%);max-width:calc(100vw - 32px);padding:10px 16px;border-radius:999px;background:var(--ink,#141414);color:var(--bg,#fff);font:inherit;font-size:.88rem;box-shadow:0 12px 30px -10px rgba(0,0,0,.4)}";
  var styled = false;
  function style() {
    if (styled) return;
    styled = true;
    var s = document.createElement("style");
    s.textContent = css;
    document.head.appendChild(s);
  }

  var card = null;
  function closeCard() {
    if (!card) return;
    card.remove();
    card = null;
    document.removeEventListener("keydown", esc);
  }
  function esc(e) { if (e.key === "Escape") closeCard(); }
  /* the account card and a card opened from the nav close on a click outside;
     the card that asks after a win stays until closed */
  document.addEventListener("pointerdown", function (e) {
    if (!card || !card.classList.contains("dba-top") || card.contains(e.target)) return;
    if (e.target.closest && e.target.closest('[aria-label^="Your account"],[aria-label^="Sign in"],#acctBtn')) return;
    closeCard();
  }, true);

  function el(html) {
    style();
    closeCard();
    var d = document.createElement("aside");
    d.className = "dba-card";
    d.setAttribute("role", "dialog");
    d.setAttribute("aria-modal", "false");
    d.setAttribute("aria-labelledby", "dba-t");
    d.innerHTML = '<button type="button" class="dba-x" aria-label="Close">\u00d7</button>' + html;
    d.querySelector(".dba-x").addEventListener("click", function () { dismiss(); });
    document.body.appendChild(d);
    document.addEventListener("keydown", esc);
    card = d;
    return d;
  }

  var dismissApp = "";
  function dismiss() {
    if (dismissApp) {
      var n = readJ("dba-nag", {});
      n.no = (n.no || 0) + 1;
      n.noAt = Date.now();
      put("dba-nag", JSON.stringify(n));
      track("signin_card_close", { app: dismissApp });
    }
    dismissApp = "";
    closeCard();
  }

  var esc2 = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var dark = function () {
    var a = document.documentElement.getAttribute("data-theme");
    return a ? a === "dark" : window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  };

  function signInCard(app, fromNav) {
    var c = COPY[app] || COPY.any;
    var d = el(
      '<p class="dba-k">Free, one tap</p>' +
      '<h2 id="dba-t">' + esc2(c[0]) + "</h2>" +
      "<p>" + esc2(c[1]) + "</p>" +
      '<div class="dba-g"></div>' +
      '<p class="dba-msg" role="status"></p>' +
      '<p class="dba-small">Google shares your name, email and photo. Nothing else. <a href="/privacy/#account">Privacy</a></p>'
    );
    if (fromNav) d.classList.add("dba-top");
    gis(function () {
      if (!card) return;
      var box = card.querySelector(".dba-g");
      var w = Math.min(320, box.clientWidth || 300);
      window.google.accounts.id.renderButton(box, { type: "standard", theme: dark() ? "filled_black" : "outline", size: "large", text: "continue_with", shape: "pill", logo_alignment: "left", width: w });
    });
    track("signin_card", { app: app || "any" });
  }

  function accountCard() {
    var pic = user.picture
      ? '<img src="' + esc2(user.picture) + '" alt="" referrerpolicy="no-referrer">'
      : "<span>" + esc2((user.name || user.email || "?").slice(0, 1).toUpperCase()) + "</span>";
    var rows = Object.keys(NAMES).map(function (a) {
      var has = Object.keys(local(a)).length > 0;
      return "<li><span>" + NAMES[a] + "</span><span>" + (has ? "Saved" : "Nothing yet") + "</span></li>";
    }).join("");
    var d = el(
      '<div class="dba-me">' + pic + '<div><b id="dba-t">' + esc2(user.name || "Signed in") + "</b><i>" + esc2(user.email || "") + "</i></div></div>" +
      '<ul class="dba-list">' + rows + "</ul>" +
      '<div class="dba-row"><button type="button" class="dba-btn" data-a="out">Sign out</button><button type="button" class="dba-btn dba-red" data-a="del">Delete my account</button></div>' +
      '<p class="dba-msg" role="status"></p>'
    );
    d.classList.add("dba-top");
    var im = d.querySelector(".dba-me img");
    if (im) im.addEventListener("error", function () {
      var sp = document.createElement("span");
      sp.textContent = (user && (user.name || user.email) || "?").slice(0, 1).toUpperCase();
      im.replaceWith(sp);
    });
    d.querySelector('[data-a="out"]').addEventListener("click", function () {
      api("POST", "/api/auth/logout", {}).finally(function () {
        try { window.google && window.google.accounts.id.disableAutoSelect(); } catch (e) {}
        put("dba-was", null);
        signedOut();
        closeCard();
        toast("Signed out. Your progress stays on this device too.");
        track("signout");
      });
    });
    d.querySelector('[data-a="del"]').addEventListener("click", function () {
      if (!window.confirm("Delete your account and everything saved to it? Progress on this device stays.")) return;
      api("POST", "/api/auth/delete", {}).then(function (r) {
        if (!r.ok && r.status !== 401) { d.querySelector(".dba-msg").textContent = "That did not work. Try again."; return; }
        try { window.google && window.google.accounts.id.disableAutoSelect(); } catch (e) {}
        put("dba-was", null);
        put("dba-mt", null);
        signedOut();
        closeCard();
        toast("Account deleted.");
        track("account_delete");
      });
    });
  }

  var toastT = 0;
  function toast(msg) {
    style();
    var t = document.querySelector(".dba-toast");
    if (!t) { t = document.createElement("div"); t.className = "dba-toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg;
    clearTimeout(toastT);
    toastT = setTimeout(function () { t.remove(); }, 3200);
  }

  /* After someone gets something worth keeping, ask once. Not again for that
     app for 4 days, and after three closes, not for 30 days. */
  var nudged = false;
  function nudge(app) {
    if (user || nudged || card) return;
    if (document.querySelector(".ofr-card")) return;
    var n = readJ("dba-nag", {}), now = Date.now();
    if (n.no >= 3 && now - (n.noAt || 0) < 30 * 864e5) return;
    if (n.noAt && now - n.noAt < 864e5) return;
    if (n[app] && now - n[app] < 4 * 864e5) return;
    n[app] = now;
    put("dba-nag", JSON.stringify(n));
    nudged = true;
    dismissApp = app;
    signInCard(app, false);
  }

  /* Signed in: fill empty name and email boxes in our forms when one gets focus. */
  document.addEventListener("focusin", function (e) {
    if (!user) return;
    var f = e.target && e.target.form;
    if (!f || f.dataset.dbaFilled) return;
    f.dataset.dbaFilled = "1";
    var em = f.querySelector('input[name="email"]'), nm = f.querySelector('input[name="name"]');
    if (em && !em.value && user.email) em.value = user.email;
    if (nm && !nm.value && user.name) nm.value = user.name;
  });

  window.dbAuth = {
    user: function () { return user; },
    open: function () { if (card && card.classList.contains("dba-top")) return closeCard(); dismissApp = ""; user ? accountCard() : signInCard(PAGE || "any", true); },
    signIn: function (app) { dismissApp = ""; signInCard(app || PAGE || "any", true); },
    close: closeCard
  };

  /* ---------- start ---------- */
  function start() {
    emit();
    if (user) {
      var done = false;
      try { done = sessionStorage.getItem("dba-synced") === "1"; } catch (e) {}
      if (!done || PAGE) sync(false);
    } else if (PAGE && get("dba-was") === "1") {
      /* signed in here before and the session ran out: let Google offer the one tap card */
      gis(function () { try { window.google.accounts.id.prompt(); } catch (e) {} });
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
