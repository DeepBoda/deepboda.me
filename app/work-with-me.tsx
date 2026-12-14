import Link from "next/link";
import { SITE } from "@/lib/content";
import {
  DoodleCloud,
  DoodlePhone,
  DoodleSaas,
  DoodleApi,
  DoodleAi,
  DoodleAudit,
} from "./doodles";

/* What a client can hire me for. Every proof line is a fact from the CV, the
   services page or the repo scan, nothing rounded up. */
const SERVICES = [
  {
    k: "DevOps and cloud",
    t: "AWS set up properly, or cleaned up.",
    b: "Docker, CI/CD, monitoring, backups you have actually restored. Kubernetes only if you really need it. A messy account comes back to you with notes.",
    proof: "EKS at millions of requests a day",
    tint: "var(--l3)",
    art: DoodleCloud,
  },
  {
    k: "Mobile apps",
    t: "Flutter, one codebase, both stores.",
    b: "Android and iOS together. Firebase, push, payments, and the store side people forget: signing, review, the rejection mail.",
    proof: "37 Flutter apps",
    tint: "var(--l1)",
    art: DoodlePhone,
  },
  {
    k: "Web apps and SaaS",
    t: "From signup to the paid plan.",
    b: "Next.js and React in front, Node.js or NestJS behind, login and roles, Razorpay payments, an admin dashboard, and the hosting it runs on.",
    proof: "Anonymous India: app, API, web, admin",
    tint: "var(--l5)",
    art: DoodleSaas,
  },
  {
    k: "Backend and APIs",
    t: "APIs that hold up when the table grows.",
    b: "REST and realtime over Socket.io, queues and cron jobs off the request path, Redis, Postgres or MySQL, auth and rate limits from day one.",
    proof: "Node.js for 4.5 years",
    tint: "var(--l4)",
    art: DoodleApi,
  },
  {
    k: "AI features",
    t: "AI inside your product, not a demo.",
    b: "I have shipped the OpenAI API in two products: search that understands a plain sentence, and reading a card from a photo. Prompts, cost per call, and what happens when the model is wrong.",
    proof: "OpenAI in 2 shipped products",
    tint: "var(--l2)",
    art: DoodleAi,
  },
  {
    k: "Audit and consulting",
    t: "One week, a written report.",
    b: "What will break, what your cloud bill is paying for, and what to fix first. You keep the document whether you hire me after or not.",
    proof: "Fixed fee, fixed week",
    tint: "var(--l6)",
    art: DoodleAudit,
  },
];

export default function WorkWithMe() {
  return (
    <section id="work-with-me" className="section svc-sec" aria-labelledby="wwm-h">
      <div className="wrap">
        <p className="eyebrow reveal">Work with me</p>
        <h2 id="wwm-h" className="h2 mt-4 max-w-[19ch] reveal">
          Need something <span className="svc-scribble">built</span>, fixed or kept running?
        </h2>
        <p className="lede mt-5 max-w-[60ch] reveal">
          I take on projects too. The person who writes your app is the same
          person who deploys it, and the same one who picks up the phone when it
          breaks. No handoff between a build team and an ops team.
        </p>

        <ul className="svc-grid mt-10">
          {SERVICES.map((s, i) => {
            const Art = s.art;
            return (
              <li key={s.k} className="reveal">
                <div
                  className="svc-card"
                  style={{ ["--tint" as string]: s.tint, ["--tilt" as string]: `${[-1.2, 0.8, -0.6, 1.1, -0.9, 0.7][i]}deg` }}
                >
                <div className="svc-art">
                  <span className="svc-tape" aria-hidden="true" />
                  <Art />
                </div>
                <p className="svc-k mt-5">
                  <span className="mono t-xs text-[var(--faint)]">{String(i + 1).padStart(2, "0")}</span>
                  {s.k}
                </p>
                <h3 className="h4 mt-2">{s.t}</h3>
                <p className="mt-2.5 t-body text-[var(--mid)] leading-relaxed">{s.b}</p>
                <p className="svc-proof mt-auto pt-5">
                  <span className="mono t-xs">{s.proof}</span>
                </p>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="svc-cta mt-10 reveal">
          <div className="min-w-0">
            <p className="h4">Tell me what you want built, or what keeps breaking.</p>
            <p className="mt-2 t-body text-[var(--soft)] max-w-[56ch]">
              Fixed scope and price for a build, monthly for running it, or one
              week for an audit. If it is not something I should take, I will say
              so on the first call.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/services#brief" className="btn-primary">
              Brief me in a minute
            </Link>
            <a href="/services?for=agency#brief" className="btn">
              Agency or freelancer?
            </a>
            <a
              href={`mailto:${SITE.email}?subject=${encodeURIComponent("Project enquiry")}`}
              className="btn"
            >
              Email me
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
