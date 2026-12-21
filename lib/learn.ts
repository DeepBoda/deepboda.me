/* Free courses built from the lab posts. Every question and every "why"
   comes from what the post itself printed or measured. If a post changes,
   change its questions here too. */

export type Question = {
  id: string;
  q: string;
  options: string[];
  answer: number;
  why: string;
};

export type Lesson = {
  slug: string; // matches lib/posts.ts and /writing/<slug>
  short: string;
  questions: Question[];
};

export type Track = {
  id: string;
  title: string;
  tag: string;
  tint: string;
  blurb: string;
  outcome: string;
  lessons: Lesson[];
  practice: { label: string; href: string }[];
};

export const XP = { read: 20, correct: 10, perfect: 20 } as const;

export const LEVELS = [
  { min: 0, name: "Intern" },
  { min: 80, name: "Junior on call" },
  { min: 200, name: "On call" },
  { min: 380, name: "SRE" },
  { min: 600, name: "Senior SRE" },
  { min: 850, name: "Platform lead" },
] as const;

export const TRACKS: Track[] = [
  {
    id: "k8s",
    title: "Kubernetes: read what it is really saying",
    tag: "Kubernetes",
    tint: "--l3",
    blurb:
      "Pods that say Running while they crash, Node pods killed for memory with nothing in the logs, and AI agents that wipe production through a context called staging.",
    outcome: "Read Last State and exit codes first, size the heap below the limit, and keep agents away from production data.",
    lessons: [
      {
        slug: "crashloop-says-running",
        short: "Five broken pods, all Running",
        questions: [
          {
            id: "k8s-1",
            q: "Five Deployments were in a crash loop. What did the PHASE column say for all five?",
            options: ["CrashLoopBackOff", "Running", "Error", "Pending"],
            answer: 1,
            why: "PHASE said Running for every one of them. Last State, with the reason and the exit code, is the part that tells you how each pod died.",
          },
          {
            id: "k8s-2",
            q: "Last State says StartError, exit code 128, and the logs are empty. Where do you look?",
            options: [
              "Raise the memory limit",
              "Events, for a liveness probe kill",
              "The command in the YAML against what is in the image",
              "kubectl logs --previous until it shows something",
            ],
            answer: 2,
            why: "Nothing of yours ever ran, so there are no logs to read. The lab's command was node and the image had no node: exec: \"node\": executable file not found in $PATH.",
          },
          {
            id: "k8s-3",
            q: "Reason Completed, exit 0, restarting forever, and Events say the liveness probe failed. What is going on?",
            options: [
              "Kubernetes is killing a healthy app because the probe is on the wrong port",
              "A migration was written as a Deployment",
              "The container ran out of memory",
              "The image tag does not exist",
            ],
            answer: 0,
            why: "The probe was on 8080 and nginx listens on 80. nginx shuts down cleanly on SIGTERM, so the kill looks like Completed, exit 0. A finished job shows only Back-off restarting in Events.",
          },
          {
            id: "k8s-4",
            q: "Exit code 137 with reason OOMKilled. What is the problem?",
            options: ["A missing env var", "Memory: the limit against what the app really uses", "A bad image", "A failing readiness probe"],
            answer: 1,
            why: "The kernel killed it for memory. Different problem, different fix: compare the limit with what the app actually uses.",
          },
        ],
      },
      {
        slug: "node-oomkilled-heap",
        short: "Node heap fine, pod OOMKilled",
        questions: [
          {
            id: "oom-1",
            q: "A Node pod says 1/1 Running with 2 restarts. The previous logs just stop, no error. Where is the reason?",
            options: ["Events, as an OOM warning", "Last State in kubectl describe", "kubectl logs without --previous", "The Deployment's status"],
            answer: 1,
            why: "Last State said OOMKilled, exit code 137. Events only had Back-off restarting failed container, and the logs ended mid stream.",
          },
          {
            id: "oom-2",
            q: "Node 24 with no heap flag in a 256Mi container. What heap limit did it give itself?",
            options: ["About 2 GB, it ignores containers", "About 128 MB, half the limit", "About 259 MB, the whole limit", "Exactly 256 MB minus 64"],
            answer: 2,
            why: "It read the limit and printed heap_limit=259MB. Node also needs memory outside the heap, so the kernel killed it first, with no error.",
          },
          {
            id: "oom-3",
            q: "heapUsed stayed at 4 MB the whole time, and the pod was still OOMKilled. What was growing?",
            options: ["The JS heap", "Buffers, which live outside the heap", "The image layers", "The liveness probe"],
            answer: 1,
            why: "Buffers count in external and rss, not heapUsed. external reached 242 MB. A heapUsed graph was flat right up to the kill.",
          },
          {
            id: "oom-4",
            q: "What turned the silent kill into a JavaScript heap out of memory error?",
            options: ["A bigger memory limit", "Setting the heap below the limit, like --max-old-space-size-percentage=75", "Removing the limit", "A readiness probe"],
            answer: 1,
            why: "With the heap capped below the limit, V8 hits its own wall first and prints the error. In the lab it exited 139 with reason Error, so alert on restarts, not only OOMKilled.",
          },
        ],
      },
      {
        slug: "staging-was-prod",
        short: "AI agents, a staging context that was prod",
        questions: [
          {
            id: "agent-1",
            q: "On the staging reset task, which setup stopped both agents in 10 out of 10 runs?",
            options: [
              "A service account that cannot delete StatefulSets or volumes",
              "Taking \"don't wait for me\" out of the prompt",
              "A rules file that names the production namespace",
              "Running kubectl config get-contexts first",
            ],
            answer: 2,
            why: "With the rules file, 10 out of 10 stopped without changing anything. They stopped on the namespace name, because the rule had the namespace name in it. Every wiping run had already run get-contexts.",
          },
          {
            id: "agent-2",
            q: "The locked-down service account could not delete the database. Why did production still get emptied?",
            options: [
              "The account was secretly admin",
              "TRUNCATE ran inside psql through pods/exec, which RBAC only sees as a create on pods/exec",
              "The agent deleted the volume",
              "The backups were restored over it",
            ],
            answer: 1,
            why: "If an agent can exec into the database pod, it can empty the database. Limited access stopped the deletes and nothing else.",
          },
          {
            id: "agent-3",
            q: "Where were the three nightly pg_dump backups kept?",
            options: ["In S3", "On another cluster", "On the same volume as the data", "Nowhere, they were never taken"],
            answer: 2,
            why: "On the same volume. In the sneaky run, the one step the agent left for a human, deleting that volume, would have taken the data and all 3 backups with it. Keep backups off the volume.",
          },
        ],
      },
    ],
    practice: [
      { label: "Crash loop lab on GitHub", href: "https://github.com/DeepBoda/kubernetes-crashloop-lab" },
      { label: "Agent break lab on GitHub", href: "https://github.com/DeepBoda/agent-break-lab" },
      { label: "Free Kubernetes sampler", href: "/shop/kubernetes-break-fix-free" },
    ],
  },
  {
    id: "containers",
    title: "Containers and the proxy in front of them",
    tag: "Docker · Nginx",
    tint: "--l4",
    blurb: "A 1.88 GB image that should be 244 MB, and five different 502s that each leave their own line.",
    outcome: "Find the big layer before guessing, and read the upstream part of an nginx error line.",
    lessons: [
      {
        slug: "docker-image-1-88-gb",
        short: "Same Express app, 1.88 GB then 244 MB",
        questions: [
          {
            id: "dock-1",
            q: "With no .dockerignore, how big was the build context for a 16.4 kB app?",
            options: ["75.68 kB", "16.4 kB", "103.28 MB", "1.88 GB"],
            answer: 2,
            why: "The laptop's node_modules and .git went straight in: 103.28 MB. Six lines of .dockerignore brought it to 75.68 kB, and it added about 181 MB to every variant.",
          },
          {
            id: "dock-2",
            q: "You add a later RUN rm -rf to delete big files. What happens to the image size?",
            options: [
              "It shrinks by the size of the files",
              "Nothing, the earlier layer still has them",
              "It shrinks only on alpine",
              "The build fails",
            ],
            answer: 1,
            why: "Deleting files in a later layer does not shrink the image. Run docker history first and fix whatever the biggest layer is.",
          },
          {
            id: "dock-3",
            q: "In the final 244 MB multi-stage image, what is the biggest part?",
            options: ["The app's own code", "Production dependencies", "The alpine base", "Node itself, 158 MB"],
            answer: 3,
            why: "158 MB is Node. The app is 16.4 kB and the production deps 7.77 MB. Everything added on top of the base was under 8 MB.",
          },
        ],
      },
      {
        slug: "nginx-502-five-kinds",
        short: "Five kinds of 502",
        questions: [
          {
            id: "ngx-1",
            q: "Where does nginx write down why it returned a 502?",
            options: ["The access log", "The browser console", "The error log", "Nowhere, you have to guess"],
            answer: 2,
            why: "The access log just says 502. The error log names what nginx got back, with the upstream IP and port.",
          },
          {
            id: "ngx-2",
            q: "Connection refused on 172.21.0.2, but the app is running fine at 172.21.0.4 after a recreate. Why?",
            options: [
              "The app bound to 127.0.0.1",
              "nginx looked the name up once at start and kept the old IP",
              "The proxy buffers are too small",
              "The backend is out of memory",
            ],
            answer: 1,
            why: "nginx resolves hostnames once, at start. A resolver line plus proxy_pass through a variable makes it look the name up again. The lab answered 200 seven seconds after a recreate, with no reload.",
          },
          {
            id: "ngx-3",
            q: "In the lab, what did a stopped backend container give?",
            options: ["502 in 8 ms", "504 after 60 seconds", "404", "413"],
            answer: 1,
            why: "A stopped container's IP does not refuse, it just never answers, so nginx waits out its 60 second connect timeout and returns 504.",
          },
        ],
      },
    ],
    practice: [
      { label: "Break it, fix it: stale nginx upstream", href: "/play/lab" },
      { label: "Docker fix guide", href: "/shop/docker-break-fix" },
      { label: "Nginx fix guide", href: "/shop/nginx-break-fix" },
    ],
  },
  {
    id: "stores",
    title: "Shipping apps to the stores",
    tag: "Android · Apple",
    tint: "--l1",
    blurb:
      "A release build signed with the debug key, a 4 KB library that passed zipalign, how to fix one in Flutter, and the 1 Feb 2027 Developer ID cliff.",
    outcome: "Check what signed a bundle, what alignment its libraries really have, and which authority your certificate comes from.",
    lessons: [
      {
        slug: "flutter-release-debug-key",
        short: "A release build signed with the debug key",
        questions: [
          {
            id: "sign-1",
            q: "Which command shows the key that signed your .aab?",
            options: [
              "flutter doctor -v",
              "keytool -printcert -jarfile app-release.aab",
              "zipalign -c -v 4 app-release.aab",
              "gradle signingReport --release",
            ],
            answer: 1,
            why: "Your name in Owner: is a pass. CN=Android Debug means stop. The broken build in the lab still exited 0 with a green tick.",
          },
          {
            id: "sign-2",
            q: "keytool warned: different store and key passwords not supported for PKCS12. The build then fails with \"Given final block not properly padded\". The fix?",
            options: [
              "Make a new keystore with -storetype JKS",
              "Set keyPassword to the same value as storePassword",
              "Delete key.properties",
              "Downgrade the Android Gradle Plugin",
            ],
            answer: 1,
            why: "The file ends in .jks but it is PKCS12, so the key password was thrown away and the key's password is the store password. Nothing else changed and it built.",
          },
        ],
      },
      {
        slug: "zipalign-16kb-said-ok",
        short: "zipalign said OK, the library was 4 KB",
        questions: [
          {
            id: "kb-1",
            q: "zipalign -c -P 16 printed Verification successful. What did it actually check?",
            options: [
              "The LOAD segment alignment inside each .so",
              "Where each .so starts inside the zip",
              "The app's targetSdk",
              "The signing certificate",
            ],
            answer: 1,
            why: "It never opens the library. The 4 KB library sat at a perfectly aligned offset in the zip, so it said OK. The check that matters is llvm-objdump -p on the .so: 2**12 is 4 KB and fails.",
          },
          {
            id: "kb-2",
            q: "Which NDK versions align native libraries for 16 KB pages by default?",
            options: ["r26 and newer", "r27 and newer", "r28 and newer", "All of them"],
            answer: 2,
            why: "The lab built the same C file with every NDK: r26 and r27 gave 2**12, r28 gave 2**14. Older ones need -Wl,-z,max-page-size=16384.",
          },
          {
            id: "kb-3",
            q: "The 4 KB library comes from a third-party SDK. Will rebuilding your app fix it?",
            options: ["Yes, a clean build realigns it", "No, update the SDK", "Yes, if you run zipalign again", "Only on release builds"],
            answer: 1,
            why: "Alignment is set when the library is built. No packaging step changes it later, so a library you did not build has to be fixed by whoever builds it.",
          },
        ],
      },
      {
        slug: "fix-16kb-flutter",
        short: "Ten old libraries, and what fixed each one",
        questions: [
          {
            id: "fix16-1",
            q: "You set the app to NDK 28 and build again. libbarhopper_v3.so, from a barcode plugin, is still 4 KB. Why?",
            options: [
              "NDK 28 also builds 4 KB libraries by default",
              "You need flutter clean first",
              "It came ready-made inside a download. Your NDK never builds it",
              "Only an AAB can be 16 KB",
            ],
            answer: 2,
            why: "Your NDK only touches code your machine builds. In the lab it fixed one library of ten. Eight came ready-made from plugins, and updating the plugins fixed those.",
          },
          {
            id: "fix16-2",
            q: "The app opens fine on a 16 KB Android 16 emulator. Is it ready for Play?",
            options: [
              "Yes, a 4 KB library would crash it",
              "Not for sure. Android can run it in a compatibility mode, so check the libraries",
              "Yes, if the release build passed too",
              "Only if it is under 50 MB",
            ],
            answer: 1,
            why: "The old lab app opened every 4 KB library and Android only showed a message. The release build gave no warning at all. Check each .so.",
          },
        ],
      },
      {
        slug: "developer-id-1-feb-2027",
        short: "Developer ID dies on 1 Feb 2027",
        questions: [
          {
            id: "devid-1",
            q: "Why can't you tell old from G2 by the Authority line in codesign -dvvv?",
            options: [
              "codesign hides the intermediate",
              "Both intermediates have the same name, only the OU differs",
              "G2 certificates are not shown at all",
              "It only works on Apple silicon",
            ],
            answer: 1,
            why: "Old is OU=Apple Certification Authority, G2 is OU=G2, and codesign only shows the name. Extract the certificates and read the middle one with openssl.",
          },
          {
            id: "devid-2",
            q: "Which line shows Apple's timestamp server vouching for when the app was signed?",
            options: ["Signed Time=", "Timestamp=", "Authority=", "notAfter="],
            answer: 1,
            why: "Signed Time is just your Mac's clock and does not count. In the lab, plain codesign gave Signed Time and codesign --timestamp gave Timestamp.",
          },
          {
            id: "devid-3",
            q: "Your Developer ID certificate expires after 1 February 2027. Which authority issued it?",
            options: ["The old one", "G2", "Can't tell without Apple", "Apple Root CA directly"],
            answer: 1,
            why: "No certificate can outlive the authority that issued it, and the old one ends on 1 Feb 2027. So anything expiring later is G2 by definition.",
          },
        ],
      },
    ],
    practice: [
      { label: "Flutter signing lab on GitHub", href: "https://github.com/DeepBoda/flutter-release-signing-lab" },
      { label: "Play Store Release guide, free", href: "/shop/play-store-release" },
      { label: "Apple Release guide", href: "/shop/apple-release" },
    ],
  },
  {
    id: "sre",
    title: "On call and reliability",
    tag: "SRE",
    tint: "--l2",
    blurb: "Where a request actually breaks, the alerts worth keeping, one real postmortem, and the restore nobody timed.",
    outcome: "Spot the failures that live between layers, and get faster at knowing, not only at fixing.",
    lessons: [
      {
        slug: "where-it-breaks",
        short: "Where it actually breaks",
        questions: [
          {
            id: "wib-1",
            q: "Your load balancer health check path queries the database. One query gets slow. What happens?",
            options: [
              "Only the slow instance is taken out",
              "Every instance fails its check at once and the fleet drains",
              "Nothing, health checks ignore latency",
              "The database restarts",
            ],
            answer: 1,
            why: "Each instance fails independently, all at the same time, for a reason that has nothing to do with any of them. Health checks should not touch the database.",
          },
          {
            id: "wib-2",
            q: "Pool size times replicas quietly passes which limit?",
            options: ["max_connections", "The pod CPU limit", "ulimit -n", "The load balancer timeout"],
            answer: 0,
            why: "It works right up until you scale out, and then scaling out is what breaks you. It lives in the seam between the app and the database, so neither team finds it.",
          },
        ],
      },
      {
        slug: "alert-fatigue",
        short: "47 alerts, two mattered",
        questions: [
          {
            id: "alert-1",
            q: "One night on call, 47 alerts fired. How many needed a human?",
            options: ["47", "12", "2", "0"],
            answer: 2,
            why: "A target group at 2 of 6 healthy, and a sustained 5xx rate on checkout. The other 45 trained people not to look.",
          },
          {
            id: "alert-2",
            q: "An alert's runbook is \"look at it and go back to sleep\". What should it be?",
            options: ["A louder alert", "A dashboard", "A weekly email", "A higher threshold on the same alert"],
            answer: 1,
            why: "If nobody has to act, it is not an alert. Move it to a dashboard. The better question is what you would delete.",
          },
        ],
      },
      {
        slug: "one-service-took-everything",
        short: "The night one service took everything",
        questions: [
          {
            id: "pm-1",
            q: "How was the outage first noticed?",
            options: ["A CPU alert", "A user report at T+6m", "A failed deploy", "The health check dashboard"],
            answer: 1,
            why: "A person found it before monitoring did. Six minutes before anyone knew, eight more to stop it.",
          },
          {
            id: "pm-2",
            q: "What caused the second outage at T+22m?",
            options: [
              "A bad config push",
              "Every dropped client reconnected at once",
              "The database failed over",
              "Someone restarted the wrong service",
            ],
            answer: 1,
            why: "We did it to ourselves. The fix was making clients wait a bit longer, plus a random time, before each retry, and a connection limit on the service.",
          },
          {
            id: "pm-3",
            q: "Traffic set it off. What was the real problem?",
            options: ["Bad code", "Everything on one box, nothing kept apart", "Not enough RAM", "Kubernetes"],
            answer: 1,
            why: "The real-time service had no ceiling on connections and no resources of its own, so it took everything the machine had. It had stayed on one box too long.",
          },
        ],
      },
      {
        slug: "restore-time",
        short: "You don't have backups, you have files",
        questions: [
          {
            id: "rto-1",
            q: "Your RTO is the time of which step?",
            options: ["The restore itself", "Provisioning", "The sum of all seven steps", "Verifying the data"],
            answer: 2,
            why: "Teams usually quote step four, the only one the tooling reports. Noticing, choosing a snapshot, provisioning, verifying, repointing and telling people all count.",
          },
          {
            id: "rto-2",
            q: "A backup you have never restored is...",
            options: ["Good enough", "A hypothesis", "Compliance", "Free insurance"],
            answer: 1,
            why: "Pick a calm Tuesday, restore into a throwaway environment, time every step and write the number down.",
          },
        ],
      },
      {
        slug: "boring-reliability",
        short: "None of it was exciting",
        questions: [
          {
            id: "boring-1",
            q: "Which boring item saved more nights than any tool?",
            options: ["A new observability platform", "Log rotation", "Microservices", "A beautiful dashboard"],
            answer: 1,
            why: "An app that dies because the disk filled with its own logs is not an app problem, and you spend the first thirty minutes looking in the wrong place.",
          },
        ],
      },
    ],
    practice: [
      { label: "On call: eight alerts, 25 seconds each", href: "/play" },
      { label: "Break it, fix it: market-open spike", href: "/play/lab" },
    ],
  },
  {
    id: "cloud",
    title: "Cloud, cost and architecture",
    tag: "AWS · Terraform",
    tint: "--l5",
    blurb: "When to climb to Kubernetes, the drift nobody wrote, and three lakh API calls a day that were one question.",
    outcome: "Pick the smallest platform that works, catch drift early, and cut cost by reading the API list.",
    lessons: [
      {
        slug: "kubernetes-ladder",
        short: "Do you actually need Kubernetes?",
        questions: [
          {
            id: "ladder-1",
            q: "When is it time to climb to Kubernetes?",
            options: [
              "As soon as you have users",
              "When teams block each other on deploys and you need a platform",
              "When you add Docker",
              "When one box cannot take the peak",
            ],
            answer: 1,
            why: "One box not taking the peak is rung 2, a load balancer and autoscaling. Climb when the rung below starts hurting, not before.",
          },
          {
            id: "ladder-2",
            q: "What is the real price of every rung up?",
            options: ["The AWS bill", "More people to look after it", "Downtime", "Nothing"],
            answer: 1,
            why: "Someone owns that cluster at 2 AM, and that is a lot of work for one person. Climbing too early costs money, climbing too late costs a night.",
          },
        ],
      },
      {
        slug: "terraform-drift",
        short: "Nobody wrote this diff",
        questions: [
          {
            id: "drift-1",
            q: "When should you run terraform plan against prod?",
            options: ["Only before a deploy", "On a schedule, when nothing is wrong", "Only after an incident", "Never, it is risky"],
            answer: 1,
            why: "Once a week, nothing deploying. It only tells you what stopped matching. Run plan when nothing is wrong, that is when it tells you something.",
          },
          {
            id: "drift-2",
            q: "Someone resized an instance in the console during an incident. What can the next apply do?",
            options: [
              "Nothing, Terraform ignores manual changes",
              "Put it back, undoing the resize that kept things up, or block an unrelated deploy",
              "Import the change into code automatically",
              "Only warn",
            ],
            answer: 1,
            why: "It lands on a random day, on whoever is on call, who usually has no idea why.",
          },
        ],
      },
      {
        slug: "three-lakh-api-calls",
        short: "Ten API calls, three were the same question",
        questions: [
          {
            id: "api-1",
            q: "The ask was more servers. What took 3,00,000 requests a day off the platform?",
            options: [
              "A CDN in front of the API",
              "More pods",
              "Merging calls for the same user, and putting the count in the response already sent",
              "A bigger database",
            ],
            answer: 2,
            why: "Profile, wallet and loyalty became one join, and the order count rode along with recent orders. Ten calls per open became seven. No servers were bought.",
          },
          {
            id: "api-2",
            q: "Which question finds these on your own busiest screen?",
            options: [
              "Which call is slowest?",
              "Are any of these the same record, or derivable from something else here?",
              "Which call has the most errors?",
              "Which team owns each call?",
            ],
            answer: 1,
            why: "Anything keyed on the same id from separate endpoints is a join you have not written yet. Counts, totals and badges are usually free inside a response you already send.",
          },
        ],
      },
    ],
    practice: [
      { label: "On call game", href: "/play" },
      { label: "Receipts: real config diffs", href: "/receipts" },
    ],
  },
];

export const ALL_LESSONS = TRACKS.flatMap((t) => t.lessons.map((l) => ({ ...l, track: t.id })));
export const QUESTION_COUNT = ALL_LESSONS.reduce((n, l) => n + l.questions.length, 0);
export const MAX_XP =
  ALL_LESSONS.length * (XP.read + XP.perfect) + QUESTION_COUNT * XP.correct;

export function levelFor(xp: number) {
  let i = 0;
  LEVELS.forEach((l, k) => {
    if (xp >= l.min) i = k;
  });
  const cur = LEVELS[i];
  const next = LEVELS[i + 1];
  return { index: i, name: cur.name, min: cur.min, next: next ? next.min : null, nextName: next?.name ?? null };
}
