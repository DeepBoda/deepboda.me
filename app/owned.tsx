"use client";

import Link from "next/link";
import { useEffect, useMemo, useSyncExternalStore } from "react";
import { ownedFor, ownedUrl, pullOwned, type Owned } from "@/lib/owned";

/* Bought it already? These swap the buy button for a download, on this
   browser right away and on any browser once signed in. */

function subscribe(cb: () => void) {
  const onAuth = () => void pullOwned();
  window.addEventListener("owned", cb);
  window.addEventListener("storage", cb);
  window.addEventListener("dbauth", onAuth);
  return () => {
    window.removeEventListener("owned", cb);
    window.removeEventListener("storage", cb);
    window.removeEventListener("dbauth", onAuth);
  };
}
const snap = () => {
  try {
    return localStorage.getItem("owned-v1") || "";
  } catch {
    return "";
  }
};

export function useOwned(id: string) {
  const raw = useSyncExternalStore(subscribe, snap, () => "");
  useEffect(() => {
    pullOwned();
  }, []);
  return useMemo(() => {
    if (!raw) return null;
    try {
      return ownedFor(id, JSON.parse(raw) as Record<string, Owned>);
    } catch {
      return null;
    }
  }, [raw, id]);
}

const day = (t: number) => new Date(t * 1000).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

function Tick() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* The buy row on a guide page. Owners get a download instead. */
export function OwnedGate({ id, children, compact = false }: { id: string; children: React.ReactNode; compact?: boolean }) {
  const own = useOwned(id);
  if (!own) return <>{children}</>;
  const { o, via } = own;
  const dl = (
    <a href={ownedUrl(o)} className="btn-primary" data-ev="download_owned" data-ev-guide={id}>
      {via ? "Download the pack" : "Download the zip"} <span aria-hidden="true">↓</span>
    </a>
  );
  if (compact)
    return (
      <>
        {dl}
        <span className="own-pill">
          <Tick /> You own this
        </span>
      </>
    );
  return (
    <div className="own-box" role="status">
      <span className="own-tick">
        <Tick />
      </span>
      <div className="own-text">
        <p className="own-h">You own this</p>
        <p className="own-sub">
          {via ? `It's inside your ${via}.` : `Bought ${day(o.at)}${o.amount ? `, ₹${o.amount.toLocaleString("en-IN")}` : ""}.`} Download it as often as you like.
        </p>
      </div>
      <div className="own-act">
        {dl}
        <Link href="/downloads" className="link-u t-sm text-[var(--mid)]">
          All your downloads
        </Link>
      </div>
    </div>
  );
}

/* Anything else that should change for owners, like a shop card's price row. */
export function IfOwned({ id, yes, children }: { id: string; yes: React.ReactNode; children: React.ReactNode }) {
  const own = useOwned(id);
  return <>{own ? yes : children}</>;
}

export function OwnedPill({ label = "You own this" }: { label?: string }) {
  return (
    <span className="own-pill">
      <Tick /> {label}
    </span>
  );
}

/* A direct download for owners, nothing for everyone else. */
export function OwnedDownload({ id, className = "btn-primary", children }: { id: string; className?: string; children?: React.ReactNode }) {
  const own = useOwned(id);
  if (!own) return null;
  return (
    <a href={ownedUrl(own.o)} className={className} data-ev="download_owned" data-ev-guide={id}>
      {children ?? <>Download <span aria-hidden="true">↓</span></>}
    </a>
  );
}
