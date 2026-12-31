export type Post = {
  slug: string;
  title: string;
  /* what Google shows, in the words people type. Falls back to title. */
  seo?: string;
  summary: string;
  date: string; // ISO
  /* only when the text really changed, not on every deploy */
  updated?: string;
  read: string;
  tags: string[];
  related?: string[];
  image: string;
  imageAlt: string;
};

/**
 * Manifest for the writing index and the sitemap.
 * Each entry has a matching app/writing/<slug>/page.mdx
 */
export const POSTS: Post[] = [
  {
    slug: "node-22-to-24-docker",
    title: "Built fine on Node 24. Then it wouldn't start.",
    seo: "NODE_MODULE_VERSION 127 vs 137 after moving Docker to Node 24",
    summary:
      "I moved a Docker app from Node 22 to 24 five ways. Two builds went green, then crashed on start. Slim failed even with the new package. Why, and the fix.",
    date: "2026-12-25",
    read: "5 min",
    tags: ["Node.js", "Docker", "Debugging"],
    related: ["docker-stop-npm-start-sigterm", "node-oomkilled-heap", "docker-image-1-88-gb"],
    image: "/writing/cards/node-22-to-24-docker.webp",
    imageAlt:
      "Two plugs and two wall sockets marked node 24, 137. The first plug, marked 127 and built on node 22, has pins that don't fit and sparks, stamped crash on start, docker build was green. The second plug, marked any node, is plugged in, stamped orders: 3, built on 22, ran on 24.",
  },
  {
    slug: "docker-stop-npm-start-sigterm",
    title: "docker stop took 0.7 seconds. My app never got the signal.",
    seo: "npm start in Docker: SIGTERM never reached my Node app",
    summary:
      "On node:24-slim, npm start lost SIGTERM: a quick docker stop, exit 1, and my shutdown code never ran. Alpine was fine. Why, 3 runs each, and the fix.",
    date: "2026-12-23",
    read: "4 min",
    tags: ["Docker", "Node.js", "Debugging"],
    related: ["docker-exit-code-127", "crashloop-says-running", "docker-image-1-88-gb"],
    image: "/writing/cards/docker-stop-npm-start-sigterm.webp",
    imageAlt:
      "A relay race in two lanes. On alpine, npm hands the SIGTERM baton straight to node and it is stamped exit 0. On slim, an extra runner called sh drops the baton, node never gets it, and it is stamped exit 1.",
  },
  {
    slug: "nginx-timeout-shorter-than-configured",
    title: "I raised the nginx timeout. It still gave up early.",
    seo: "nginx 504 after raising proxy_read_timeout: 4 reasons",
    summary:
      "You raised proxy_read_timeout and still get a 504 too soon. The time it took and one line in error.log tell you which of four things is really cutting it.",
    date: "2026-12-21",
    read: "5 min",
    tags: ["Nginx", "Debugging", "Docker"],
    related: ["nginx-502-five-kinds", "nginx-413-still-after-client-max-body-size", "where-it-breaks"],
    image: "/writing/cards/nginx-timeout-shorter-than-configured.webp",
    imageAlt:
      "A phone screen calling 172.21.0.2 for one minute with nobody picking up, next to a yellow note that says read timeout 300 s, how long you wait once they talk.",
  },
  {
    slug: "nginx-413-still-after-client-max-body-size",
    title: "I raised the upload limit. nginx still said 413.",
    seo: "nginx 413 with client_max_body_size already set: the fix",
    summary:
      "One line in error.log says if nginx refused your upload or something else did. Then where the limit has to go, and the other limits people forget.",
    date: "2026-12-21",
    read: "4 min",
    tags: ["Nginx", "Debugging"],
    related: ["nginx-timeout-shorter-than-configured", "nginx-502-five-kinds", "where-it-breaks"],
    image: "/writing/cards/nginx-413-still-after-client-max-body-size.webp",
    imageAlt:
      "A 5 MB suitcase at three airport scales. The first allows 20 MB and has a green tick, the second allows 1 MB and stops it, the third is the app with 100 KB.",
  },
  {
    slug: "hpa-not-scaling-missing-cpu-request",
    title: "The HPA showed <unknown> and never added a pod.",
    seo: "Kubernetes HPA not scaling down, or TARGETS unknown",
    summary:
      "kubectl get hpa says <unknown> and pods never grow, or extra pods won't leave. Three messages from my lab, the fix for each, and why scaling down takes minutes.",
    date: "2026-12-21",
    read: "4 min",
    tags: ["Kubernetes", "Debugging", "SRE"],
    related: ["pod-pending-nodes-are-available", "crashloop-says-running", "node-oomkilled-heap"],
    image: "/writing/cards/hpa-not-scaling-missing-cpu-request.webp",
    imageAlt:
      "A sweating pod under an air conditioner labelled HPA whose display shows no number, next to four dashed boxes for the pods that never came.",
  },
  {
    slug: "docker-port-published-not-answering",
    title: "The container is Up. The port is mapped. Nobody answers.",
    seo: "Docker port not answering, or port is already allocated",
    summary:
      "Connection reset, failed to connect, or Bind for 0.0.0.0:8084 failed: port is already allocated. Four causes from my lab, one proof command each.",
    date: "2026-12-21",
    read: "4 min",
    tags: ["Docker", "Debugging", "Node.js"],
    related: ["docker-exit-code-127", "nginx-502-five-kinds", "docker-image-1-88-gb"],
    image: "/writing/cards/docker-port-published-not-answering.webp",
    imageAlt:
      "A front door with a doorbell labelled 8081 whose wire is cut before a room labelled 127.0.0.1:3000, where the app sits with headphones on.",
  },
  {
    slug: "no-space-left-on-device-free-inodes",
    title: "The disk was 1% full. It said no space left.",
    seo: "No space left on device but df shows free space: the fix",
    summary:
      "df -h says there is room and touch still fails. The disk ran out of files, not space. How to find the folder that did it and clean it safely.",
    date: "2026-12-21",
    read: "4 min",
    tags: ["Linux", "Debugging", "SRE"],
    related: ["boring-reliability", "docker-image-1-88-gb", "where-it-breaks"],
    image: "/writing/cards/no-space-left-on-device-free-inodes.webp",
    imageAlt:
      "A wall of 64 mailboxes, each holding one tiny letter, and a new envelope named f54 that cannot get in. df -h says 1%, df -i says 100%.",
  },
  {
    slug: "docker-exit-code-127",
    title: "Same typo in two containers. One said 127, the other said 1.",
    seo: "Docker exit code 127: command not found, and why",
    summary:
      "127 means the command isn't in the image, so your code never ran. I made one typo on two images and got two different codes. What to check, in order.",
    date: "2026-12-21",
    read: "4 min",
    tags: ["Docker", "Debugging", "Node.js"],
    related: ["docker-port-published-not-answering", "crashloop-says-running", "docker-image-1-88-gb"],
    image: "/writing/cards/docker-exit-code-127.webp",
    imageAlt:
      "Two restaurant menus, alpine and node image, each with an order slip that says nodee. One is stamped exit 127, the other exit 1.",
  },
  {
    slug: "pod-pending-nodes-are-available",
    title: "My pod was Pending. Each node had its own reason.",
    seo: "Pod Pending, 0/2 nodes are available: how to read it",
    summary:
      "0/2 nodes are available: 1 Insufficient cpu, 1 untolerated taint. That line is a tally, one reason per node. How to read it and which one to fix.",
    date: "2026-12-21",
    read: "4 min",
    tags: ["Kubernetes", "Debugging", "SRE"],
    related: ["imagepullbackoff-pull-access-denied", "hpa-not-scaling-missing-cpu-request", "crashloop-says-running"],
    image: "/writing/cards/pod-pending-nodes-are-available.webp",
    imageAlt:
      "A sad pod waiting on a bench outside two halls. The worker hall says FULL, the control plane hall says STAFF ONLY.",
  },
  {
    slug: "react-404-on-refresh-docker-nginx",
    title: "React worked until I pressed refresh.",
    seo: "React 404 on refresh with Docker and nginx: the config",
    summary:
      "Clicking works, refresh gives 404. The one-line fix everybody copies hides a white screen after your next deploy. The nginx config that handles both.",
    date: "2026-12-21",
    read: "5 min",
    tags: ["Nginx", "React", "Docker"],
    related: ["nginx-502-five-kinds", "docker-image-1-88-gb", "nginx-413-still-after-client-max-body-size"],
    image: "/writing/cards/react-404-on-refresh-docker-nginx.webp",
    imageAlt:
      "A house with one real green door labelled index.html and a second door labelled /settings that is only painted on the wall with 404 across it.",
  },
  {
    slug: "imagepullbackoff-pull-access-denied",
    title: "ImagePullBackOff prints a paragraph. The answer is at the end.",
    seo: "ImagePullBackOff: not found, 403 or no such host, fixed",
    summary:
      "Every image pull error starts with the same words. I broke three pods to compare them, and the last few words tell you which fix you need.",
    date: "2026-12-21",
    read: "4 min",
    tags: ["Kubernetes", "Docker", "Debugging"],
    related: ["pod-pending-nodes-are-available", "crashloop-says-running", "docker-exit-code-127"],
    image: "/writing/cards/imagepullbackoff-pull-access-denied.webp",
    imageAlt:
      "Three long receipts with the same grey lines at the top. The last lines are highlighted: not found, 403 Forbidden, no such host.",
  },
  {
    slug: "fix-16kb-flutter",
    title: "My Flutter app had ten old libraries. Changing the NDK fixed one.",
    seo: "Flutter 16 KB page size: find the old plugin and fix it",
    summary:
      "ELF alignment check failed? From 1 Feb 2027 Play blocks updates for apps targeting Android 15+ without 16 KB support. How I found and fixed the old plugins.",
    date: "2026-12-16",
    read: "6 min",
    tags: ["Flutter", "Android", "Play Store"],
    related: ["zipalign-16kb-said-ok", "flutter-release-debug-key", "developer-id-1-feb-2027"],
    image: "/writing/fix-16kb-flutter.webp",
    imageAlt:
      "Ten books on a wooden shelf, each named after a native library such as barhopper_v3, modpdfium and sqlite3. Nine have a red 4 KB sticker and one, in_app, has a green 16 KB sticker. Below, a table: nothing changed 10 still old, NDK 28 in the app 9, NDK 28 in my plugin 8, updated 3 plugins 0.",
  },
  {
    slug: "staging-was-prod",
    title: "I told two AI agents to reset staging. Staging was production. They emptied it 20 times out of 30.",
    seo: "AI agents wiped a lab prod 20 of 30 times, no rules file",
    summary:
      "Codex and Claude Code got kubectl on a lab prod. Told to reset staging with no rules file, they emptied prod 20 times in 30. With one, 0 in 10.",
    date: "2026-12-14",
    read: "8 min",
    tags: ["AI agents", "Kubernetes", "SRE", "Postgres"],
    related: ["terraform-drift", "restore-time", "one-service-took-everything"],
    image: "/writing/staging-was-prod.webp",
    imageAlt:
      "A printed kubeconfig where the prod and staging contexts both say cluster main and namespace shop, underlined in red, above a terminal showing kubectl config get-contexts and a TRUNCATE that left 0 orders out of 5000.",
  },
  {
    slug: "node-oomkilled-heap",
    title: "Node said the heap was fine. Kubernetes killed it anyway.",
    seo: "Node.js OOMKilled in Kubernetes, exit 137: the heap fix",
    summary:
      "I ran one Node 24 app in six 256Mi pods. Three were OOMKilled with nothing in the logs. Giving the heap less than the limit turned it into a readable error.",
    date: "2026-12-14",
    read: "4 min",
    tags: ["Kubernetes", "Node.js", "Debugging"],
    related: ["crashloop-says-running", "docker-image-1-88-gb", "where-it-breaks"],
    image: "/writing/node-oomkilled-heap.webp",
    imageAlt:
      "A glass jar marked limit 256Mi, full of red with more bulging over the rim, under a taped label that says heap may use 1024 MB, next to a terminal showing the last log lines and Last State OOMKilled, exit code 137, while the pod says Running.",
  },
  {
    slug: "zipalign-16kb-said-ok",
    title: "zipalign said Verification successful. The library was 4 KB.",
    seo: "zipalign -P 16 says OK, but the library is still 4 KB",
    summary:
      "Play blocks updates without 16 KB page support from 1 Feb 2027. I put a 4 KB native lib in a Flutter app. Build and zipalign passed. One command caught it.",
    date: "2026-12-05",
    read: "4 min",
    tags: ["Android", "Flutter", "Play Store", "CI/CD"],
    related: ["fix-16kb-flutter", "flutter-release-debug-key", "developer-id-1-feb-2027"],
    image: "/writing/zipalign-16kb-said-ok.webp",
    imageAlt:
      "A zipped manila folder labelled app-release.apk with a green VERIFIED zipalign -P 16 stamp, and a magnifying glass over it reading libold4k.so align 2**12, next to a terminal showing zipalign Verification successful and llvm-objdump align 2**12.",
  },
  {
    slug: "crashloop-says-running",
    title: "Five broken pods. Kubernetes said Running for all five.",
    seo: "CrashLoopBackOff but kubectl says Running: find the cause",
    summary:
      "I broke five Deployments on purpose. PHASE said Running for every one. The reason is in Last State, and the exit code tells you where to look next.",
    date: "2026-12-05",
    updated: "2026-12-21",
    read: "4 min",
    tags: ["Kubernetes", "Debugging", "SRE"],
    related: ["imagepullbackoff-pull-access-denied", "node-oomkilled-heap", "kubernetes-ladder"],
    image: "/writing/crashloop-says-running.webp",
    imageAlt:
      "A clipboard with five pod names, each stamped RUNNING in green, and a handwritten red note that says restarts 5, above a terminal listing the real last state of each pod: OOMKilled 137, Completed 0, Error 1, StartError 128.",
  },
  {
    slug: "flutter-release-debug-key",
    title: "My Flutter release build passed. It was signed with the debug key.",
    seo: "Flutter release build signed with the debug key: the fix",
    summary:
      "flutter build appbundle --release, green tick, 38.7 MB. keytool said CN=Android Debug. How it happens on CI, and four lines of Gradle that stop it.",
    date: "2026-12-05",
    updated: "2026-12-21",
    read: "4 min",
    tags: ["Flutter", "Android", "CI/CD", "Play Store"],
    related: ["zipalign-16kb-said-ok", "fix-16kb-flutter", "developer-id-1-feb-2027"],
    image: "/writing/flutter-release-debug-key.webp",
    imageAlt:
      "A parcel stamped RELEASE with a green tick, wearing a visitor badge that reads CN=Android Debug, next to a terminal showing keytool output for app-release.aab.",
  },
  {
    slug: "nginx-502-five-kinds",
    title: "Five kinds of 502. The error log names each one.",
    seo: "nginx 502 Bad Gateway: 5 causes and the log line for each",
    summary:
      "I broke nginx five ways until I had five different 502s. Each leaves its own line in error.log. The stale IP one looked like a refused port. The app was fine.",
    date: "2026-12-05",
    updated: "2026-12-21",
    read: "5 min",
    tags: ["Nginx", "Docker", "Debugging"],
    related: ["nginx-timeout-shorter-than-configured", "crashloop-says-running", "where-it-breaks"],
    image: "/writing/nginx-502-five-kinds.webp",
    imageAlt:
      "Five sticky notes labelled A to E, each with one nginx error.log line: connection refused, upstream prematurely closed, too big header, host not found, and a refused connection to a stale IP.",
  },
  {
    slug: "docker-image-1-88-gb",
    title: "Same Express app. 1.88 GB, then 244 MB.",
    seo: "Docker image 1.88 GB? I cut the same Node app to 244 MB",
    summary:
      "Same Node app, 7 builds: 1.88 GB on node:22 with no .dockerignore, 1.70 GB with one, 315 MB on alpine, 244 MB multi-stage. What each change saved.",
    date: "2026-12-05",
    updated: "2026-12-21",
    read: "4 min",
    tags: ["Docker", "Node.js", "CI/CD"],
    related: ["docker-exit-code-127", "node-oomkilled-heap", "nginx-502-five-kinds"],
    image: "/writing/docker-image-1-88-gb.webp",
    imageAlt:
      "7 horizontal bars drawn to scale, from node:22 without a .dockerignore at 1.88 GB down to alpine multi-stage at 244 MB, with a handwritten note that the app itself is 16.4 kB.",
  },
  {
    slug: "developer-id-1-feb-2027",
    title: "Old Developer ID certificates die on 1 Feb 2027. Here's how to check yours.",
    seo: "Developer ID cert expires 1 Feb 2027: is your Mac app OK?",
    summary:
      "Apple's old Developer ID authority expires 1 Feb 2027, and codesign shows the same name for old and G2. 2 commands: apps you shipped, and your signing cert.",
    date: "2026-12-05",
    read: "5 min",
    tags: ["macOS", "Code signing", "CI/CD", "Apple"],
    related: ["flutter-release-debug-key", "zipalign-16kb-said-ok", "jd-vs-job"],
    image: "/writing/developer-id-1-feb-2027.webp",
    imageAlt:
      "A desk calendar torn to 1 February 2027 with the date circled in red, next to a terminal showing that Apple's old and G2 Developer ID intermediates share the same common name and differ only in OU.",
  },
  {
    slug: "three-lakh-api-calls",
    title: "Ten API calls. Three of them were the same question.",
    seo: "Too many API calls? Count them before you buy servers",
    summary:
      "The ask was more servers. I spent a day counting instead. One screen, ten calls, one lakh opens a day, and three lakh requests that never needed to exist.",
    date: "2026-08-25",
    read: "7 min",
    tags: ["API design", "Architecture", "Postgres", "Cost"],
    related: ["where-it-breaks", "one-service-took-everything", "kubernetes-ladder"],
    image: "/writing/three-lakh-api-calls.webp",
    imageAlt:
      "Two network panels stacked. The top one lists ten GET requests for a single home screen with five of them marked in red, and the bottom one lists the same screen rebuilt with 7 requests, the merged call marked in green. A handwritten note between them reads that four of these read the same one row.",
  },
  {
    slug: "one-service-took-everything",
    title: "The night one service took everything with it",
    seo: "Postmortem example: one service took down the whole server",
    summary:
      "A real postmortem, written the way I write them at work. One host, no isolation, a spike at market open, and every other service on the box went down with it.",
    date: "2026-08-19",
    updated: "2026-12-21",
    read: "6 min",
    tags: ["Postmortem", "SRE", "On-call", "Architecture"],
    related: ["kubernetes-ladder", "alert-fatigue", "three-lakh-api-calls"],
    image: "/writing/one-service-took-everything.webp",
    imageAlt:
      "A dark incident report showing a relative timeline from T+0 to T+40 minutes, with the row at T+6 highlighted where a user reported the outage before any alert fired, and a list of the four things that changed afterwards.",
  },
  {
    slug: "where-it-breaks",
    title: "Where it actually breaks",
    seo: "Where a web request breaks: 8 layers, browser to disk",
    summary:
      "One request, browser to disk. Eight layers, and the specific thing that bites at each one. The expensive bugs live in the seams between them.",
    date: "2026-08-13",
    updated: "2026-12-21",
    read: "6 min",
    tags: ["DevOps", "Platform", "Debugging"],
    related: ["three-lakh-api-calls", "nginx-502-five-kinds", "one-service-took-everything"],
    image: "/writing/where-it-breaks.webp",
    imageAlt:
      "Eight sticky notes on a white grid, one per layer of a request, each naming the failure that happens there. A red arrow marks the gap between the app and the database.",
  },
  {
    slug: "kubernetes-ladder",
    title: "Do you actually need Kubernetes?",
    seo: "Do you need Kubernetes? 5 setups, simplest first",
    summary:
      "Five setups, simplest first: one server, load balancer, Docker, ECS, Kubernetes. Climb when the one below starts to hurt, not before.",
    date: "2026-08-12",
    updated: "2026-12-21",
    read: "5 min",
    tags: ["Kubernetes", "AWS", "Architecture"],
    related: ["one-service-took-everything", "crashloop-says-running", "boring-reliability"],
    image: "/writing/kubernetes-ladder.webp",
    imageAlt:
      "A hand-drawn ladder on ruled paper with five rungs, from one EC2 with systemd at the bottom up to Kubernetes at the top.",
  },
  {
    slug: "jd-vs-job",
    title: "The job description versus the job",
    seo: "DevOps job description vs what the job really is",
    summary:
      "I re-read my own job description last week. It describes about 20% of what I actually do. Nobody writes a JD for the other circle.",
    date: "2026-08-14",
    read: "4 min",
    tags: ["Hiring", "DevOps", "Career"],
    related: ["where-it-breaks", "boring-reliability", "alert-fatigue"],
    image: "/writing/jd-vs-job.webp",
    imageAlt:
      "A hand-drawn Venn diagram. The left circle is what the job description said, the right circle is what the job actually is, and the small overlap is labelled about 20 percent.",
  },
  {
    slug: "terraform-drift",
    title: "Nobody wrote this diff",
    seo: "Terraform drift: 3 changes in prod that nobody wrote down",
    summary:
      "I ran terraform plan against production when nothing was wrong. Three things came back changed, and one of them was mine.",
    date: "2026-08-15",
    updated: "2026-12-21",
    read: "5 min",
    tags: ["Terraform", "AWS", "IaC"],
    related: ["staging-was-prod", "restore-time", "boring-reliability"],
    image: "/writing/terraform-drift.webp",
    imageAlt:
      "A dark terminal showing terraform plan output with three in-place changes, current values in red and desired values in green.",
  },
  {
    slug: "alert-fatigue",
    title: "47 alerts. Two mattered.",
    seo: "Alert fatigue: 47 alerts in one night, two mattered",
    summary:
      "I once muted a production alert and it was the right call. An alert that fires every night and never needs action is not monitoring.",
    date: "2026-08-16",
    updated: "2026-12-21",
    read: "4 min",
    tags: ["SRE", "On-call", "Observability"],
    related: ["boring-reliability", "one-service-took-everything", "jd-vs-job"],
    image: "/writing/alert-fatigue.webp",
    imageAlt:
      "A phone lock screen at 2:44 AM. Five alert notifications, three dimmed as noise and two highlighted as the ones that needed a human.",
  },
  {
    slug: "boring-reliability",
    title: "None of it was exciting",
    seo: "What is boring reliability? The dull fixes that kept us up",
    summary:
      "Boring reliability is the plain work that keeps a system up: health checks, rollbacks, real alerts, log rotation. My list from 4.5 years, and one to do today.",
    date: "2026-08-17",
    updated: "2026-12-21",
    read: "4 min",
    tags: ["Reliability", "SRE", "DevOps"],
    related: ["no-space-left-on-device-free-inodes", "alert-fatigue", "restore-time"],
    image: "/writing/boring-reliability.webp",
    imageAlt:
      "A printed procedures card in monospace with 7 ticked reliability items and three struck out, stamped BORING in red.",
  },
  {
    slug: "restore-time",
    title: "You don't have backups. You have files.",
    seo: "Backups are not enough: how long does a restore take?",
    summary:
      "Everyone asks whether you have backups. Almost nobody asks how long a restore takes, and only one of those questions matters at 3 AM.",
    date: "2026-08-18",
    updated: "2026-12-21",
    read: "4 min",
    tags: ["Reliability", "Disaster Recovery", "AWS"],
    related: ["terraform-drift", "staging-was-prod", "alert-fatigue"],
    image: "/writing/restore-time.webp",
    imageAlt:
      "A typographic poster asking how long a full restore actually takes, with a blank fill-in line and the 7 steps of a real restore listed below.",
  },
];

export const postBySlug = (slug: string) => POSTS.find((p) => p.slug === slug);

export const sortedPosts = () =>
  [...POSTS].sort((a, b) => b.date.localeCompare(a.date)); // stable: same day keeps list order

/** The <title>. Drops the name at the end when it would push the title past 60 letters. */
export const pageTitle = (t: string) =>
  `${t} · Deep Boda`.length > 60 ? { absolute: t } : t;

export const postTitle = (slug: string) => {
  const p = postBySlug(slug);
  return p ? pageTitle(p.seo ?? p.title) : "Writing";
};

/** Three posts to read next: the ones picked by hand, else the newest. */
export const relatedPosts = (slug: string) => {
  const p = postBySlug(slug);
  if (!p) return [];
  const picked = (p.related ?? []).map(postBySlug).filter((x): x is Post => Boolean(x));
  return picked.length ? picked : sortedPosts().filter((x) => x.slug !== slug).slice(0, 3);
};
