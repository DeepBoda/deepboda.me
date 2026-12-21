import Crumbs from "@/app/crumbs";
import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/content";

export const metadata: Metadata = {
  title: "Senior DevOps engineer: 4.5 years, year by year",
  description:
    "Four and a half years at one company. Started in DevOps, built the backends, then owned releases and the platform as a senior. What I owned each year.",
  alternates: { canonical: `${SITE.url}/experience` },
  openGraph: {
    title: "Experience: DevOps to the whole stack",
    url: `${SITE.url}/experience`,
    images: ["/og/experience.png"],
  },
};

const PHASES = [
  {
    year: "2022",
    tint: "--l1",
    title: "Joined on the DevOps side",
    scope: "AWS, Docker, CI/CD, first on-call",
    body: "Servers, pipelines and deploys for client platforms. Containerised the services, built the first pipelines and took the pager.",
    stack: ["AWS EC2", "Docker", "Jenkins", "Nginx", "PM2", "CloudWatch"],
  },
  {
    year: "2023",
    tint: "--l2",
    title: "Started building the backends too",
    scope: "Node.js, Express, schema design",
    body: "The services I was deploying, I started writing as well. Client platforms, REST APIs and schema design. Knowing both sides made the deploys simpler and the outages shorter.",
    stack: ["Node.js", "Express", "MySQL", "PostgreSQL", "REST"],
  },
  {
    year: "2024",
    tint: "--l3",
    title: "Kubernetes and real scale",
    scope: "EKS, ECS, Terraform, ArgoCD",
    body: "Designed and ran the EKS environment behind a platform serving millions of requests a day. Split another product into ECS services so one hot workload could not take the rest down. Everything moved into Terraform.",
    stack: ["Kubernetes (EKS)", "AWS ECS", "Terraform", "ArgoCD", "Helm", "Redis", "Elasticsearch"],
  },
  {
    year: "2025",
    tint: "--l5",
    title: "Release engineering across three stores",
    scope: "iOS, Android, macOS",
    body: "Set up and ran the store accounts from first enrolment: team roles, app records, bundle IDs, signing certificates, API keys for automated upload, and the review submissions after. Tag a commit, get a build in front of testers.",
    stack: ["Xcode Cloud", "App Store Connect", "Google Play Console", "notarytool", "Fastlane-style CI"],
  },
  {
    year: "2026",
    tint: "--l4",
    title: "Senior DevOps and Full-Stack Engineer",
    scope: "Sole or lead infra engineer across the portfolio",
    body: "Owning infrastructure across every client platform and company product at once, and lead backend on most of them. Alongside it, building and running Anonymous India, which is entirely mine.",
    stack: ["Socket.io", "NestJS", "Next.js", "React", "Flutter", "Prisma"],
  },
];

