"use client";

import { useEffect, useState } from "react";

type Msg = {
  id: string;
  kind: string;
  name: string;
  email: string;
  topic: string;
  subject: string;
  message: string;
  page: string;
  country: string;
  at: string;
};
type Sub = { email: string; source: string; at: string };

const when = (s: string) =>
  s ? new Date(s).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }) : "";

export default function InboxApp() {
  const [key, setKey] = useState("");
  const [data, setData] = useState<{ messages: Msg[]; subs: Sub[] } | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  async function load(k: string) {
    setBusy(true);
    setErr("");
    try {
      const r = await fetch("/api/inbox", { headers: { authorization: `Bearer ${k}` }, cache: "no-store" });
      const j = await r.json();
      if (!r.ok || !j.ok) throw new Error(j.error === "key" ? "Wrong key." : `Error ${r.status}`);
      localStorage.setItem("db-inbox-key", k);
      setData({ messages: j.messages, subs: j.subs });
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not load.");
      setData(null);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    const k = localStorage.getItem("db-inbox-key") || "";
    if (k) {
      setKey(k);
      load(k);
    }
  }, []);

  if (!data) {
    return (
      <form
        className="su-form max-w-[520px]"
        onSubmit={(e) => {
          e.preventDefault();
          load(key.trim());
        }}
      >
        <label className="sr-only" htmlFor="ib-key">Key</label>
        <input id="ib-key" className="br-input" type="password" value={key} onChange={(e) => setKey(e.target.value)} placeholder="Inbox key" autoComplete="current-password" />
        <button className="btn-primary" disabled={busy || !key.trim()}>{busy ? "Opening" : "Open"}</button>
        {err ? <p className="fm-err w-full" role="alert">{err}</p> : null}
      </form>
    );
  }

  const drop = async (id: string, label: string) => {
    if (!window.confirm(`Remove ${label}? This can't be undone.`)) return;
    const r = await fetch("/api/inbox", {
      method: "DELETE",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (r.ok) {
      setData((d) => d && {
        messages: d.messages.filter((m) => m.id !== id),
        subs: d.subs.filter((s) => `sub:${s.email}` !== id),
      });
    } else setErr(`Could not remove (${r.status}).`);
  };

  const copyAll = async () => {
    await navigator.clipboard.writeText(data.subs.map((s) => s.email).join(", "));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="ib">
      <div className="ib-bar">
        <span className="mono t-sm">{data.messages.length} messages · {data.subs.length} signups{err ? ` · ${err}` : ""}</span>
        <span className="flex gap-2">
          <button className="btn" onClick={() => load(key)} disabled={busy}>{busy ? "Loading" : "Refresh"}</button>
          <button className="btn" onClick={() => { localStorage.removeItem("db-inbox-key"); setData(null); setKey(""); }}>Lock</button>
        </span>
      </div>

      <h2 className="h3 mt-10">Messages</h2>
      {data.messages.length === 0 ? <p className="mt-3 text-[var(--soft)]">Nothing yet.</p> : null}
      <ul className="ib-list">
        {data.messages.map((m) => (
          <li key={m.id} className="ib-item">
            <div className="ib-head">
              <span className="font-semibold">{m.name || m.email}</span>
              <span className="t-xs text-[var(--faint)] mono">{when(m.at)} · {m.country || "?"} · {m.kind}</span>
            </div>
            <p className="t-sm text-[var(--soft)] mt-1">{m.topic}{m.subject ? ` · ${m.subject}` : ""} · from {m.page || "?"}</p>
            <p className="mt-3 whitespace-pre-wrap leading-relaxed">{m.message}</p>
            <a
              className="btn-primary mt-4"
              href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject || m.topic || "your message"}`)}&body=${encodeURIComponent(`Hi ${m.name || ""},\n\n\n\n> ${m.message.split("\n").join("\n> ")}`)}`}
            >
              Reply to {m.email}
            </a>
            <button className="btn mt-4 ml-2" onClick={() => drop(m.id, "this message")}>Done, remove</button>
          </li>
        ))}
      </ul>

      <div className="ib-bar mt-12">
        <h2 className="h3">Signups</h2>
        <button className="btn" onClick={copyAll} disabled={!data.subs.length}>{copied ? "Copied" : "Copy all emails"}</button>
      </div>
      <ul className="ib-subs">
        {data.subs.map((s) => (
          <li key={s.email} className="ib-sub">
            <span className="break-all">{s.email}</span>
            <span className="t-xs text-[var(--faint)] mono">{s.source} · {when(s.at)}</span>
            <button className="link-u t-xs" onClick={() => drop(`sub:${s.email}`, s.email)}>Remove</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
