"use client";

import { useEffect, useState } from "react";

type User = { name: string; email: string; picture: string } | null;
type DbAuth = { user: () => User; open: () => void };

/* The nav's account button. public/auth/auth.js does the work (Google sign in,
   the account card, sync); this only shows who is signed in and opens it. */
export default function AccountButton() {
  const [user, setUser] = useState<User>(null);
  const [ready, setReady] = useState(false);
  const [bad, setBad] = useState("");

  useEffect(() => {
    const read = () => {
      const a = (window as unknown as { dbAuth?: DbAuth }).dbAuth;
      setUser(a ? a.user() : null);
      setReady(true);
    };
    read();
    window.addEventListener("dbauth", read);
    return () => window.removeEventListener("dbauth", read);
  }, []);

  const label = user ? `Your account: ${user.name || user.email}` : "Sign in to save your progress";

  return (
    <button
      type="button"
      onClick={() => (window as unknown as { dbAuth?: DbAuth }).dbAuth?.open()}
      aria-label={label}
      title={user ? "Your account" : "Sign in"}
      className="nav-search"
      data-ready={ready ? "" : undefined}
    >
      {user && user.picture && bad !== user.picture ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={user.picture} alt="" width={26} height={26} referrerPolicy="no-referrer" onError={() => setBad(user.picture)} style={{ borderRadius: "50%" }} />
      ) : (
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
        </svg>
      )}
    </button>
  );
}