const OWNED = [
  {
    t: "Infrastructure and platform",
    tint: "--l3",
    items: [
      "Designed and ran EKS clusters for high traffic consumer platforms, including cluster design, node groups, autoscaling and rollout strategy.",
      "Ran ECS microservices for a platform with 100,000+ users, split into separate task definitions so one service scaling could not exhaust shared capacity.",
      "Terraform for most of it, even the things we swore we would only do once.",
      "Query latency and sustained load across PostgreSQL, MySQL, Redis and Elasticsearch. Caching strategy, replication and query tuning.",
      "Linux estate: Nginx reverse proxy, SSL termination, load balancing, log rotation, hardening and remote execution.",
    ],
  },
  {
    t: "CI/CD and automation",
    tint: "--l2",
    items: [
      "Delivery pipelines across Jenkins, ArgoCD, CircleCI and AWS CodeBuild or CodePipeline, matched to how each project is hosted rather than forced into one standard.",
      "Cut rollback from a manual scramble to a single reverted commit by moving Kubernetes delivery to GitOps with ArgoCD.",
      "Every change is a commit, so a rollback is a git revert and not a late night.",
    ],
  },
  {
    t: "Mobile and realtime",
    tint: "--l5",
    items: [
      "Flutter across a large portfolio of apps, on a consistent toolchain: GetX for state, Dio for the API layer, and Firebase for auth, push and crash reporting.",
      "Socket.io on both ends. Server side for live prices, leaderboards and notifications, and socket_io_client in the apps consuming them.",
      "Push delivery end to end: Firebase Cloud Messaging, local notifications, permission handling and the token lifecycle that quietly breaks when nobody owns it.",
      "Media pipelines behind the apps: Multer uploads, Sharp resizing, S3 storage and CloudFront delivery, so a content-heavy screen still loads on a bad connection.",
    ],
  },
  {
    t: "Release engineering",
    tint: "--l1",
    items: [
      "Android release cycles end to end through Google Play Console: signing, versioning, staged rollout and store compliance.",
      "iOS releases through App Store Connect, with Xcode Cloud handling automated builds and TestFlight distribution.",
      "macOS release builds: universal binaries for both Apple Silicon and Intel, Developer ID signing, notarisation and stapling.",
    ],
  },
  {
    t: "Backend and full-stack delivery",
    tint: "--l4",
    items: [
      "Backend development across the portfolio: Node.js, Express and NestJS services, REST APIs, WebSocket and Socket.io services, and schema design across PostgreSQL, MySQL and MongoDB.",
      "Architecture across all three shapes: monolithic where it fit, microservices where a workload needed to scale alone, and event-driven with SQS, Lambda and Redis pub/sub for anything that did not belong on the request path.",
      "AI features in shipped products, not demos: prompt-based search over a catalogue via the OpenAI API, and card recognition that turns a photographed business card into a contact.",
      "Next.js and React front ends too, so one request can go from the spec to the screen without changing hands.",
      "Security as part of the build rather than a later pass: JWT auth, bcrypt, Helmet, per-route rate limiting and role based access, applied consistently across the portfolio rather than per project.",
      "Client delivery directly, not through a layer. Urgent releases and production fixes outside business hours, often in languages and codebases I did not write.",
    ],
  },
];

const SKILLS: [string, string[]][] = [
  ["Cloud", ["AWS", "Azure", "EC2", "EKS", "ECS", "ECR", "RDS", "S3", "CloudFront", "Lambda", "SNS", "SES", "SQS", "IAM", "CloudWatch"]],
  ["Containers and orchestration", ["Docker", "Docker Compose", "Kubernetes", "Helm", "ArgoCD", "HPA", "Cluster Autoscaler"]],
  ["Infrastructure as code", ["Terraform", "Nginx", "PM2", "systemd", "Bash"]],
  ["CI/CD", ["Jenkins", "ArgoCD", "CircleCI", "AWS CodeBuild", "CodePipeline", "Azure Pipelines", "GitHub Actions", "Xcode Cloud"]],
  ["Backend", ["Node.js", "Express", "NestJS", "Fastify", "TypeScript", "REST", "WebSockets", "Socket.io"]],
  ["Data and ORMs", ["MySQL", "PostgreSQL", "MongoDB", "Redis", "Elasticsearch", "Sequelize", "TypeORM", "Prisma", "Mongoose"]],
  ["Queues and async", ["Amazon SQS", "AWS Lambda", "Redis pub/sub", "node-cron", "Scheduled workers"]],
  ["Media pipeline", ["Multer", "Sharp", "S3", "CloudFront", "Image resizing"]],
  ["Front end", ["Next.js", "React", "TypeScript", "Tailwind"]],
  ["Mobile", ["Flutter", "Dart", "GetX", "Dio", "Firebase Messaging", "Local notifications", "socket_io_client"]],
  ["AI in production", ["OpenAI API", "Prompt-based search", "Image and card recognition"]],
  ["Security", ["JWT", "bcrypt", "Helmet", "Rate limiting", "RBAC", "IAM policy", "Secrets management"]],
  ["Observability", ["Prometheus", "Grafana", "CloudWatch"]],
  ["Firebase", ["Auth", "Cloud Messaging", "Storage", "Crashlytics", "Analytics", "App Check"]],
  ["Integrations", ["Stripe", "Razorpay", "PayPal", "Msg91", "Twilio", "Nodemailer", "RevenueCat"]],
  ["Release", ["App Store Connect", "Google Play Console", "TestFlight", "notarytool", "Code signing"]],
];

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url: `${SITE.url}/experience`,
  "@id": `${SITE.url}/experience#page`,
  name: "Deep Boda, experience",
  mainEntity: { "@type": "Person", "@id": `${SITE.url}/#person`, name: SITE.name, url: SITE.url, jobTitle: SITE.role },
};

