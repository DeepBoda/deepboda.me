import Crumbs from "@/app/crumbs";
import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/content";
import { ALL_LESSONS, QUESTION_COUNT, TRACKS } from "@/lib/learn";
import LearnApp from "./learn-app";
import Words from "./words";
import { QuestHero } from "../scene-art";
import Follow from "../follow";

export const metadata: Metadata = {
  title: "Free DevOps courses with quizzes, no signup",
  description: `${TRACKS.length} free DevOps courses from real labs and incidents: Kubernetes, Docker, Nginx, app stores, on call, cloud cost. ${QUESTION_COUNT} quiz questions, XP, badges. No signup.`,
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

/* three honest starting points. Each one is an order through the courses */
const PATHS = [
  {
    mode: "Easy",
    pips: 1,
    who: "Never touched a server",
    note: "Student, fresher, or coming from another field",
    plan: "Flip the tech words at the bottom of this page first, then Docker and Nginx. It is the layer every other course sits on.",
    go: "/learn#containers",
    cta: "Start with containers",
    tint: "--l2",
  },
  {
    mode: "Normal",
    pips: 2,
    who: "I write code, never ran it live",
    note: "Developer, app builder, freelancer",
    plan: "Shipping to the stores if you build apps, otherwise Kubernetes. Then the On call game, to feel the clock.",
    go: "/learn#stores",
    cta: "Start with the stores",
    tint: "--l1",
  },
  {
    mode: "Hard",
    pips: 3,
    who: "I already get paged",
    note: "DevOps, SRE, backend, team lead",
    plan: "On call and SRE, then cloud cost. Most of it is judgement calls, not commands. Then try Break it, fix it.",
    go: "/learn#sre",
    cta: "Start with on call",
    tint: "--l4",
  },
];

const STEPS = [
  {
    n: "01",
    t: "Read what really happened",
    b: "Each lesson is a lab I broke on purpose, or an incident I worked. Real output.",
  },
  {
    n: "02",
    t: "Pass the checkpoint",
    b: "A few questions per lesson. Wrong answers tell you why.",
  },
  {
    n: "03",
    t: "Beat the clock",
    b: "Boss fights: the On call game and Break it, fix it.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Free DevOps courses by Deep Boda",
  itemListElement: TRACKS.map((t, i) => ({
    "@type": "ListItem",
    position: i + 1,
    item: {
      "@type": "Course",
      name: t.title,
      description: t.blurb,
      url: `${SITE.url}/learn#${t.id}`,
      isAccessibleForFree: true,
      inLanguage: "en",
      educationalLevel: "Beginner to advanced",
      teaches: t.outcome,
      provider: { "@type": "Person", name: SITE.name, url: SITE.url },
      hasPart: t.lessons.map((l) => ({ "@type": "CreativeWork", url: `${SITE.url}/writing/${l.slug}` })),
    },
  })),
};

export default function Learn() {
  return (
    <main id="top">
      <Crumbs name="Learn" path="/learn" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="page-head pb-10 lr-title" style={{ ["--tint" as string]: "var(--l3)" }}>
        <div className="wrap lr-title-grid">
          <div className="min-w-0">
            <p className="lr-press mono reveal">
              <span className="lr-press-dot" aria-hidden="true" />
              Free · no signup · {TRACKS.length} worlds
            </p>
            <h1 className="lr-h1 mt-5 reveal">
              Level up on the stuff that <span className="lr-h1-hl">actually breaks.</span>
            </h1>
            <p className="lede mt-6 max-w-[54ch] reveal">
              Free DevOps courses made from real labs and real incidents.{" "}
              {ALL_LESSONS.length} lessons, {QUESTION_COUNT} checkpoint questions, XP, streaks and
              a trophy shelf. Start as an Intern. Finish as a Platform lead.
            </p>
            <p className="mt-7 reveal">
              <a href="#containers" className="btn-primary">
                Start the first course <span aria-hidden="true">&rarr;</span>
              </a>
            </p>
            <ol className="lr-loop mt-8 reveal" aria-label="How it works">
              {STEPS.map((st) => (
                <li key={st.n}>
                  <span className="lr-loop-n mono">{st.n}</span>
                  <span>
                    <b>{st.t}</b>
                    <span className="lr-loop-b">{st.b}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <div className="lr-title-art reveal-slow">
            <QuestHero />
          </div>
        </div>
      </section>

      <section className="wrap pb-12 md:pb-16" aria-labelledby="paths-h">
        <h2 id="paths-h" className="lr-sel-h">Choose your difficulty</h2>
        <ul className="lr-modes mt-5">
          {PATHS.map((p) => (
            <li key={p.who} style={{ ["--tint" as string]: `var(${p.tint})` }}>
              <a href={p.go} className="lr-mode">
                <span className="lr-mode-top">
                  <span className="lr-mode-name mono">{p.mode}</span>
                  <span className="lr-mode-pips" role="img" aria-label={`${p.pips} of 3`}>
                    {[1, 2, 3].map((k) => <i key={k} data-on={k <= p.pips ? "1" : "0"} />)}
                  </span>
                </span>
                <span className="lr-mode-who">{p.who}</span>
                <span className="lr-mode-note mono">{p.note}</span>
                <span className="lr-mode-plan">{p.plan}</span>
                <span className="lr-mode-go">
                  {p.cta}
                  <span aria-hidden="true">&rarr;</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap pb-10 md:pb-14">
        <LearnApp />
      </section>

      <section id="words" className="wrap pb-12 md:pb-16 lr-words" aria-labelledby="words-h">
        <p className="eyebrow">Before you start, or instead</p>
        <h2 id="words-h" className="h2 mt-4 max-w-[20ch]">Tech words, said plainly.</h2>
        <p className="lede mt-5 max-w-[58ch]">
          The sixteen words people throw around in every meeting about your
          app. Tap one to flip it. No textbook definitions, just what it means.
        </p>
        <div className="mt-8">
          <Words />
        </div>
        <Follow className="mt-12" where="learn" />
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
