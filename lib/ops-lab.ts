/* Scenarios for /play/lab. A small traffic model, and per scenario: what breaks,
   what each command does to the model, and what the terminal shows. */

export type PodState = "ok" | "crash" | "oom" | "boot";
export type Pod = { id: string; ver: "v1" | "v2"; st: PodState; t: number; mem: number; load: number; cap: number };
export type Lvl = "info" | "warn" | "err";
export type Outcome = "fix" | "partial" | "none" | "worse" | "info" | "pick";
export type NodeId = "users" | "lb" | "pods" | "cache" | "db";

export type Sim = {
  t: number;
  incidentAt: number;
  phase: "calm" | "live" | "won" | "lost";
  demand: number;
  target: number;
  pods: Pod[];
  cert: boolean;
  stale: number;
  disk: number;
  dbUp: boolean;
  v2bug: boolean;
  split: number | null;
  err: number;
  p95: number | null;
  hist: { err: number[]; p95: number[]; rps: number[] };
  failed: number;
  okFor: number;
  fixedAt: number | null;
  logs: { t: number; s: string; l: Lvl }[];
  term: string[];
  busy: { id: string; label: string; start: number; end: number } | null;
  used: { id: string; label: string; out: Outcome; say: string }[];
  f: Record<string, number>;
};

export type Action = {
  id: string;
  label: string;
  cmd: string;
  secs: number;
  start?: (s: Sim) => void;
  run: (s: Sim) => Outcome;
  say: string;
};

export type Scenario = {
  id: string;
  title: string;
  tag: string;
  level: 1 | 2 | 3;
  blurb: string;
  alert: string;
  lbName: string;
  setup?: (s: Sim) => void;
  hit: (s: Sim) => void;
  tick?: (s: Sim, dt: number) => void;
  solved: (s: Sim) => boolean;
  actions: Action[];
  inspect: Partial<Record<NodeId, (s: Sim) => string[]>>;
  lesson: string;
  read?: [string, string];
};

export const PER = 70;
let seq = 0;
const hex = () => (0x1000 + ((seq++ * 7919) % 0xefff)).toString(16);

export function pod(ver: "v1" | "v2" = "v1", st: PodState = "ok"): Pod {
  return { id: `api-${hex()}`, ver, st, t: st === "boot" ? 3 : 0, mem: 150 + Math.random() * 200, load: 0, cap: PER };
}

export function fresh(): Sim {
  return {
    t: 0, incidentAt: 4, phase: "calm", demand: 150, target: 150,
    pods: [pod(), pod(), pod()], cert: true, stale: 0, disk: 41, dbUp: true, v2bug: false, split: null,
    err: 0, p95: 90, hist: { err: [], p95: [], rps: [] }, failed: 0, okFor: 0, fixedAt: null,
    logs: [], term: [], busy: null, used: [], f: {},
  };
}

export const log = (s: Sim, line: string, l: Lvl = "info") => {
  s.logs.push({ t: s.t, s: line, l });
  if (s.logs.length > 40) s.logs.shift();
};

const podTable = (s: Sim) => [
  "$ kubectl get pods -l app=api",
  "NAME            READY  STATUS             RESTARTS",
  ...s.pods.map((p) => {
    const st = p.st === "ok" ? "Running" : p.st === "boot" ? "ContainerCreating" : p.st === "oom" ? "OOMKilled" : "CrashLoopBackOff";
    const rdy = p.st === "ok" ? "1/1" : "0/1";
    return `${p.id.padEnd(16)}${rdy.padEnd(7)}${st.padEnd(19)}${p.st === "ok" || p.st === "boot" ? 0 : 4}`;
  }),
];

const curl = (code: number, ms: number) => [`$ curl -s -o /dev/null -w '%{http_code} %{time_total}s' https://api.example.com/health`, `${code} ${(ms / 1000).toFixed(3)}s`];

