import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/content";
import { ALL_LESSONS, QUESTION_COUNT, TRACKS } from "@/lib/learn";
import LearnApp from "./learn-app";

export const metadata: Metadata = {
  title: "Free DevOps courses, broken on purpose",
  description: `${TRACKS.length} free courses, ${ALL_LESSONS.length} lessons and ${QUESTION_COUNT} checkpoint questions on Kubernetes, Docker, Nginx, app store releases, SRE and cloud cost. Every answer comes from a real lab or a real incident. XP, levels, badges, no signup.`,
  alternates: { canonical: `${SITE.url}/learn` },
  openGraph: {
    title: "Free DevOps courses, broken on purpose",
    description: "Read what the lab or the incident actually printed, pass the checkpoint, level up. No signup.",
    url: `${SITE.url}/learn`,
    images: ["/og/learn.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free DevOps courses, broken on purpose",
    images: ["/og/learn.png"],
  },
};

const STEPS = [
  {
    n: "01",
    t: "Read what really happened",
    b: "Every lesson is a post from a lab where I broke something on purpose, or from a production incident I worked. Real output, no made-up examples.",
  },
  {
    n: "02",
    t: "Pass the checkpoint",
    b: "A few questions per lesson, each one answered by something in the post. Wrong answers show you why.",
  },
  {
    n: "03",
    t: "Practise under a clock",
    b: "The On call game and Break it, fix it put the same failures in front of you with the timer running.",
  },
];

export default function Learn() {
  return (
    <main id="top">
      <section
        className="wrap page-head pb-8 grid-bg glow"
        style={{ ["--tint" as string]: "var(--l3)" }}
      >
        <p className="eyebrow reveal">Learn</p>
        <h1 className="h2 mt-4 max-w-[19ch] reveal">
          Free DevOps courses, built from real labs and real incidents.
        </h1>
        <p className="lede mt-5 max-w-[60ch] reveal">
          {TRACKS.length} courses, {ALL_LESSONS.length} lessons, {QUESTION_COUNT} checkpoint
          questions. Kubernetes, Docker and Nginx, shipping apps to the stores,
          on call, and cloud cost. Earn XP, level up from Intern to Platform
          lead, collect badges. No signup, no email.
        </p>
        <ol className="lr-steps mt-9 reveal">
          {STEPS.map((s) => (
            <li key={s.n}>
              <span className="mono t-xs text-[var(--faint)]">{s.n}</span>
              <p className="font-semibold mt-1">{s.t}</p>
              <p className="t-sm text-[var(--soft)] mt-1.5 leading-relaxed">{s.b}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="wrap pb-10 md:pb-14">
        <LearnApp />
      </section>

      <section className="wrap pb-4 page-end">
        <div className="band grid-bg rounded-2xl pad-lg overflow-hidden">
          <p className="eyebrow" style={{ color: "var(--accent)" }}>
            Past the courses
          </p>
          <h2 className="h2 mt-4 max-w-[20ch]">
            Need this done in your product, not just learned?
          </h2>
          <p className="mt-5 max-w-[56ch] text-[var(--soft)] leading-relaxed">
            Everything in these courses is the kind of thing I fix for teams. If
            one of them is happening to you right now, send me the details. If
            you are hiring someone who already knows all of this, that is me
            too.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/services#brief" className="btn-primary">
              Brief me on a project
            </Link>
            <Link href="/hire" className="btn">
              Hire me full time
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