export default function Experience() {
  return (
    <main id="top">
      <Crumbs name="Experience" path="/experience" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {/* ---------- header ---------- */}
      <section
        className="wrap page-head pb-9 grid-bg glow"
        style={{ ["--tint" as string]: "var(--l2)" }}
      >
        <p className="eyebrow reveal">Experience</p>
        <h1 className="h2 mt-4 max-w-[20ch] reveal">
          One company, four years and seven months, and every layer of it.
        </h1>
        <p className="lede mt-5 max-w-[60ch] reveal">
          I joined on the DevOps side, picked up the backends on top of it, and
          left running the infrastructure for the entire portfolio. At a services company that
          progression is not a promotion path, it is what happens when you are
          the person who says yes to the thing nobody owns.
        </p>

        <div className="mt-9 flex flex-wrap gap-3 reveal">
          <a href={SITE.cv} download className="btn">
            Download CV
            <span aria-hidden="true" className="mono t-xs text-[var(--faint)]">
              PDF
            </span>
          </a>
          <Link href="/hire" className="btn-primary">
            Availability and rates
          </Link>
        </div>
      </section>

      {/* ---------- the role ---------- */}
      <section className="wrap pb-4">
        <div className="card pad-lg reveal">
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h2 className="h3-lg font-semibold tracking-[-0.032em]">
              Senior DevOps Engineer
            </h2>
            <span className="mono text-[var(--faint)]">
              Feb 2022 to Aug 2026
            </span>
          </div>
          <p className="mt-2 text-[var(--soft)]">
            TST Technology, Ahmedabad, India
          </p>
          <p className="mt-5 text-[var(--mid)] leading-relaxed max-w-[66ch]">
            A services company, which is the detail that explains the rest of
            this page. There was no platform team to hand things to and no
            single product to specialise in. Every client platform and every
            company product ran through the same infrastructure, and for most of
            those years I was the person it ran through.
          </p>
        </div>
      </section>

      {/* ---------- progression ---------- */}
      <section className="wrap pb-4">
        <ol className="space-y-4">
          {PHASES.map((p, i) => (
            <li
              key={p.year}
              className="layer-card reveal pad"
              style={{ ["--tint" as string]: `var(${p.tint})` }}
            >
              <span aria-hidden="true" className="ghost-n">
                {p.year.slice(2)}
              </span>
              <div className="grid lg:grid-cols-[7.5rem_1fr] gap-4 lg:gap-8">
                <div>
                  <p
                    className="mono t-md font-medium"
                    style={{ color: "color-mix(in oklab, var(--tint) 70%, var(--ink))" }}
                  >
                    {p.year}
                  </p>
                  <p className="mono t-xs text-[var(--faint)] mt-1">
                    {i === 0 ? "start" : i === PHASES.length - 1 ? "now" : `year ${i + 1}`}
                  </p>
                </div>

                <div className="min-w-0">
                  <h3 className="h4 font-semibold tracking-[-0.028em] leading-snug">
                    {p.title}
                  </h3>
                  <p className="mono t-sm text-[var(--soft)] mt-1.5">
                    {p.scope}
                  </p>
                  <p className="mt-4 text-[var(--mid)] leading-relaxed max-w-[62ch]">
                    {p.body}
                  </p>
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {p.stack.map((s) => (
                      <li key={s} className="chip">
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* ---------- what I owned ---------- */}
      <section className="wrap pb-4">
        <h2 className="h3 reveal">What I actually owned</h2>
        <div className="mt-6 grid lg:grid-cols-2 gap-4 items-start">
          {OWNED.map((o, i) => (
            <div
              key={o.t}
              className="layer-card reveal pad"
              style={{ ["--tint" as string]: `var(${o.tint})` }}
            >
              <span aria-hidden="true" className="ghost-n">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="flex items-center gap-3">
                <span className="tint-dot" aria-hidden="true" />
                <h3 className="font-semibold t-md tracking-[-0.02em]">
                  {o.t}
                </h3>
              </div>
              <ul className="mt-5 space-y-3">
                {o.items.map((it) => (
                  <li
                    key={it}
                    className="relative pl-6 t-body text-[var(--mid)] leading-relaxed before:absolute before:left-0 before:top-[0.62em] before:w-[6px] before:h-[6px] before:rounded-[2px] before:bg-[var(--tint)]"
                  >
                    {it}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>


      {/* ---------- how I work ---------- */}
      <section className="wrap pb-4">
        <div className="band grid-bg rounded-2xl pad-lg reveal overflow-hidden">
          <p className="eyebrow" style={{ color: "var(--accent)" }}>
            The part that is not a tool
          </p>
          <h2 className="h2 mt-4 max-w-[18ch]">
            The half of this job that has no logo.
          </h2>

          <div className="mt-9 grid md:grid-cols-2 gap-x-12 gap-y-8 max-w-[74ch]">
            <div>
              <p className="h4">I have led delivery, not just my own tickets.</p>
              <p className="mt-2.5 t-body text-[var(--soft)] leading-relaxed">
                Owned client relationships directly and run the team through to
                launch. At a services company the person who can talk to the
                client and fix the pipeline is the same person, and that is
                usually me.
              </p>
            </div>
            <div>
              <p className="h4">Breaking something is not a meeting.</p>
              <p className="mt-2.5 t-body text-[var(--soft)] leading-relaxed">
                I have sat with junior engineers after an incident instead of
                escalating it. People who are afraid of the deploy button ship
                worse things, more slowly, and hide it for longer.
              </p>
            </div>
            <div>
              <p className="h4">You cannot automate a broken process.</p>
              <p className="mt-2.5 t-body text-[var(--soft)] leading-relaxed">
                You just get broken faster, with better logging. This took me
                the longest to learn. Now I sit with the process before I
                automate it, which is the boring half and where the real wins
                are.
              </p>
            </div>
            <div>
              <p className="h4">I land the release when it has to go out.</p>
              <p className="mt-2.5 t-body text-[var(--soft)] leading-relaxed">
                Outside hours, in whatever language the problem happens to be
                written in, often in a codebase I did not write. That is not a
                boast, it is just what the job has been.
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* ---------- skills ---------- */}
      <section className="wrap pb-4">
        <h2 className="h3 reveal">The stack, grouped honestly</h2>
        <p className="mt-3 text-[var(--soft)] max-w-[58ch] reveal">
          Everything here has been in production on something I was responsible
          for. Nothing on this list is from a tutorial.
        </p>
        <dl className="mt-8 card divide-y divide-[var(--hair)] reveal">
          {SKILLS.map(([group, items]) => (
            <div
              key={group}
              className="grid md:grid-cols-[minmax(0,15rem)_1fr] gap-x-8 gap-y-3 pad md:px-7 md:py-6"
            >
              <dt className="font-medium text-[var(--ink)]">{group}</dt>
              <dd>
                <ul className="flex flex-wrap gap-2">
                  {items.map((s) => (
                    <li key={s} className="chip">
                      {s}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ---------- education ---------- */}
      <section className="wrap pb-4 page-end">
        <h2 className="h3 reveal">Before that</h2>
        <div className="mt-6 grid md:grid-cols-2 gap-4 reveal">
          <div className="card pad">
            <p className="eyebrow">Education</p>
            <h3 className="mt-3 font-semibold t-md tracking-[-0.02em]">
              Instrumentation &amp; Control Engineering
            </h3>
            <p className="mt-1 text-[var(--soft)]">
              Vishwakarma Government Engineering College, Chandkheda
            </p>
            <p className="mt-3 t-body text-[var(--mid)] leading-relaxed">
              2018 to 2022, dropped. I left to take the development work
              full time, and I would make the same call again.
            </p>
          </div>
          <div className="card pad">
            <p className="eyebrow">Certification</p>
            <h3 className="mt-3 font-semibold t-md tracking-[-0.02em]">
              Professional Web Development
            </h3>
            <p className="mt-1 text-[var(--soft)]">Shree Academy, Rajkot</p>
            <p className="mt-3 t-body text-[var(--mid)] leading-relaxed">
              Six month programme, completed December 2021, graded A. This is
              where the foundation actually got built.
            </p>
          </div>
        </div>

        <div className="mt-10 card pad-lg max-w-[68ch] reveal">
          <h2 className="h3">Want the parts that do not fit on a page?</h2>
          <p className="mt-3 text-[var(--mid)] leading-relaxed">
            Happy to walk through any of it properly, including the decisions I
            would make differently now.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={`mailto:${SITE.email}`} className="btn-primary">
              {SITE.email}
            </a>
            <Link href="/work" className="btn">
              See the work
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