export const SCENARIOS: Scenario[] = [
  {
    id: "bad-deploy",
    title: "The deploy that never started",
    tag: "Kubernetes",
    level: 1,
    blurb: "A new version rolls out. One pod after another stops answering.",
    alert: "5xx above 5% on api, right after a deploy",
    lbName: "ingress",
    hit: (s) => {
      s.pods[0] = pod("v2", "crash");
      s.f.v2 = 1;
      log(s, "deployment.apps/api image updated to api:2.4.0");
      log(s, "Back-off restarting failed container api in pod " + s.pods[0].id, "err");
    },
    tick: (s, dt) => {
      s.f.roll = (s.f.roll || 0) + dt;
      if (s.f.v2 && s.f.roll > 9 && s.pods.filter((p) => p.ver === "v2").length < 2) {
        s.f.roll = 0;
        const i = s.pods.findIndex((p) => p.ver === "v1");
        if (i >= 0) { s.pods[i] = pod("v2", "crash"); log(s, "Back-off restarting failed container api in pod " + s.pods[i].id, "err"); }
      }
    },
    solved: (s) => !s.f.v2 && s.pods.every((p) => p.st === "ok"),
    actions: [
      { id: "logs", label: "Read the crashing pod's logs", cmd: "kubectl logs deploy/api --previous", secs: 2, run: (s) => { s.term = ["$ kubectl logs api-" + "6c8d --previous", "node:internal/modules/cjs/loader:1228", "Error: Cannot find module '/app/config/production.json'", "    at Module._resolveFilename", "    code: 'MODULE_NOT_FOUND'"]; return "info"; }, say: "The new image is missing a config file. It will never start." },
      { id: "undo", label: "Roll back the Deployment", cmd: "kubectl rollout undo deployment/api", secs: 6, run: (s) => { s.f.v2 = 0; s.pods = s.pods.map(() => pod("v1", "boot")); log(s, "deployment.apps/api rolled back"); return "fix"; }, say: "Back on the version that worked. One command." },
      { id: "scale", label: "Scale up to 6 pods", cmd: "kubectl scale deployment/api --replicas=6", secs: 5, run: (s) => { while (s.pods.length < 6) s.pods.push(pod(s.f.v2 ? "v2" : "v1", s.f.v2 ? "crash" : "boot")); return s.f.v2 ? "worse" : "none"; }, say: "The Deployment template is the broken version, so every new pod crashes too." },
      { id: "delete", label: "Delete the crashing pod", cmd: "kubectl delete pod -l app=api,version=2.4.0", secs: 3, run: (s) => { s.pods = s.pods.map((p) => (p.ver === "v2" ? pod("v2", "crash") : p)); return "none"; }, say: "The ReplicaSet makes a new one from the same broken image." },
      { id: "db", label: "Restart the database", cmd: "sudo systemctl restart postgresql", secs: 7, start: (s) => { s.dbUp = false; log(s, "FATAL: the database system is shutting down", "err"); }, run: (s) => { s.dbUp = true; log(s, "database system is ready to accept connections"); return "worse"; }, say: "The database was fine. Seven seconds of total outage on top." },
    ],
    inspect: {
      pods: podTable,
      lb: (s) => ["$ kubectl logs -n ingress deploy/ingress-nginx | tail -2", `"GET /api/orders HTTP/1.1" ${s.err > 0.01 ? 502 : 200} 0.004`, `"POST /api/cart HTTP/1.1" ${s.err > 0.01 ? 502 : 200} 0.003`],
      db: () => ["$ pg_isready -h db", "db:5432 - accepting connections"],
      users: (s) => curl(s.err > 0.3 ? 502 : 200, 140),
    },
    lesson: "The new image could not start. Rolling back takes one command and a few seconds. Scaling a broken Deployment only makes more broken pods. A readiness probe would have kept the crashing pod out of the load balancer.",
    read: ["/writing/crashloop-says-running", "Five broken pods. Kubernetes said Running for all five."],
  },
  {
    id: "oom",
    title: "Exit code 137",
    tag: "Kubernetes",
    level: 2,
    blurb: "Under real load the pods keep dying and coming back. Nothing in the app log.",
    alert: "Pod restarts climbing on api, 5xx at 20%",
    lbName: "ingress",
    setup: (s) => { s.demand = s.target = 175; s.f.limit = 512; s.pods.forEach((p, i) => (p.mem = 390 - i * 80)); },
    hit: (s) => { s.f.on = 1; log(s, "traffic up after the morning push notification", "warn"); },
    tick: (s, dt) => {
      if (!s.f.on) return;
      for (const p of s.pods) {
        if (p.st !== "ok") continue;
        p.mem += (640 - p.mem) * 0.28 * dt;
        if (p.mem >= s.f.limit) {
          p.st = "oom"; p.t = 4; s.f.kills = (s.f.kills || 0) + 1;
          log(s, `${p.id}: OOMKilled, exit code 137, restarting`, "err");
        }
      }
    },
    solved: (s) => s.f.limit >= 1024 && s.pods.every((p) => p.st === "ok"),
    actions: [
      { id: "describe", label: "Describe a restarting pod", cmd: "kubectl describe pod -l app=api | grep -A4 'Last State'", secs: 2, run: (s) => { s.term = ["$ kubectl describe pod " + s.pods[0].id, "    Last State:     Terminated", "      Reason:       OOMKilled", "      Exit Code:    137", "    Limits:", "      memory:  512Mi"]; return "info"; }, say: "OOMKilled, 137. The kernel killed it at the 512Mi limit." },
      { id: "limit", label: "Raise the memory limit to 1Gi", cmd: "kubectl set resources deployment/api --limits=memory=1Gi", secs: 8, run: (s) => { s.f.limit = 1024; s.pods = s.pods.map(() => pod("v1", "boot")); return "fix"; }, say: "Under load it needs about 640Mi. Now it fits." },
      { id: "restart", label: "Restart all pods", cmd: "kubectl rollout restart deployment/api", secs: 6, run: (s) => { s.pods = s.pods.map(() => pod("v1", "boot")); return "none"; }, say: "Fresh pods start small, then grow back to the limit in seconds." },
      { id: "scale", label: "Scale up to 6 pods", cmd: "kubectl scale deployment/api --replicas=6", secs: 5, run: (s) => { while (s.pods.length < 6) s.pods.push(pod("v1", "boot")); return "partial"; }, say: "More pods hide it, each still dies at 512Mi. Double the bill for the same bug." },
      { id: "flush", label: "Flush the cache", cmd: "redis-cli FLUSHALL", secs: 2, run: (s) => { s.f.cold = s.t + 12; log(s, "cache miss rate 100%, database load up", "warn"); return "worse"; }, say: "Every read now goes to the database. Slower for everyone, no fewer kills." },
    ],
    inspect: {
      pods: (s) => ["$ kubectl top pods -l app=api", "NAME            CPU   MEMORY", ...s.pods.map((p) => `${p.id.padEnd(16)}${(120 + Math.round(p.load)).toString().padEnd(6)}${p.st === "ok" ? Math.round(p.mem) + "Mi" : "-"}`), `limit: ${s.f.limit}Mi`],
      db: () => ["$ pg_isready -h db", "db:5432 - accepting connections"],
      cache: (s) => ["$ redis-cli info stats | grep keyspace", (s.f.cold || 0) > s.t ? "keyspace_hits:120 keyspace_misses:48210" : "keyspace_hits:91844 keyspace_misses:2104"],
    },
    lesson: "Exit code 137 is the kernel killing the container at its memory limit, so the app never gets to log anything. Restarting buys seconds. Give it the memory it actually uses under load, then find out why it uses that much.",
    read: ["/writing/crashloop-says-running", "Five broken pods. Kubernetes said Running for all five."],
  },
  {
    id: "stale-ip",
    title: "The app is fine. nginx is not.",
    tag: "nginx",
    level: 2,
    blurb: "Autoscaling replaced one instance. A third of requests still go to the old address.",
    alert: "502 on a third of requests, every app instance healthy",
    lbName: "nginx",
    hit: (s) => {
      s.stale = 0.34;
      log(s, "autoscaling: replaced app-2 (10.0.1.23 -> 10.0.1.57) after a failed health check");
      log(s, 'connect() failed (111: Connection refused) while connecting to upstream, upstream: "http://10.0.1.23:3000/"', "err");
    },
    tick: (s) => { if (s.stale > 0 && Math.random() < 0.03) log(s, 'connect() failed (111: Connection refused), upstream: "http://10.0.1.23:3000/"', "err"); },
    solved: (s) => s.stale === 0,
    actions: [
      { id: "errlog", label: "Read nginx's error log", cmd: "tail -n 2 /var/log/nginx/error.log", secs: 1, run: (s) => { s.term = ["$ tail -n 2 /var/log/nginx/error.log", '[error] connect() failed (111: Connection refused) while connecting to upstream, upstream: "http://10.0.1.23:3000/"', "$ dig +short app.internal", "10.0.1.11", "10.0.1.57", "10.0.1.42"]; return "info"; }, say: "nginx is sending to 10.0.1.23. DNS no longer has that address." },
      { id: "reload", label: "Reload nginx", cmd: "sudo nginx -t && sudo nginx -s reload", secs: 2, run: (s) => { s.stale = 0; log(s, "nginx: signal process started, upstreams re-resolved"); return "fix"; }, say: "nginx resolves upstream names when it loads the config. A reload picks up the new address." },
      { id: "refresh", label: "Replace all app instances", cmd: "aws autoscaling start-instance-refresh --auto-scaling-group-name app", secs: 8, run: (s) => { s.stale = 1; log(s, "instance refresh: 3 of 3 replaced, all new addresses", "warn"); return "worse"; }, say: "Now every address nginx holds is gone. The app was never the problem." },
      { id: "timeout", label: "Raise proxy_connect_timeout", cmd: "sed -i 's/connect_timeout 3s/connect_timeout 10s/' api.conf", secs: 2, run: () => "none", say: "Refused is instant. Waiting longer for a dead address changes nothing." },
      { id: "scale", label: "Add two app instances", cmd: "aws autoscaling set-desired-capacity --auto-scaling-group-name app --desired-capacity 5", secs: 8, run: () => "none", say: "nginx doesn't know about them either until it re-resolves." },
    ],
    inspect: {
      lb: (s) => ["$ sudo nginx -T | grep -A3 'upstream api'", "upstream api {", "    server app.internal:3000;", "}", s.stale > 0 ? "# resolved once at startup: 10.0.1.11 10.0.1.23 10.0.1.42" : "# resolved at reload: 10.0.1.11 10.0.1.57 10.0.1.42"],
      pods: () => ["$ for h in 10.0.1.11 10.0.1.57 10.0.1.42; do curl -s -o /dev/null -w \"$h %{http_code}\\n\" http://$h:3000/health; done", "10.0.1.11 200", "10.0.1.57 200", "10.0.1.42 200"],
      users: (s) => curl(s.stale > 0 && Math.random() < s.stale ? 502 : 200, 120),
    },
    lesson: "nginx resolves the upstream name once, when it starts or reloads, and keeps those addresses. The instance moved and nginx kept sending to the old one. A reload fixes it now. For good, use a resolver with valid= and a variable in proxy_pass so it re-resolves on its own.",
    read: ["/writing/nginx-502-five-kinds", "Five kinds of 502. The error log names each one."],
  },
  {
    id: "disk",
    title: "Reads work. Writes don't.",
    tag: "Linux",
    level: 1,
    blurb: "Health checks are green. Every order fails to save.",
    alert: "500s on POST /orders, health check green",
    lbName: "nginx",
    setup: (s) => { s.disk = 93; },
    tick: (s, dt) => { if (s.phase === "calm") s.disk = Math.min(99, s.disk + dt * 1.4); },
    hit: (s) => {
      s.disk = 100;
      log(s, 'ERROR: could not extend file "base/16384/24576": No space left on device', "err");
      log(s, "HINT: Check free disk space.", "warn");
    },
    solved: (s) => s.disk < 90 && s.dbUp,
    actions: [
      { id: "df", label: "Check disk space", cmd: "df -h /var/lib/postgresql", secs: 1, run: (s) => { s.term = ["$ df -h /var/lib/postgresql", "Filesystem      Size  Used Avail Use% Mounted on", `/dev/nvme1n1     50G   ${Math.round(s.disk / 2)}G  ${50 - Math.round(s.disk / 2)}G ${Math.round(s.disk)}% /var/lib/postgresql`]; return "info"; }, say: "The data volume is full." },
      { id: "du", label: "Find what filled it", cmd: "sudo du -sh /var/lib/postgresql/16/main/* | sort -h | tail -3", secs: 3, run: (s) => { s.term = ["$ sudo du -sh /var/lib/postgresql/16/main/* | sort -h | tail -3", "2.1G  /var/lib/postgresql/16/main/pg_wal", "16G   /var/lib/postgresql/16/main/base", "31G   /var/lib/postgresql/16/main/log"]; return "info"; }, say: "31 GB of logs on the data volume." },
      { id: "clean", label: "Delete old Postgres logs", cmd: "sudo find /var/lib/postgresql/16/main/log -name '*.log' -mtime +1 -delete", secs: 4, run: (s) => { s.disk = 38; if (!s.dbUp) { s.dbUp = true; log(s, "database system is ready to accept connections"); } return "fix"; }, say: "Back to 38%. Writes work again." },
      { id: "grow", label: "Grow the volume to 100 GB", cmd: "aws ec2 modify-volume --volume-id vol-0db --size 100 && sudo resize2fs /dev/nvme1n1", secs: 14, run: (s) => { s.disk = 50; if (!s.dbUp) s.dbUp = true; return "partial"; }, say: "Works, slower, and the logs keep growing into the new space." },
      { id: "restart", label: "Restart Postgres", cmd: "sudo systemctl restart postgresql", secs: 6, start: (s) => { s.dbUp = false; log(s, "FATAL: the database system is shutting down", "err"); }, run: (s) => { if (s.disk >= 100) { log(s, 'FATAL: could not write lock file "postmaster.pid": No space left on device', "err"); return "worse"; } s.dbUp = true; return "none"; }, say: "With a full disk it can't even write its lock file. Now reads are down too." },
    ],
    inspect: {
      db: (s) => [`$ df -h /var/lib/postgresql | tail -1`, `/dev/nvme1n1  50G  ${Math.round(s.disk / 2)}G  ${50 - Math.round(s.disk / 2)}G ${Math.round(s.disk)}% /var/lib/postgresql`, s.dbUp ? "postgres: running" : "postgres: stopped"],
      pods: (s) => ["$ kubectl logs deploy/api | tail -2", s.disk >= 100 ? "POST /orders 500 error: could not extend file: No space left on device" : "POST /orders 201", "GET /health 200"],
      users: () => curl(200, 95),
    },
    lesson: "Reads kept working, so the health check stayed green while every write failed. Postgres logs lived on the data volume and filled it. Delete or ship old logs, keep logs and data on different volumes, and alert at 80%, not at 100%.",
  },
  {
    id: "spike",
    title: "09:15, market open",
    tag: "Capacity",
    level: 3,
    blurb: "Traffic goes from 150 to 400 requests a second in under a minute.",
    alert: "p95 above 2 s on api, 5xx climbing",
    lbName: "nginx",
    hit: (s) => { s.target = 400; log(s, "09:15:00 market open", "warn"); log(s, "upstream timed out (110: Connection timed out) while reading response header from upstream", "err"); },
    solved: (s) => s.pods.filter((p) => p.st === "ok").length * PER >= s.demand && s.demand >= 380,
    actions: [
      { id: "top", label: "Look at an app host", cmd: "uptime && top -bn1 | head -12", secs: 2, run: (s) => { s.term = ["$ uptime", " 09:15:41 up 41 days, load average: 14.21, 9.80, 4.12", "$ nproc", "4", "  PID USER  %CPU %MEM COMMAND", " 2291 app   392.0 31.4 node dist/main.js"]; return "info"; }, say: "Load 14 on 4 cores. Not a bug, not enough machines." },
      { id: "scale", label: "Scale out to 6 instances", cmd: "aws autoscaling set-desired-capacity --auto-scaling-group-name app --desired-capacity 6", secs: 9, run: (s) => { while (s.pods.length < 6) s.pods.push(pod("v1", "boot")); return "fix"; }, say: "Six instances carry 420 a second. Takes a minute for real, so do it before 09:15 next time." },
      { id: "rate", label: "Rate limit at nginx", cmd: "limit_req zone=api burst=20 nodelay; nginx -s reload", secs: 3, run: (s) => { s.f.rl = 1; return "partial"; }, say: "The ones that get in are fast again. The rest get 429. Fewer angry users, same missing capacity." },
      { id: "restart", label: "Restart the app", cmd: "sudo systemctl restart api", secs: 5, start: (s) => { s.pods.forEach((p) => { p.st = "boot"; p.t = 5; }); }, run: () => "worse", say: "Five seconds of nothing, then the same overload." },
      { id: "dbsize", label: "Upsize the database", cmd: "aws rds modify-db-instance --db-instance-class db.r6g.2xlarge --apply-immediately", secs: 10, run: () => "none", say: "The database was at 30% CPU. The app hosts were the bottleneck." },
    ],
    inspect: {
      pods: (s) => ["$ for h in $(app-hosts); do ssh $h uptime; done", ...s.pods.map((p, i) => `app-${i + 1}: load average: ${(p.load / PER * 4).toFixed(2)}`)],
      db: () => ["$ aws cloudwatch get-metric-statistics --metric-name CPUUtilization", "Average: 31.2"],
      lb: (s) => ["$ tail -1 /var/log/nginx/access.log", `"GET /api/quotes HTTP/1.1" ${s.err > 0.02 ? 504 : 200} rt=${((s.p95 || 90) / 1000).toFixed(3)}`],
    },
    lesson: "Nothing was broken. Capacity was sized for the average, not for 09:15. Scaling out fixed it in minutes. The real fix is scheduled scaling ten minutes before the spike, and not running everything on the same few boxes.",
    read: ["/writing/one-service-took-everything", "The night one service took everything with it"],
  },
  {
    id: "cert",
    title: "The quietest outage",
    tag: "TLS",
    level: 1,
    blurb: "The app is healthy and idle. Users can't connect at all.",
    alert: "Synthetic check failing on https://api.example.com",
    lbName: "nginx",
    hit: (s) => { s.cert = false; log(s, "synthetic check: https://api.example.com/health FAILED: certificate has expired", "err"); log(s, "api: 0 requests in the last 60 s", "warn"); },
    solved: (s) => s.cert,
    actions: [
      { id: "check", label: "Check the certificate dates", cmd: "echo | openssl s_client -connect api.example.com:443 2>/dev/null | openssl x509 -noout -dates", secs: 2, run: (s) => { s.term = ["$ echo | openssl s_client -connect api.example.com:443 2>/dev/null | openssl x509 -noout -dates", "notBefore=Dec 14 00:00:00 2025 GMT", "notAfter=Mar 14 00:00:00 2026 GMT", "$ date -u", "Sat Mar 14 06:12:44 UTC 2026"]; return "info"; }, say: "Expired this morning." },
      { id: "renew", label: "Renew and reload", cmd: "sudo certbot renew --cert-name api.example.com && sudo nginx -s reload", secs: 6, run: (s) => { s.cert = true; log(s, "certbot: renewed, valid until Jun 12 2026"); return "fix"; }, say: "New certificate, nginx reloaded, handshakes work again." },
      { id: "restart", label: "Restart the app", cmd: "kubectl rollout restart deployment/api", secs: 6, run: () => "none", say: "The app never saw a single failed request. TLS ends at nginx." },
      { id: "undo", label: "Roll back the last deploy", cmd: "kubectl rollout undo deployment/api", secs: 6, run: () => "none", say: "Nothing was deployed. The calendar did this." },
      { id: "scale", label: "Scale up", cmd: "kubectl scale deployment/api --replicas=6", secs: 5, run: (s) => { while (s.pods.length < 6) s.pods.push(pod("v1", "boot")); return "none"; }, say: "More idle pods." },
    ],
    inspect: {
      users: (s) => s.cert ? curl(200, 110) : ["$ curl -sv https://api.example.com/health", "* SSL certificate problem: certificate has expired", "curl: (60) SSL certificate problem: certificate has expired"],
      lb: (s) => ["$ sudo openssl x509 -in /etc/letsencrypt/live/api.example.com/cert.pem -noout -enddate", s.cert ? "notAfter=Jun 12 00:00:00 2026 GMT" : "notAfter=Mar 14 00:00:00 2026 GMT", "$ systemctl list-timers | grep certbot", s.cert ? "certbot.timer  active" : "(nothing: the renew timer was never enabled on this host)"],
      pods: () => ["$ kubectl top pods -l app=api", "api-*   4m   140Mi   (idle)"],
    },
    lesson: "The app looked like a quiet night because no request reached it. TLS failed at the edge. Watch certificate expiry as a metric, renew at 30 days left, and check that the renew timer actually exists on the host.",
  },
  {
    id: "ship",
    title: "Ship v2: rolling, blue/green or canary",
    tag: "Deployments",
    level: 2,
    blurb: "Version 2.4.0 has a bug that fails checkout. You don't know that yet. Pick how to ship it.",
    alert: "Release window open: ship api 2.4.0",
    lbName: "ingress",
    setup: (s) => { s.v2bug = true; s.pods = [pod(), pod(), pod(), pod()]; s.incidentAt = 2; },
    hit: (s) => { log(s, "release api 2.4.0 approved, choose a strategy"); },
    tick: (s, dt) => {
      if (s.f.mode === 1 && s.f.rolling) {
        s.f.step = (s.f.step || 0) + dt;
        if (s.f.step > 5) {
          s.f.step = 0;
          const i = s.pods.findIndex((p) => p.ver === "v1");
          if (i >= 0) { s.pods[i] = pod("v2", "boot"); s.pods[i].t = 2; log(s, `rolling update: ${s.pods.filter((p) => p.ver === "v2").length} of ${s.pods.length} pods on 2.4.0`); }
          else s.f.rolling = 0;
        }
      }
      if (s.f.mode === 3 && s.split && s.split > 0) {
        s.f.analysis = (s.f.analysis || 0) + dt;
        if (s.f.analysis > 10) {
          s.split = 0; s.pods = s.pods.filter((p) => p.ver === "v1");
          log(s, "canary analysis: error rate 100% > 1% threshold, rollout aborted, traffic back on 2.3.9", "warn");
          s.used.push({ id: "auto", label: "Canary analysis aborted the rollout", out: "fix", say: "Nobody had to wake up." });
        }
      }
    },
    solved: (s) => !!s.f.mode && !s.pods.some((p) => p.ver === "v2") && (s.split === null || s.split === 0),
    actions: [
      { id: "rolling", label: "Rolling update", cmd: "kubectl set image deployment/api api=api:2.4.0", secs: 1, run: (s) => { if (s.f.mode) return "none"; s.f.mode = 1; s.f.rolling = 1; s.f.step = 5; return "pick"; }, say: "One pod at a time. Each new pod takes its share of real traffic." },
      { id: "bluegreen", label: "Blue/green switch", cmd: "kubectl patch service api -p '{\"spec\":{\"selector\":{\"color\":\"green\"}}}'", secs: 1, run: (s) => { if (s.f.mode) return "none"; s.f.mode = 2; s.pods.push(pod("v2"), pod("v2"), pod("v2"), pod("v2")); s.split = 1; log(s, "service api now selects color=green (2.4.0)"); return "pick"; }, say: "All traffic moves at once. So does all the damage, and so does the way back." },
      { id: "canary", label: "Canary at 10%", cmd: "kubectl argo rollouts set image api api=api:2.4.0", secs: 1, run: (s) => { if (s.f.mode) return "none"; s.f.mode = 3; s.pods.push(pod("v2")); s.split = 0.1; log(s, "canary: 10% of traffic on 2.4.0, analysis running"); return "pick"; }, say: "One in ten requests hit the new version while an analysis watches the error rate." },
      { id: "back", label: "Roll back", cmd: "kubectl rollout undo deployment/api", secs: 3, run: (s) => {
        if (!s.f.mode) return "none";
        if (s.f.mode === 2) { s.split = 0; s.pods = s.pods.filter((p) => p.ver === "v1"); return "fix"; }
        s.f.rolling = 0; s.split = s.split === null ? null : 0; s.pods = s.pods.map((p) => (p.ver === "v2" ? pod("v1", "boot") : p)).slice(0, 4);
        return "fix";
      }, say: "Back on 2.3.9." },
    ],
    inspect: {
      pods: (s) => ["$ kubectl get pods -L version", "NAME            STATUS    VERSION", ...s.pods.map((p) => `${p.id.padEnd(16)}${(p.st === "ok" ? "Running" : "Starting").padEnd(10)}${p.ver === "v2" ? "2.4.0" : "2.3.9"}`)],
      users: (s) => ["$ curl -s -X POST https://shop.example.com/api/checkout -w ' %{http_code}'", s.err > 0.5 ? '{"error":"TypeError: Cannot read properties of undefined (reading \'currency\')"} 500' : '{"order":"ord_81x"} 201'],
    },
    lesson: "Same bug, three blast radii. Rolling sends real users to each new pod as it comes up, and rolling back is gradual too. Blue/green fails everyone at once but switches back in a second. A canary with automated analysis limits it to a slice and aborts on its own.",
  },
];
