"use client";

import { useEffect, useState } from "react";

const KEY = "geo-c";

/* "" until known. ?inr=1 forces India, for someone paying with an Indian UPI
   or card from abroad or behind a VPN. */
export function useCountry(): string {
  const [c, setC] = useState("");
  useEffect(() => {
    let v = "";
    try {
      if (new URL(window.location.href).searchParams.get("inr") === "1") sessionStorage.setItem(KEY, "IN");
      v = sessionStorage.getItem(KEY) || "";
    } catch {}
    if (v) return setC(v);
    fetch("/api/geo")
      .then((r) => r.json())
      .then((d) => {
        const x = String(d.country || "XX");
        try {
          sessionStorage.setItem(KEY, x);
        } catch {}
        setC(x);
      })
      .catch(() => setC("XX"));
  }, []);
  return c;
}

/* India sees the rupee checkout, everyone else the dollar one. The page is
   built with the dollar version, so nothing breaks if the lookup fails. */
export default function GeoSwap({ india, world }: { india: React.ReactNode; world: React.ReactNode }) {
  return <>{useCountry() === "IN" ? india : world}</>;
}
