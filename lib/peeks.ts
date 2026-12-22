/* Real pages from each guide, shown on /shop/<slug> so people can look inside
   before they pay. Files: public/shop/pages/<file>.webp and <file>-s.webp. */
export type Peek = { file: string; title: string; note: string };

export const PEEKS: Record<string, Peek[]> = {
  k8s: [
    { file: "k8s-3", title: "Start here: read the STATUS column", note: "start here" },
    { file: "k8s-6", title: "Pending: nothing has started yet", note: "a chart" },
    { file: "k8s-11", title: "OOMKilled: a silent kill, and how to get an error message", note: "real output" },
    { file: "k8s-14", title: "HPA not scaling", note: "another chart" },
  ],
  docker: [
    { file: "docker-4", title: "The container exits right away", note: "a chart" },
    { file: "docker-5", title: "What it looked like in the lab", note: "real output" },
    { file: "docker-8", title: "Up, mapped, and nothing answers", note: "another chart" },
    { file: "docker-22", title: "The commands, on one page", note: "keep this one open" },
  ],
  nginx: [
    { file: "nginx-3", title: "Start here: whose error page is it?", note: "start here" },
    { file: "nginx-4", title: "502 Bad Gateway", note: "a chart" },
    { file: "nginx-5", title: "The stale IP, step by step", note: "real output" },
    { file: "nginx-10", title: "The SPA 404s on refresh", note: "another chart" },
  ],
  bundle: [
    { file: "k8s-6", title: "Kubernetes: Pending, nothing has started yet", note: "Kubernetes" },
    { file: "docker-4", title: "Docker: the container exits right away", note: "Docker" },
    { file: "nginx-4", title: "Nginx: 502 Bad Gateway", note: "Nginx" },
    { file: "gateway-4", title: "Gateway API: the scoreboard, 16 checks", note: "Gateway API" },
  ],
  gateway: [
    { file: "gateway-2", title: "What happened, and whether it is you", note: "start here" },
    { file: "gateway-4", title: "The scoreboard, 16 checks", note: "what broke" },
    { file: "gateway-6", title: "A 3 second timeout became 50", note: "one finding" },
  ],
  kb16: [
    { file: "kb16-3", title: "Run the check. What did it say?", note: "start here" },
    { file: "kb16-5", title: "Ten names, three plugins", note: "who brought it" },
    { file: "kb16-6", title: "What each fix really fixed", note: "real output" },
    { file: "kb16-7", title: "RELRO, the check most posts skip", note: "another check" },
  ],
  apple: [
    { file: "apple-2", title: "Where is your app going? That picks the certificate.", note: "start here" },
    { file: "apple-5", title: "iOS: archive, export, upload. What it said", note: "a chart" },
    { file: "apple-6", title: "A brand new app that wouldn't build", note: "real output" },
  ],
  linux: [
    { file: "linux-5", title: "Who you are decides what you can do", note: "users, sudo" },
    { file: "linux-6", title: "Stopping a process: ask first, then force", note: "kill" },
    { file: "linux-7", title: "A service that comes back by itself", note: "systemd" },
    { file: "linux-10", title: "Listening is not the same as reachable", note: "ports" },
  ],
  play: [
    { file: "play-3", title: "Signing: what broke, and what it said", note: "a chart" },
    { file: "play-4", title: "What it looked like in the lab", note: "real output" },
    { file: "play-5", title: "Four checks on the bundle, two minutes", note: "before upload" },
  ],
  sampler: [
    { file: "sampler-2", title: "Start here: read the STATUS column", note: "start here" },
    { file: "sampler-3", title: "CrashLoopBackOff and its disguises", note: "a chart" },
    { file: "sampler-4", title: "What it looked like in the lab", note: "real output" },
    { file: "sampler-6", title: "The 14 commands, on one page", note: "print this one" },
  ],
};
