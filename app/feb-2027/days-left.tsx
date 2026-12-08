"use client";

import { useEffect, useState } from "react";

export default function DaysLeft() {
  const [days, setDays] = useState<number | null>(null);
  useEffect(() => {
    setDays(Math.ceil((Date.UTC(2027, 1, 1) - Date.now()) / 86400000));
  }, []);
  if (days === null || days < 0) return <span className="fb-days">1 Feb 2027</span>;
  return (
    <span className="fb-days">
      <b>{days}</b> days to 1 Feb 2027
    </span>
  );
}
