"use client";

import { useState } from "react";

export default function CopyLine({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setDone(true);
      setTimeout(() => setDone(false), 1600);
    } catch {}
  };
  return (
    <button type="button" onClick={copy} className="copy-line mt-4" aria-label={`Copy: ${text}`}>
      <span className="mono copy-line-cmd">
        {text}
      </span>
      <span className="copy-line-k mono" aria-live="polite">{done ? "copied" : "tap to copy"}</span>
    </button>
  );
}
