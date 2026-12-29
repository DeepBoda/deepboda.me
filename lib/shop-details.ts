import { INR, rupees } from "./inr";

/* What a set of guides costs in rupees, bought one by one. */
const inrSum = (ids: string[]) => rupees(ids.reduce((n, id) => n + INR[id].inr, 0));

/* The long version of each guide, for /shop/<slug>. Same rule as shop.ts:
   every number here is from the lab output that ships with the guide. */

export type ShopDetail = {
  slug: string;
  title: string;
  /* shorter title and description for search results; the page h1 keeps the long title */
  seoTitle: string;
  seoDesc?: string;
  intro: string[];
  /* intro lines for visitors in India, only where the words differ */
  inrIntro?: string[];
  inside: string[];
  measured: string[];
  tested: string;
  forWho: string;
  note?: string;
  repo?: string;
  /* a piece of the guide you can use before you download it */
  demo?: { title: string; code: string; after: string };
  /* the bigger guide, one line */
  next?: { id: string; text: string };
};

export const DETAILS: Record<string, ShopDetail> = {
  everything: {
    slug: "devops-a-to-z",
    title: "DevOps A to Z: the Everything Pack, all 9 guides and every lab",
    seoTitle: "DevOps A to Z: every guide and lab, one download",
    seoDesc: "Kubernetes, Docker, Nginx, Gateway API, Linux, Apple, Play and Flutter 16 KB: 9 guides, every lab, 5 cheat sheets. Personal or a team license for up to 10 people.",
    intro: [
      "Every guide and every lab I've made, in one download. Bought one by one, the paid guides in here cost $87.",
      "Each one comes from me breaking the thing on purpose and copying what the screen said. Take the Personal one for yourself, or the Team one so everyone at your company can use it.",
    ],
    inrIntro: [
      `Every guide and every lab I've made, in one download. Bought one by one, the guides in here cost ${inrSum(["k8s", "docker", "nginx", "gateway", "apple", "kb16", "linux", "play"])}.`,
    ],
    inside: [
      "Kubernetes Fix Guide: 25 pages, 10 charts, the kind lab",
      "Docker Fix Guide: 25 pages, 9 charts, copy-paste Dockerfile and compose.yml",
      "Nginx Fix Guide: 25 pages, 9 charts, an error.log decoder",
      "Ingress NGINX to Gateway API runbook: 14 pages, 16 before and after checks",
      "Apple Release: certificates, iOS release, macOS signing and notarization",
      "Flutter 16 KB Fix Kit: 10 pages, 4 scripts, the lab app, a CI step",
      "Linux A to Z, Play Store Release: Signed Right, and the Kubernetes sampler",
      "5 one-page cheat sheets: Docker commands, 14 kubectl commands, the nginx error log, which page for which error, CrashLoopBackOff",
    ],
    measured: [
      "OOM kills never showed up in Events",
      "docker stop waited 3.2 s, not the 10 s every blog says",
      "ingress2gateway dropped basic auth and still exited 0",
      "\"Just set NDK 28\" fixed 2 of the 10 old 16 KB libraries",
      "macOS refused the .p12 that OpenSSL 3 exports by default",
      "\"No space left\" on a disk that was 1% full",
    ],
    tested: "Kubernetes v1.37.0, Docker Engine 29.9.2, nginx 1.27.5, Envoy Gateway v1.9.2, Ubuntu 24.04, Flutter 3.41.2, Xcode 27.2",
    forWho: "Anyone learning DevOps or getting ready for interviews, the one person who gets paged at a small company, and teams that want one shared set of fix guides.",
    demo: {
      title: "START-HERE.txt, from the zip",
      code: `Where to start

  New to servers?          05-linux-a-to-z, then 02-docker
  Something is down now?   00-one-page-cheat-sheets, find your error
  Running Kubernetes?      01-kubernetes, then 04-gateway-api-runbook
  Site gives 502 or 504?   03-nginx
  Shipping a mobile app?   07-play-store-release, 08-flutter-16kb-fix-kit,
                           06-apple-release`,
      after: "Ten folders, one per guide plus the cheat sheets. Each folder has its own README with what you need to run the lab.",
    },
    note: "Team means everyone at one company, up to 10 people, on one receipt.",
  },
  bundle: {
    slug: "devops-break-fix-bundle",
    title: "DevOps Fix Bundle: Docker, Nginx and Kubernetes errors, plus Ingress NGINX to Gateway API",
    seoTitle: "DevOps Fix Bundle: Docker, Nginx, Kubernetes guides",
    seoDesc: "The Kubernetes, Docker and Nginx guides plus the Gateway API runbook, with all four labs. Every error copied from a real run. $60 if you buy them one by one.",
    intro: [
      "All four paid server guides in one zip, with all four labs. Bought one by one it's $60. Here it's $39.",
      "Each PDF is also in there on its own, so you can keep just the one you need on your phone.",
    ],
    inrIntro: [
      `All four server guides in one zip, with all four labs. Bought one by one it's ${inrSum(["k8s", "docker", "nginx", "gateway"])}. Here it's ${rupees(INR.bundle.inr)}.`,
    ],
    inside: [
      "Kubernetes Fix Guide: 25 pages, 10 charts, the kind lab",
      "Docker Fix Guide: 25 pages, 9 charts, copy-paste Dockerfile and compose.yml",
      "Nginx Fix Guide: 25 pages, 9 charts, an error.log decoder, two copy-paste configs",
      "Ingress NGINX to Gateway API runbook: 14 pages, 16 before and after checks, the fix YAML",
      "4 lab folders with the raw output behind every page",
      "New in December: every chart in the three fix guides has a plain-words note with a little drawing, and a try-it list (easy and harder)",
    ],
    measured: [
      "OOM kills never showed up in Events",
      "docker stop waited 3.2 s, not the 10 s every blog says",
      "A 3 s nginx timeout made the user wait 6.02 s",
      "ingress2gateway dropped basic auth and still exited 0",
    ],
    tested: "Kubernetes v1.37.0, Docker Engine 29.9.2, nginx 1.27.5, ingress2gateway v1.2.0, Envoy Gateway v1.9.2",
    forWho: "Whoever gets paged for the cluster, the containers and the proxy in front of them. Usually one person.",
  },
  play: {
    slug: "play-store-release",
    title: "Play Store Release: Signed Right, free Android signing guide for Flutter",
    seoTitle: "Free Flutter Play Store signing guide",
    intro: [
      "A fresh Flutter app builds a release with a green tick. Signed with the debug key. Play won't take it.",
      "So I broke Android release signing on purpose, six ways, and copied the exact error each time. Then the four checks I run on every bundle before it goes near Play Console.",
    ],
    inside: [
      "Chart 01, signing: wrong key password, wrong alias, wrong path, missing key.properties, and the setup that quietly signs with the debug key",
      "A Gradle check that refuses to build a release without your key",
      "Chart 02, before upload: who signed the bundle, the versionCode and targetSdk Play reads, 16 KB page alignment, what a phone actually downloads",
      "Play's rules in December 2026, quoted from Google's own pages",
      "A one-page cheat sheet",
      "The lab: 4 scripts and my raw output",
    ],
    measured: [
      "A fresh Flutter release build was signed with the debug key",
      "keytool ignored the key password I typed",
      "Wrong key password says \"Given final block not properly padded\"",
      "Missing key.properties says \"null cannot be cast to non-null type kotlin.String\"",
      "A 38.7 MB bundle was a 15.0 MB phone download",
    ],
    tested: "4 Dec 2026, Flutter 3.41.2, Android SDK 36, JDK 23, macOS arm64",
    forWho: "Flutter devs shipping their first Android release, and anyone who inherited a signing setup nobody explained.",
    note: "No email, no signup.",
    repo: "https://github.com/DeepBoda/flutter-release-signing-lab",
  },
  linux: {
    slug: "linux-a-to-z",
    title: "Linux A to Z: a free server guide, 13 lessons broken on purpose",
    seoTitle: "Free Linux server guide: Linux A to Z",
    seoDesc: "13 short lessons on a real Ubuntu 24.04 server: permissions, sudo, signals, systemd, disk, memory, ports, ufw, SSH, cron, bash and logs. Real output. Free, no email.",
    intro: [
      "Most Linux tutorials show the command working. This one shows it failing, because that's how you meet it at work.",
      "I set up an Ubuntu 24.04 server with a client next to it, broke 13 things on purpose and copied what the terminal said. Each lesson is one or two pages: a drawing that explains the idea, the real output, three things to remember and a few commands to try.",
    ],
    inside: [
      "Files and permissions, users and sudo, processes and signals",
      "systemd services that restart themselves, and the 203/EXEC that stops them",
      "Disk space vs inodes, memory and the OOM killer",
      "Ports, ufw drop vs reject, a table of ports that never face the internet",
      "SSH keys and hardening, cron traps, bash strict mode and a real disk-check script",
      "Log one-liners with awk, sort and uniq, then apt, dpkg and journalctl",
      "Rules for a real box, an A to Z page and the exit codes worth knowing",
      "The lab: 14 scripts, a Dockerfile and my raw output",
    ],
    measured: [
      "\"No space left on device\" while df said 1% used. All 64 inodes were taken",
      "pkill -f killed the shell that ran it, exit 143",
      "ufw drop made curl wait 5.003 s. Reject answered in 0.0008 s",
      "A cron job that worked over SSH said \"backup-tool: not found\"",
      "One chmod 777 on ~/.ssh turned a working key into \"Permission denied\"",
    ],
    tested: "8 Dec 2026, Ubuntu 24.04.5 LTS, systemd 255, OpenSSH 9.6p1, ufw 0.36.2, bash 5.2",
    forWho: "Developers who got handed a server, juniors in their first ops job, and anyone who learned Linux from tutorials that never showed what goes wrong.",
    note: "No email, no signup.",
  },
  kb16: {
    slug: "flutter-16kb-fix",
    title: "Flutter 16 KB Fix Kit: find and fix the libraries Google Play will block",
    seoTitle: "Flutter 16 KB Fix Kit: fix 16 KB page size for Google Play",
    seoDesc: "Scripts that find every 4 KB library in your APK or AAB, the plugin behind each one, and the fixes that worked in a real Flutter app. Plus RELRO and a CI check.",
    intro: [
      "From 1 Feb 2027 Google Play won't let you release an update that doesn't support 16 KB pages. In a Flutter app the problem is never your Dart code. It's the .so files that plugins bring with them.",
      "I built a Flutter app with the problem on purpose: a barcode scanner, a PDF viewer and SQLite on older versions, plus my own C code. The build passed. The app opened on a 16 KB emulator. Ten of its twelve arm64 libraries were still 4 KB.",
      "Then I fixed it one change at a time and checked after each. This kit is that path as scripts you run on your own app.",
    ],
    inside: [
      "check16: reads every 64-bit library in your APK or AAB and prints ok or FIX, with an exit code for scripts",
      "who16 and plugin16: from a name like libbarhopper_v3 to the plugin that pulled it in, even through other libraries",
      "The four kinds of fix, what each one fixed in my app, and the Gradle lines for NDK 28 in your app and in every plugin",
      "relro16: Google's second check that most posts skip, with Google's three rules",
      "A 16 KB emulator, compat mode switched off, and a GitHub Actions step that fails the build on a 4 KB library",
      "A one-page cheat sheet",
      "The lab: my whole Flutter app before and after, every raw output and the emulator screenshots",
    ],
    measured: [
      "The build passed and the app opened. 10 of 12 arm64 libraries were 4 KB",
      "NDK 28 fixed 2 of the 10. Updating three plugins fixed the other 8",
      "7 of the 10 old libraries also failed the RELRO check. The same updates fixed all 7",
      "zipalign said Verification successful on a 4 KB library",
    ],
    tested: "16 Dec 2026, Flutter 3.41.2, AGP 8.11.1, NDK 27 and 28, Android 16 emulator with 16 KB pages, macOS",
    forWho: "Flutter devs and small teams with an Android app on Play, and whoever owns the release build.",
    note: "What I didn't test: a real Play upload and a real 16 KB phone. I used Android's 16 KB emulator. The checks read any APK, but the fixes are written for Flutter.",
  },
  apple: {
    slug: "apple-release",
    title: "Apple Release: Signed, Notarized, Shipped. iOS upload, Xcode Cloud, macOS notarization",
    seoTitle: "Apple Release: iOS signing and macOS notarization",
    intro: [
      "iOS release, macOS notarization, and the certificates behind both, with the exact errors I got.",
      "Apple's original Developer ID intermediate certificate expires on 1 Feb 2027. Certificates under it stop working, and .pkg installers signed with it stop installing. Notarized, timestamped apps keep working. Page 12 shows how to check what you already shipped.",
      "A brand new Flutter app wouldn't even build on Xcode 27.2. No signing, no team, nothing changed. So I broke every step on purpose and copied what each tool said.",
    ],
    inside: [
      "Chart 01, certificates: which one for which destination, the CSR, the .p12, and a tested script that sets up a signing keychain on a CI runner",
      "Chart 02, iOS archive, export, upload: deployment target, no team, \"No Team Found in Archive\", the export method that defaults to debugging, the encryption question",
      "Chart 03, Xcode Cloud and Flutter: the clean clone, the post-clone script I tested, the Pods fix, the execute bit",
      "Chart 04, macOS signing: Signed Time vs a real timestamp, hardened runtime, signing inside out, Gatekeeper",
      "Chart 05, notarization: notarytool, stapler, why a zip can't be stapled, DMG and pkg, GitHub Actions steps",
      "A one-page cheat sheet",
      "The lab: 9 scripts, 2 copy-ready fix scripts and my raw output. The Mac half runs on the free Command Line Tools",
    ],
    measured: [
      "A brand new Flutter app wouldn't build on Xcode 27.2: target 13.0, minimum 15.0",
      "macOS refused the .p12 that OpenSSL 3 exports by default",
      "The usual Podfile fix left 9 settings at iOS 13.0",
      "Xcode Cloud style clean clone failed until the post-clone script ran (224 s)",
    ],
    tested: "5 Dec 2026, macOS 27.0.1 on Apple silicon, Xcode 27.2, Flutter 3.41.2, notarytool 1.1.3",
    forWho: "Flutter and native devs shipping to the App Store or outside it, and whoever owns the CI that signs the builds.",
    note: "What I couldn't run: an accepted notarization, a real App Store Connect upload, a real Xcode Cloud build. They need a paid Apple Developer team. Those steps are drawn dashed in the guide and say where they come from.",
  },
  k8s: {
    slug: "kubernetes-break-fix",
    title: "Kubernetes Fix Guide: CrashLoopBackOff, Pending, ImagePullBackOff, OOMKilled, 502/504 and more",
    seoTitle: "Kubernetes Fix Guide: CrashLoopBackOff, OOMKilled, Pending",
    seoDesc: "CrashLoopBackOff, Pending, ImagePullBackOff, OOMKilled, 502 and 504 at the ingress, HPA that does not scale, a dead node. Real kubectl output from a kind lab.",
    intro: [
      "Your pod isn't running. STATUS says CrashLoopBackOff, or Pending, or ImagePullBackOff, or it just keeps restarting. Read the STATUS, find the chart, follow the arrows, run the fix.",
      "I broke every one of these on purpose in a real cluster and copied what the screen said. Nothing made up, so when you search your error, the same words are in here.",
    ],
    inside: [
      "10 charts: CrashLoopBackOff, Pending, ImagePullBackOff, OOMKilled, 502/503/504/404 at the ingress, HPA not scaling, PVC stuck in Pending, Node NotReady, DNS inside the cluster, rollout stuck",
      "After each chart, the real terminal output, a fix checklist, and what to change so it doesn't come back",
      "New: every chart has a plain-words note with a little drawing, and a try-it list (easy and harder) you can do on a laptop in 5 minutes",
      "A start-here page that sends you to the right chart from the STATUS column",
      "The 14 kubectl commands on one page",
      "The lab: a kind config and one YAML per failure, plus the raw output",
    ],
    measured: [
      "An OOM kill never showed up in Events. Only in Last State",
      "A liveness probe kill on nginx showed Completed, exit code 0",
      "kubectl logs --previous failed until the pod was in back-off",
      "A 2 second ingress timeout made the user wait 6.02 seconds",
      "Pods on a dead node showed 1/1 Running for 338 seconds",
      "busybox nslookup said NXDOMAIN for a name wget reached fine",
    ],
    tested: "kind v0.33, Kubernetes v1.37.0, ingress-nginx v1.15.1, metrics-server v0.9.0",
    forWho: "Anyone on call for a cluster they didn't build. Juniors, backend devs who deploy their own services, seniors who want the checklist on paper.",
  },
  docker: {
    slug: "docker-break-fix",
    title: "Docker Fix Guide: container exits, port not working, permission denied, huge image, disk full",
    seoTitle: "Docker Fix Guide: container exits, ports, huge images",
    seoDesc: "Containers that exit, ports that answer nothing, volume permissions, huge images, a full disk. Every error is from my own lab, and you get the lab too.",
    intro: [
      "Your container quit 2 seconds after it started. Or it says Up and nothing answers. Or docker logs shows nothing at all. Find what you see, follow the arrows, run the fix.",
      "I broke every one of these on purpose on my own Mac and copied what the screen said. Nothing made up, so when you search your error, the same words are in here.",
    ],
    inside: [
      "9 charts: exits right away (1, 0, 127, 137), docker stop hangs, port mapped but nothing answers, app can't reach the database, depends_on didn't wait, permission denied on a volume, the 1.88 GB image, builds that reinstall everything, Docker filling the disk",
      "After each chart, the real output, a fix checklist, and what to change",
      "New: every chart has a plain-words note with a little drawing, and a try-it list (easy and harder) you can do on a laptop in 5 minutes",
      "A start-here page: the STATUS column and the exit code send you to the right chart",
      "Copy-paste Dockerfile, .dockerignore and compose.yml that avoid all nine, tested in the lab",
      "Every command on one page",
      "The lab: one script per chart, plus the raw output",
    ],
    measured: [
      "A typo in CMD on the node image gave exit 1 \"Cannot find module\", not exit 127",
      "Plain docker stop waited 3.2 s on Docker Desktop, not 10 s",
      "Node as PID 1 ignored SIGTERM. --init took a stop from 3.19 s to 0.11 s",
      "Postgres printed \"ready to accept connections\" twice. The first one isn't ready",
      "Same Express app: 1.88 GB image, then 244 MB",
      "Logs with no limit hit 1.7 GB in 2 minutes",
    ],
    tested: "Docker Engine 29.9.2, Compose v5.6.1, buildx v0.38.1, node:22-alpine, postgres:16-alpine",
    forWho: "Devs who ship their own containers, juniors on their first DevOps job, anyone who typed docker logs and got nothing.",
  },
  nginx: {
    slug: "nginx-break-fix",
    title: "Nginx Fix Guide: 502 Bad Gateway, 504 timeout, 413, 403, redirect loop, SPA 404 on refresh",
    seoTitle: "Nginx Fix Guide: 502 Bad Gateway, 504, 413, 403",
    seoDesc: "The five kinds of 502, 504 and 413 on upload, SPA 404 on refresh, redirect loops behind HTTPS and WebSockets. Real error.log lines, and you get the lab too.",
    intro: [
      "502 Bad Gateway. 504 Gateway Time-out. 413 Request Entity Too Large. Which side broke, nginx or your app? Take the status code and one line from error.log, find the chart, run the fix.",
      "I broke every one of these on purpose on nginx 1.27.5 and copied what the screen said. Nothing made up, so when you search your error, the same words are in here.",
    ],
    inside: [
      "9 charts: 502, 504 and why you waited longer than your timeout, 413 on upload, the React or Vue app that 404s on refresh, redirect loops behind HTTPS, WebSockets that never upgrade, the wrong site answering, 403 on files that exist, the proxy_pass trailing slash",
      "New: every chart has a plain-words note with a little drawing, and a try-it list (easy and harder) you can do on a laptop in 5 minutes",
      "An error.log decoder: every line from the lab, what it means, where to go",
      "Two tested copy-paste configs: a reverse proxy and a single-page app",
      "The lab: every config and script, plus the raw output",
    ],
    measured: [
      "A stopped backend gave 504 after 60 seconds, not a quick 502",
      "nginx kept sending traffic to a dead container's old IP",
      "A 3 s timeout with two upstreams made the user wait 6.02 s",
      "1,048,576 bytes uploaded fine. 1,048,577 got 413",
      "The usual SPA fix served index.html for a missing JS file",
      "A reload with a typo kept the old config running and left nothing in the logs",
    ],
    tested: "nginx 1.27.5, Node 22, curl 8.7.1, Docker Engine 29.9.2",
    forWho: "Devs who put nginx in front of their app, juniors who inherited a server, anyone staring at a 502 with no idea which side broke.",
  },
  gateway: {
    slug: "ingress-nginx-to-gateway-api",
    title: "Ingress NGINX to Gateway API: the tested migration runbook",
    seoTitle: "Ingress NGINX to Gateway API migration runbook",
    intro: [
      "ingress-nginx stopped getting releases and security fixes in March 2026. If you still run it, you have to move. ingress2gateway makes it look like one command. It isn't.",
      "11 production-style Ingresses went through ingress2gateway and onto Envoy Gateway. The same 16 checks ran before and after. As converted: 8 same, 1 better, 7 broke. After 7 hand-written fixes, 16 of 16.",
    ],
    inside: [
      "Two commands to check if you're affected",
      "A command that lists every annotation you use, and what the converter does with each",
      "The scoreboard: 16 checks, before, as converted, after the fixes",
      "4 findings with evidence and 8 smaller differences",
      "The fix YAML, and the order to apply it",
      "A cutover plan with DNS weights and rollback",
      "The probe script and the full lab folder",
    ],
    measured: [
      "Basic auth was dropped: the admin page answered 200 with no password",
      "A 3 s timeout became 50 s after conversion",
      "ingress-nginx leaked settings between Ingresses sharing a Service",
      "A leftover admission webhook blocked every new Ingress",
    ],
    tested: "kind, Kubernetes v1.37.0, ingress-nginx v1.15.1, ingress2gateway v1.2.0, Envoy Gateway v1.9.2, Gateway API v1.6.1",
    forWho: "Platform and DevOps engineers who still run ingress-nginx in production and have to move it without an incident.",
  },
  sampler: {
    slug: "kubernetes-break-fix-free",
    title: "Kubernetes Fix Guide free sampler: CrashLoopBackOff and ImagePullBackOff",
    seoTitle: "Free Kubernetes fix guide: CrashLoopBackOff, ImagePullBackOff",
    seoDesc: "Two charts from the Kubernetes guide, CrashLoopBackOff and ImagePullBackOff, and the 14 kubectl commands I actually use. Free PDF, no email.",
    intro: [
      "Your pod keeps restarting, or it can't pull its image. This is the free part of the Kubernetes guide, 7 pages. No email, just download it.",
      "One thing from it: a pod stuck in a crash loop still reports PHASE Running. The command below shows how every pod in a namespace last died. Try it on yours now.",
    ],
    inrIntro: [
      `Your pod keeps restarting, or it can't pull its image. This is the first part of the Kubernetes guide, 7 pages, for ${rupees(INR.sampler.inr)}. Pay with UPI and download it.`,
    ],
    inside: [
      "How to read the STATUS column, and which chart each value sends you to",
      "CrashLoopBackOff and its disguises (Error, Completed, RunContainerError), with the real output",
      "ImagePullBackOff: read the error line from the right-hand end",
      "New: a plain-words note with a little drawing and a try-it list on both charts",
      "The 14 kubectl commands on one page",
    ],
    measured: [
      "A crash-looping pod still said PHASE Running",
      "kubectl logs --previous failed until the pod was in back-off",
    ],
    tested: "kind, Kubernetes v1.37.0",
    forWho: "Anyone who wants to see how the full guide works before paying for it.",
    note: "No email, no signup.",
    repo: "https://github.com/DeepBoda/kubernetes-crashloop-lab",
    demo: {
      title: "Try this one right now",
      code: `kubectl get pods -o 'custom-columns=NAME:.metadata.name,PHASE:.status.phase,LAST:.status.containerStatuses[0].lastState.terminated.reason,EXIT:.status.containerStatuses[0].lastState.terminated.exitCode,RESTARTS:.status.containerStatuses[0].restartCount'

NAME                             PHASE     LAST         EXIT   RESTARTS
cache-warmer-676bdc54f6-b2w97    Running   OOMKilled    137    5
db-migrate-657dcb95cd-s45rc      Running   Completed    0      5
orders-api-5c9f9944f9-tbghc      Running   Error        1      5
report-worker-66cc4877f7-jpbrt   Running   StartError   128    5
web-dc8fdcb94-26gqv              Running   Completed    0      6`,
      after:
        "All five say Running and all five are broken. LAST and EXIT tell you where to look: 1 means read the app's logs, 128 means the command is wrong, 137 means it ran out of memory. Keep the single quotes, zsh on a Mac trips over the [0] without them.",
    },
    next: { id: "k8s", text: "The full guide is 25 pages. It adds Pending, OOMKilled, 502 and 504 at the ingress, HPA not scaling, DNS and a dead node." },
  },
};
