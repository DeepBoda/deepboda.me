import { INR, rupees } from "./inr";

/* What I sell. Checkout is Gumroad for now; to move to another payment
   provider later, change `buy` here and nothing else. Every "found" line is
   from the lab output that ships with the product. */

/* What a set of guides costs in rupees, bought one by one. */
const inrSum = (ids: string[]) => rupees(ids.reduce((n, id) => n + INR[id].inr, 0));

export type ShopItem = {
  id: string;
  name: string;
  what: string;
  found: string[];
  price: string;
  pages: string;
  buy: string;
  img: string;
  tint: string;
  best?: boolean;
  /* a second Gumroad option on the same product, e.g. a team license */
  team?: { label: string; price: string; buy: string };
  /* Free guides are downloaded straight from this site, no email asked.
     buy is "" when a free guide has no Gumroad listing. */
  files?: { label: string; href: string; size: string }[];
  /* the same line for visitors in India, where every price is in rupees */
  inrWhat?: string;
};

export const STORE = "https://deepboda.gumroad.com";

export const SHOP: ShopItem[] = [
  {
    id: "everything",
    name: "DevOps A to Z: the Everything Pack",
    what: "All 9 guides, every lab and 5 one-page cheat sheets in one download. Kubernetes, Docker, Nginx, Gateway API, Linux, Apple, Play and the Flutter 16 KB kit. $87 if you buy the paid ones one by one.",
    inrWhat: `All 9 guides, every lab and 5 one-page cheat sheets in one download. Kubernetes, Docker, Nginx, Gateway API, Linux, Apple, Play and the Flutter 16 KB kit. ${inrSum(["k8s", "docker", "nginx", "gateway", "apple", "kb16", "linux", "play"])} if you buy them one by one.`,
    found: [
      "9 PDFs, every lab folder, 5 cheat sheets, one START-HERE file",
      "Team option: everyone at one company, up to 10 people",
    ],
    price: "$49",
    pages: "9 guides + labs",
    buy: `${STORE}/l/devops-a-to-z?option=0rS_Z238ICwN3uDRhb9ZIQ%3D%3D`,
    team: {
      label: "Team license, up to 10 people",
      price: "$149",
      buy: `${STORE}/l/devops-a-to-z?option=cT7pS0tJzIyLJYHaaWszlw%3D%3D`,
    },
    img: "/shop/everything.webp",
    tint: "var(--l4)",
    best: true,
  },
  {
    id: "bundle",
    name: "DevOps Fix Bundle: all four, one download",
    what: "The Kubernetes, Docker and Nginx guides plus the Gateway API runbook, with all four labs. $60 if you buy them one by one.",
    inrWhat: `The Kubernetes, Docker and Nginx guides plus the Gateway API runbook, with all four labs. ${inrSum(["k8s", "docker", "nginx", "gateway"])} if you buy them one by one.`,
    found: [
      "4 PDFs and 4 lab folders",
      "Each PDF also on its own, if you only want one on your phone",
    ],
    price: "$39",
    pages: "4 guides",
    buy: `${STORE}/l/devops-break-fix-bundle`,
    img: "/shop/bundle.webp",
    tint: "var(--l1)",
  },
  {
    id: "play",
    name: "Play Store Release: Signed Right",
    what: "Free. Android release signing for Flutter apps, broken on purpose six ways, the four checks before upload, and Play's December 2026 rules.",
    inrWhat: "Android release signing for Flutter apps, broken on purpose six ways, the four checks before upload, and Play's December 2026 rules.",
    found: [
      "A fresh Flutter release build was signed with the debug key",
      "keytool ignored the key password I typed",
      "A 38.7\u00a0MB bundle was a 15.0\u00a0MB phone download",
    ],
    price: "Free",
    pages: "8 pages + lab",
    buy: `${STORE}/l/play-store-release-free`,
    files: [
      { label: "Download the PDF", href: "/free/play-store-release-signed-right.pdf", size: "8 pages, 1 MB" },
      { label: "PDF + lab", href: "/free/play-store-release-signed-right-with-lab.zip", size: "zip, 0.6 MB" },
    ],
    img: "/shop/play.webp",
    tint: "var(--l6)",
  },
  {
    id: "linux",
    name: "Linux A to Z",
    what: "Free. 13 short lessons on one real Ubuntu server, broken on purpose: files to firewall, ports to cron. Plus rules for a real box and an A to Z page.",
    inrWhat: "13 short lessons on one real Ubuntu server, broken on purpose: files to firewall, ports to cron. Plus rules for a real box and an A to Z page.",
    found: [
      "\"No space left\" on a disk that was 1% full",
      "pkill -f killed the shell that ran it",
      "A firewall drop took 5.003\u00a0s, a reject 0.0008\u00a0s",
    ],
    price: "Free",
    pages: "21 pages + lab",
    buy: "",
    files: [
      { label: "Download the PDF", href: "/free/linux-a-to-z.pdf", size: "21 pages, 2.3 MB" },
      { label: "PDF + lab", href: "/free/linux-a-to-z-with-lab.zip", size: "zip, 1.6 MB" },
    ],
    img: "/shop/linux.webp",
    tint: "var(--l3)",
  },
  {
    id: "kb16",
    name: "Flutter 16 KB Fix Kit",
    what: "From 1 Feb 2027 Play blocks updates without 16 KB support. Four scripts that find the old libraries and the plugin behind each, the fixes that worked, and a CI step so they don't come back.",
    found: [
      "The build passed and the app opened. 10 of 12 arm64 libraries were 4 KB",
      "\"Just set NDK 28\" fixed 2 of the 10",
      "7 of the 10 old libraries also failed Google's RELRO check",
    ],
    price: "$12",
    pages: "10 pages + 4 scripts",
    buy: `${STORE}/l/flutter-16kb-fix`,
    img: "/shop/kb16.webp",
    tint: "var(--l6)",
  },
  {
    id: "apple",
    name: "Apple Release: Signed, Notarized, Shipped",
    what: "iOS release, macOS notarization, and the certificates behind both. Apple's original Developer ID certificate authority expires on 1 Feb 2027.",
    found: [
      "A brand new Flutter app wouldn't build on Xcode 27.2",
      "macOS refused the .p12 that OpenSSL 3 exports by default",
      "The usual Podfile fix left 9 settings at iOS 13.0",
    ],
    price: "$15",
    pages: "14 pages + lab",
    buy: `${STORE}/l/apple-release`,
    img: "/shop/apple.webp",
    tint: "var(--l3)",
  },
  {
    id: "k8s",
    name: "Kubernetes Fix Guide",
    what: "CrashLoopBackOff, Pending, ImagePullBackOff, OOMKilled, 502 and 504 at the ingress, HPA that won't scale, a dead node. Now with a plain-words note and a try-it list on every chart.",
    found: [
      "OOM kills never showed up in Events",
      "A 2 second ingress timeout took 6.02\u00a0s, because of retries",
      "Pods on a dead node still said Running after 338\u00a0s",
    ],
    price: "$12",
    pages: "25 pages + kind lab",
    buy: `${STORE}/l/k8s-break-fix`,
    img: "/shop/k8s.webp",
    tint: "var(--l2)",
  },
  {
    id: "docker",
    name: "Docker Fix Guide",
    what: "Container exits, port not working, can't reach the database, permission denied, huge image, disk full. Now with a plain-words note and a try-it list on every chart.",
    found: [
      "docker stop waited 3.2\u00a0s, not the 10\u00a0s every blog says",
      "Same app: 1.88\u00a0GB image, then 244\u00a0MB",
      "Logs with no limit hit 1.7\u00a0GB in 2\u00a0minutes",
    ],
    price: "$12",
    pages: "25 pages + lab",
    buy: `${STORE}/l/docker-break-fix`,
    img: "/shop/docker.webp",
    tint: "var(--l3)",
  },
  {
    id: "nginx",
    name: "Nginx Fix Guide",
    what: "502 Bad Gateway, 504 timeout, 413 on upload, 403, redirect loop, React or SPA 404 on refresh, WebSockets. Now with a plain-words note and a try-it list on every chart.",
    found: [
      "A 3\u00a0s timeout made the user wait 6.02\u00a0s",
      "nginx kept sending traffic to a dead container's old IP",
      "The usual SPA fix served index.html for a missing JS file",
    ],
    price: "$12",
    pages: "25 pages + lab",
    buy: `${STORE}/l/nginx-break-fix`,
    img: "/shop/nginx.webp",
    tint: "var(--l4)",
  },
  {
    id: "gateway",
    name: "Ingress NGINX to Gateway API runbook",
    what: "ingress-nginx stopped getting security fixes in March 2026. 11 real Ingresses through ingress2gateway and Envoy Gateway, and what broke.",
    found: [
      "Basic auth was dropped: the admin page answered 200 with no password",
      "A 3\u00a0s timeout became 50\u00a0s after conversion",
      "A leftover admission webhook blocked every new Ingress",
    ],
    price: "$24",
    pages: "14 pages + lab",
    buy: `${STORE}/l/ingress-nginx-to-gateway-api`,
    img: "/shop/gateway.webp",
    tint: "var(--l5)",
  },
  {
    id: "sampler",
    name: "Kubernetes Fix Guide: free sampler",
    what: "Your pod keeps restarting, or it can't pull its image. Two charts from the Kubernetes guide, a try-it list for your laptop, and the 14 kubectl commands I actually use.",
    found: ["CrashLoopBackOff and ImagePullBackOff, start to fix"],
    price: "Free",
    pages: "7 pages + lab",
    buy: `${STORE}/l/k8s-break-fix-free`,
    files: [
      { label: "Download the PDF", href: "/free/kubernetes-break-fix-free-sampler.pdf", size: "7 pages, 1.2 MB" },
      { label: "Lab YAML", href: "/free/kubernetes-break-fix-sampler-lab.zip", size: "zip, 6 KB" },
    ],
    img: "/shop/sampler.webp",
    tint: "var(--l6)",
  },
];
