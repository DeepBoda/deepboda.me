import { STORE } from "@/lib/shop";

export const SUBSCRIBE = `${STORE}/subscribe`;

/* The email list lives on Gumroad: it has the bot check and the one-click leave. */
export default function Follow({ className = "", where = "post" }: { className?: string; where?: string }) {
  return (
    <aside className={`layer-card pad follow ${className}`} style={{ ["--tint" as string]: "var(--l3)" }}>
      <div className="min-w-0">
        <p className="eyebrow">A new lab every week</p>
        <p className="mt-3 font-semibold tracking-[-0.028em] leading-snug">
          I break something real, then write down what it printed.
        </p>
        <p className="mt-2 t-sm text-[var(--mid)] leading-relaxed max-w-[52ch]">
          Get the next one by email. One mail when it is out, nothing else.
          Leave with one click.
        </p>
      </div>
      <a
        href={SUBSCRIBE}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-primary shrink-0"
        data-ev="subscribe_click"
        data-ev-where={where}
      >
        Get the next lab
      </a>
    </aside>
  );
}
