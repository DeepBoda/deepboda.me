export const X_URL = "https://x.com/Deep__Boda";

export default function Follow({ className = "", where = "post" }: { className?: string; where?: string }) {
  return (
    <aside className={`layer-card pad follow ${className}`} style={{ ["--tint" as string]: "var(--l3)" }}>
      <div className="min-w-0">
        <p className="eyebrow">More labs like this</p>
        <p className="mt-3 font-semibold tracking-[-0.028em] leading-snug">
          I break something real, then write down what it printed.
        </p>
        <p className="mt-2 t-sm text-[var(--mid)] leading-relaxed max-w-[52ch]">
          New ones go up here first. I post them on X too, or add the RSS feed
          to your reader. No signup.
        </p>
      </div>
      <div className="flex flex-wrap gap-3 shrink-0">
        <a
          href={X_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary"
          data-ev="follow_click"
          data-ev-where={where}
          data-ev-method="x"
        >
          Follow on X
        </a>
        <a href="/writing/rss.xml" className="btn" data-ev="follow_click" data-ev-where={where} data-ev-method="rss">
          RSS
        </a>
      </div>
    </aside>
  );
}
