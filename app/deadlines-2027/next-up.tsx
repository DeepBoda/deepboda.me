"use client";

import { useEffect, useState } from "react";
import { DEADLINES, stamp } from "@/lib/deadlines-2027";

/* The nearest date that hasn't passed, worked out in the visitor's browser,
   so the page never goes stale between builds. */
export default function NextUp() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(t);
  }, []);

  const upcoming = DEADLINES.filter((d) => now === null || Date.parse(d.date + "T23:59:59Z") >= now);
  const d = upcoming[0];
  if (!d) return <p className="dl-next">All of 2027 has passed. The 2028 list is next.</p>;
  const days = now === null ? null : Math.max(0, Math.ceil((Date.parse(d.date + "T00:00:00Z") - now) / 864e5));

  return (
    <a href={`#${d.id}`} className="dl-next">
      <span className="dl-next-n mono" aria-hidden={days === null}>
        {days === null ? "--" : days}
      </span>
      <span className="dl-next-t">
        <span className="t-xs mono text-[var(--faint)]">{days === 1 ? "day" : "days"} until the next one · {stamp(d)}</span>
        <span className="font-semibold">{d.tag}: {d.title}</span>
      </span>
    </a>
  );
}
