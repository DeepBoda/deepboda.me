import { PRINCIPLES } from "@/lib/content";
import { RoughNum } from "./doodles";

/**
 * Six lines of what I actually believe about running production. Every one of
 * them cost something to learn, and every one is argued properly somewhere in
 * the writing.
 */
export default function Principles() {
  return (
    <section id="principles" className="band grid-bg section">
      <div className="wrap">
        <p className="eyebrow reveal">What I believe</p>
        <h2 className="h2 mt-4 max-w-[18ch] reveal">
          Six rules I did not have on day one.
        </h2>
        <p className="lede mt-5 max-w-[54ch] reveal">
          Each of these replaced something I used to think. The ones that
          sound obvious are the ones that cost the most.
        </p>

        <ol className="mt-14 grid md:grid-cols-2 gap-x-12 gap-y-9">
          {PRINCIPLES.map((p, i) => (
            <li key={p.rule} className="reveal flex gap-5">
              <span className="shrink-0" style={{ ["--tint" as string]: `var(${p.tint})` }}>
                <RoughNum n={i + 1} tilt={[-8, 6, -4, 9, -6, 4][i]} />
              </span>
              <div className="min-w-0">
                <p className="h4 font-semibold tracking-[-0.028em] leading-snug">
                  {p.rule}
                </p>
                <p className="mt-2.5 t-body text-[var(--soft)] leading-relaxed max-w-[44ch]">
                  {p.why}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
