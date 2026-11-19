/* The on-call game. Every round is a failure I have either fixed or written
   about on this site. The evidence is what you would actually see. */

export type Layer = "edge" | "balancer" | "cluster" | "app" | "data" | "machine";

export const LAYER_META: Record<Layer, { n: string; name: string; tint: string }> = {
  edge: { n: "01", name: "Edge", tint: "var(--l1)" },
  balancer: { n: "02", name: "Load balancer", tint: "var(--l2)" },
  cluster: { n: "03", name: "Cluster", tint: "var(--l3)" },
  app: { n: "04", name: "App", tint: "var(--l4)" },
  data: { n: "05", name: "Data", tint: "var(--l5)" },
  machine: { n: "06", name: "Machine", tint: "var(--l6)" },
};

export type Round = {
  id: string;
  layer: Layer;
  time: string;
  alert: string;
  source: string;
  evidence: string[];
  clue: string[];
  question: string;
  options: string[];
  answer: number;
  why: string;
  fix: string[];
  read?: { href: string; label: string };
};

export const ROUNDS: Round[] = [
  {
    id: "cert",
    layer: "edge",
    time: "Sun 06:12",
    source: "Synthetic check",
    alert: "https://app: TLS handshake failed from 3 of 3 regions",
    evidence: [
      "$ curl -sI https://app.example.com",
      "curl: (60) SSL certificate problem: certificate has expired",
      "",
      "$ git log --oneline -1 deploy/",
      "4f1c2ab  release 2.14.0   (Thursday)",
    ],
    clue: [
      "$ echo | openssl s_client -connect app.example.com:443 2>/dev/null \\",
      "    | openssl x509 -noout -enddate",
      "notAfter=Nov 15 23:59:59 2026 GMT",
    ],
    question: "Nothing was deployed since Thursday. What broke?",
    options: [
      "Thursday's release has a bad build",
      "The certificate expired, and renewal was never automated",
      "DNS is still propagating",
      "The CDN is having a regional outage",
    ],
    answer: 1,
    why: "Nothing changed. The certificate expired. It is never in the deploy log, which is why the first forty minutes usually go into reading deploy history that has nothing to do with it.",
    fix: [
      "Renew now, then move the certificate to ACM so it renews itself",
      "Alert on days to expiry, not on the expiry",
    ],
    read: { href: "/writing/where-it-breaks", label: "Where it actually breaks" },
  },
  {
    id: "http2",
    layer: "balancer",
    time: "Tue 11:40",
    source: "Frontend team",
    alert: "Mobile pages load slow. Browser says every request is HTTP/1.1",
    evidence: [
      "$ curl -sI --http2 https://www.example.com | head -1",
      "HTTP/1.1 200 OK",
      "",
      "$ kubectl get svc -n ingress-nginx",
      "NAME                       TYPE           EXTERNAL-IP",
      "ingress-nginx-controller   LoadBalancer   a1b2c3.elb.ap-south-1.amazonaws.com",
    ],
    clue: [
      "service.beta.kubernetes.io/aws-load-balancer-type: nlb",
      "service.beta.kubernetes.io/aws-load-balancer-ssl-cert: arn:aws:acm:ap-south-1:<account>:certificate/<id>",
    ],
    question: "The app supports HTTP/2. Why does the browser never get it?",
    options: [
      "Node.js does not support HTTP/2",
      "CloudFront is downgrading the protocol",
      "TLS ends on a layer 4 NLB that never offers h2, so the browser falls back",
      "The ACM certificate is the wrong type",
    ],
    answer: 2,
    why: "The certificate sat on a layer 4 network load balancer in front of ingress-nginx. TLS ended there with no h2 on offer, so every browser fell back to HTTP/1.1, whatever the app behind it supported.",
    fix: [
      "Put the frontend behind an ALB through the AWS Load Balancer Controller, with HTTP/2 on",
      "Trap: annotating a Service as type alb does nothing. It has to be an Ingress",
    ],
  },
  {
    id: "healthcheck",
    layer: "balancer",
    time: "Wed 21:05",
    source: "CloudWatch",
    alert: "ALB HealthyHostCount = 0. All 6 targets unhealthy at 21:04:31",
    evidence: [
      "target  i-0a..  unhealthy  Health checks failed  21:04:31",
      "target  i-0b..  unhealthy  Health checks failed  21:04:31",
      "target  i-0c..  unhealthy  Health checks failed  21:04:31",
      "+ 3 more targets, same second",
      "",
      "health check path: /health   timeout: 5s",
    ],
    clue: [
      "// routes/health.js",
      "app.get('/health', async (req, res) => {",
      "  await db.query('SELECT count(*) FROM orders')",
      "  res.send('ok')",
      "})",
      "",
      "rds slow query log: 21:04:20  9.8s  SELECT count(*) FROM orders",
    ],
    question: "Six healthy servers failed in the same second. Why?",
    options: [
      "A bad deploy reached all six at once",
      "The health check queries the database, so one slow query fails every host",
      "The ALB itself is down",
      "The security group blocked the health check port",
    ],
    answer: 1,
    why: "Each instance failed its check independently, all at the same moment, for a reason that had nothing to do with any of them. The health check touched the database, so a slow database drained the whole fleet.",
    fix: [
      "The load balancer check only answers: is this process alive",
      "Dependencies go in a separate readiness check, never the one that pulls hosts",
    ],
    read: { href: "/writing/where-it-breaks", label: "Where it actually breaks" },
  },
  {
    id: "oom",
    layer: "cluster",
    time: "Mon 02:44",
    source: "Alertmanager",
    alert: "KubePodCrashLooping: redis-0 restarted 14 times in 1h",
    evidence: [
      "$ kubectl get pods",
      "NAME       READY   STATUS             RESTARTS",
      "redis-0    0/1     CrashLoopBackOff   14",
      "",
      "$ kubectl describe pod redis-0 | grep -A2 'Last State'",
      "    Last State:  Terminated",
      "      Reason:    OOMKilled",
    ],
    clue: [
      "resources:",
      "  limits:",
      "    memory: 2Gi",
      "",
      "redis.conf:  maxmemory 3gb",
    ],
    question: "Redis keeps dying with OOMKilled. What is the real fix?",
    options: [
      "Add more nodes to the cluster",
      "Raise the restart backoff so it stops flapping",
      "Line up maxmemory with the container limit, which is 1 GB smaller",
      "Move Redis to a Deployment instead of a StatefulSet",
    ],
    answer: 2,
    why: "Redis was told it could use 3 GB inside a 2 GB container, so the kernel killed it every time it filled up. The same thing was hiding in two more places: Elasticsearch heap at 4 GB in 3 GB, and a Node heap at 3 GB on 1.5 GB.",
    fix: [
      "Every process setting sits below its container limit, with headroom",
      "Check heap and maxmemory whenever anyone touches a limit",
    ],
  },
  {
    id: "pool",
    layer: "data",
    time: "Fri 19:30",
    source: "API logs",
    alert: "FATAL: sorry, too many clients already",
    evidence: [
      "$ kubectl get hpa api",
      "NAME   REPLICAS   MINPODS   MAXPODS",
      "api    12         4         12",
      "",
      "pool size per pod:   20",
      "postgres max_connections:  200",
    ],
    clue: [
      "4 pods  x 20 =  80 connections   fine all week",
      "12 pods x 20 = 240 connections   > 200",
    ],
    question: "Traffic went up, the HPA scaled out, and then the API broke. Why?",
    options: [
      "Postgres ran out of disk",
      "Pool size times replicas passed max_connections",
      "The HPA scaled too slowly",
      "A long migration was locking the table",
    ],
    answer: 1,
    why: "It works perfectly until you scale out, and then scaling out is what breaks you. The bug is not in the app or the database. It sits in the gap between them, which is why two teams measuring their own side both see green.",
    fix: [
      "Size the pool from max_connections divided by max replicas, not a default",
      "Put a pooler like PgBouncer in front when replicas are elastic",
    ],
    read: { href: "/writing/where-it-breaks", label: "Where it actually breaks" },
  },
  {
    id: "neighbour",
    layer: "machine",
    time: "Mon 09:15",
    source: "A user",
    alert: "The whole platform is down. API, web and admin all timing out",
    evidence: [
      "09:15  market opens, socket connections climb faster than any day before",
      "09:17  host CPU 100%",
      "09:18  API on the same host starts timing out",
      "09:21  first report. From a user, not an alert",
    ],
    clue: [
      "$ ps aux --sort=-%cpu | head -3",
      "realtime   node server.js   CPU 388%",
      "api        node index.js    CPU  4%",
    ],
    question: "The API code did nothing wrong. What took it down?",
    options: [
      "A memory leak in the API",
      "The database was overloaded",
      "The real-time service shared the host with no limits and took every resource",
      "The load balancer dropped traffic",
    ],
    answer: 2,
    why: "One host, several processes, no isolation. The real-time service had no ceiling on connections, so at market open it took everything the machine had and the rest went down as collateral. The trigger was traffic. The cause was topology.",
    fix: [
      "Split the real-time workload so it scales alone and cannot starve the API",
      "Alert on connection count below the failure point, not at it",
    ],
    read: { href: "/writing/one-service-took-everything", label: "The night one service took everything" },
  },
  {
    id: "herd",
    layer: "app",
    time: "Mon 09:37",
    source: "You, 22 minutes in",
    alert: "Restarted the real-time service alone. It died again in under a minute",
    evidence: [
      "09:36  realtime restarted",
      "09:36  connections 0 -> 41,000 in 8 seconds",
      "09:37  CPU 100%, saturated again",
    ],
    clue: [
      "// client",
      "socket.on('close', () => connect())   // no delay, no limit",
    ],
    question: "The service was healthy when it started. Why did it fall over again?",
    options: [
      "The restart did not clear the cache",
      "Every dropped client reconnected at the same instant",
      "The new process loaded an old config",
      "The host still had zombie processes",
    ],
    answer: 1,
    why: "The second outage was self-inflicted. Every client that dropped came back in the same few seconds, a thundering herd, and killed the thing again before it could breathe.",
    fix: [
      "Exponential backoff with jitter on the client",
      "A connection limit on the server, so recovery cannot cause the next outage",
    ],
    read: { href: "/writing/one-service-took-everything", label: "The night one service took everything" },
  },
  {
    id: "disk",
    layer: "machine",
    time: "Sat 04:02",
    source: "App logs",
    alert: "ENOSPC: no space left on device, write",
    evidence: [
      "$ df -h /",
      "Filesystem   Size  Used  Avail  Use%",
      "/dev/xvda1    30G   30G      0  100%",
    ],
    clue: [
      "$ du -sh /var/log/* | sort -h | tail -2",
      "1.2G   /var/log/nginx",
      "26G    /var/log/app",
    ],
    question: "The app crashed and its code has not changed in a month. Why?",
    options: [
      "A memory leak",
      "Logs filled the disk and nothing rotated them",
      "The database volume is full",
      "The EBS volume failed",
    ],
    answer: 1,
    why: "Logs filled the disk and the app died of something that had nothing to do with the app.",
    fix: [
      "logrotate with size limits, or ship logs off the box and keep a few days",
      "Alert at 80% disk, not at 100%",
    ],
    read: { href: "/writing/where-it-breaks", label: "Where it actually breaks" },
  },
  {
    id: "200",
    layer: "app",
    time: "Thu 13:20",
    source: "Support",
    alert: "Users see a blank dashboard. Uptime monitor is green for 6 hours",
    evidence: [
      "uptime check: GET /api/dashboard  expects 200   status: UP",
      "",
      "$ curl -s -w '\\n%{http_code}' https://api.example.com/api/dashboard",
      '{"error":"upstream report service unavailable"}',
      "200",
    ],
    clue: [
      "catch (err) {",
      "  res.json({ error: err.message })   // status never set",
      "}",
    ],
    question: "Why did monitoring stay green through the whole thing?",
    options: [
      "The uptime monitor was paused",
      "The API returns 200 with the error inside the body",
      "The CDN served a cached copy",
      "Alerts went to the wrong channel",
    ],
    answer: 1,
    why: "A status code tells you the transport worked, not that the thing worked. The monitor saw 200 and said nothing while every user saw a broken page.",
    fix: [
      "Errors return error status codes",
      "Synthetic checks assert on the body, not only the status",
    ],
    read: { href: "/writing/where-it-breaks", label: "Where it actually breaks" },
  },
  {
    id: "timeout",
    layer: "app",
    time: "Tue 18:45",
    source: "Grafana",
    alert: "API p99 latency 30s. Every endpoint, not just checkout",
    evidence: [
      "p99 /api/products   29.8s",
      "p99 /api/cart       30.1s",
      "p99 /api/checkout   30.0s",
      "",
      "status page of the payment provider: degraded",
    ],
    clue: [
      "const res = await fetch(PAYMENT_URL, { method: 'POST', body })",
      "// no timeout, no AbortSignal",
    ],
    question: "Only checkout talks to the provider. Why is everything slow?",
    options: [
      "The database is slow",
      "No timeout on their API, so waiting requests pile up and starve the rest",
      "The CDN cache expired",
      "The HPA scaled down at the wrong time",
    ],
    answer: 1,
    why: "With no timeout set, their outage became our outage. Requests waiting on the provider held connections and workers until everything else queued behind them, and our graphs blamed us.",
    fix: [
      "A timeout on every outbound call, shorter than your own",
      "A circuit breaker so a dead dependency fails fast",
    ],
    read: { href: "/writing/where-it-breaks", label: "Where it actually breaks" },
  },
  {
    id: "drift",
    layer: "cluster",
    time: "Wed 16:10",
    source: "terraform plan",
    alert: "A one-line tag change wants to modify 3 resources you never touched",
    evidence: [
      "~ aws_instance.api",
      '    ~ instance_type = "t3.large" -> "t3.medium"',
      "~ aws_db_instance.main",
      "    ~ backup_retention_period = 1 -> 7",
      "~ aws_iam_role_policy_attachment.runner",
      '    ~ policy_arn = "arn:aws:iam::aws:policy/AdministratorAccess"',
      '                -> "arn:aws:iam::aws:policy/ReadOnlyAccess"',
    ],
    clue: [
      "Nobody has a PR for any of these.",
      "The t3.large resize was done in the console during an incident. It worked, so it stayed.",
    ],
    question: "What is the safe move?",
    options: [
      "Apply. Code is the source of truth",
      "Stop, and bring each change into code or revert it on purpose, one by one",
      "Delete the state file and import everything again",
      "Add ignore_changes to all three and move on",
    ],
    answer: 1,
    why: "Applying puts everything back, including the resize that was keeping things up. And the runner having AdministratorAccess is a security hole someone left in at 2 AM. Each drift needs a decision, not a blanket apply.",
    fix: [
      "Keep the resize in code, put the backups back to 7, shrink the IAM policy",
      "Run plan against prod on a schedule, when nothing is wrong",
    ],
    read: { href: "/writing/terraform-drift", label: "Nobody wrote this diff" },
  },
  {
    id: "rto",
    layer: "data",
    time: "Thu 10:00",
    source: "Client call",
    alert: "\"If the database goes, how long until we are back?\"",
    evidence: [
      "RDS console: snapshot restore, about 20 minutes",
      "",
      "last test restore: never",
    ],
    clue: [
      "1 notice  2 pick the snapshot  3 provision  4 restore",
      "5 verify  6 repoint app and DNS  7 tell everyone",
    ],
    question: "What is the honest answer?",
    options: [
      "About 20 minutes, the console says so",
      "Under 5 minutes, it is managed",
      "I do not know yet. I will run a timed test restore and give you that number",
      "Zero, Multi-AZ covers it",
    ],
    answer: 2,
    why: "The console only reports step four. The real recovery time is all seven steps added up, and picking the right snapshot can take longer than the restore. A backup you have never restored is a hypothesis.",
    fix: [
      "Restore into a throwaway environment on a calm day and time every step",
      "Give the client the measured number, not the comfortable one",
    ],
    read: { href: "/writing/restore-time", label: "You don't have backups. You have files." },
  },
];

export const RANKS = [
  { min: 0, title: "Muted the pager", line: "It happens. Every one of these has a story behind it, tap any round to read it." },
  { min: 300, title: "Reads the logs", line: "You found the layer most of the time. The seams are where it gets hard." },
  { min: 550, title: "On-call ready", line: "You would get through a bad night and probably write a decent postmortem after." },
  { min: 800, title: "Incident commander", line: "Fast and right. Most teams would hand you the pager." },
  { min: 1050, title: "Sleeps through Sundays", line: "Near perfect. You have clearly been woken up by most of these." },
];

export const ROUND_COUNT = 8;
export const ROUND_SECONDS = 25;
export const CLUE_COST = 40;
