/* Real lines from real production files. Client names, account IDs and
   certificate ARNs are cut out, and each file is trimmed to the lines that
   matter. Nothing is rewritten to look better than it was. */

export type Line = { t: "+" | "-" | " " | "!"; s: string };

export type Receipt = {
  id: string;
  tint: string;
  title: string;
  where: string;
  file: string;
  found: string;
  lines: Line[];
  body: string[];
  check?: { cmd: string; out: string };
};

const L = (t: Line["t"], s: string): Line => ({ t, s });

export const RECEIPTS: Receipt[] = [
  {
    id: "redis-memory",
    tint: "var(--l5)",
    title: "Redis was told it could have more memory than it asked for",
    where: "Consumer travel platform · EKS · 6 Redis pods",
    file: "production-manifests.yaml",
    found: "Found by lining up every memory setting in the cluster against the container it runs in.",
    lines: [
      L(" ", "  env:"),
      L("-", '    REDIS_ARGS: "--appendonly yes --maxmemory 3gb --maxmemory-policy allkeys-lru"'),
      L("+", '    REDIS_ARGS: "--appendonly yes --maxmemory 1536mb --maxmemory-policy allkeys-lru"'),
      L(" ", "  resources:"),
      L(" ", "    requests:"),
      L(" ", "      memory: 2Gi"),
      L(" ", "    limits:"),
      L("-", "      memory: 4Gi"),
      L("+", "      memory: 2Gi"),
    ],
    body: [
      "The scheduler packs nodes by requests, not limits. Each Redis pod asked for 2 GB and was then allowed to fill 3 GB of cache, plus whatever the AOF rewrite fork copies on top. Six of those on a busy node, and the memory everybody was counting on is not there. The kernel picks a victim and it is usually the biggest one.",
      "Now maxmemory sits 512 MB under the limit, and request equals limit, so what the scheduler adds up is what actually gets used.",
    ],
    check: {
      cmd: "kubectl top pods -l app=redis",
      out: "every pod under 2Gi, with room for the fork",
    },
  },
  {
    id: "es-heap",
    tint: "var(--l5)",
    title: "A 4 GB Java heap inside a 3 GB promise",
    where: "Same cluster · Elasticsearch · 3 pods",
    file: "production-manifests.yaml",
    found: "Same audit. The heap alone was bigger than the request.",
    lines: [
      L("-", '    ES_JAVA_OPTS: "-Xms4g -Xmx4g"'),
      L("+", '    ES_JAVA_OPTS: "-Xms2g -Xmx2g"'),
      L(" ", "  resources:"),
      L(" ", "    requests:"),
      L(" ", "      memory: 3Gi"),
      L(" ", "    limits:"),
      L("-", "      memory: 6Gi"),
      L("+", "      memory: 3Gi"),
    ],
    body: [
      "Elasticsearch needs memory that is not heap. Lucene leans on the filesystem cache, and the JVM has its own overhead outside -Xmx. A heap bigger than the whole request leaves none of that, and the gap only shows up under real search traffic.",
      "2 GB of heap in a 3 GB pod leaves a third for everything else. Request equals limit again, for the same reason as Redis.",
    ],
  },
  {
    id: "node-heap",
    tint: "var(--l4)",
    title: "Node was allowed to grow to double what it asked for",
    where: "Same cluster · backend · 12 pods",
    file: "production-manifests.yaml",
    found: "Same audit, third one in a row. By now it was a pattern, not a typo.",
    lines: [
      L("-", '    NODE_OPTIONS: "--max-old-space-size=3072"'),
      L("+", '    NODE_OPTIONS: "--max-old-space-size=1024"'),
      L(" ", "  resources:"),
      L(" ", "    requests:"),
      L(" ", "      memory: 1500Mi"),
      L(" ", "    limits:"),
      L(" ", "      memory: 3Gi"),
    ],
    body: [
      "V8 only collects hard when it gets close to its heap ceiling. With the ceiling at 3 GB the process grew well past the 1.5 GB it requested, so the nodes looked half empty to the scheduler while really being full.",
      "At 1024 the garbage collector works earlier, the pod stays near what it asked for, and the extra limit is headroom for buffers instead of a second heap.",
      "Three services, the same mistake. Nobody had ever lined up the process setting with the pod setting because they live in different parts of the file and usually different people's heads.",
    ],
  },
  {
    id: "dead-annotation",
    tint: "var(--accent)",
    title: "I wrote this. It did nothing.",
    where: "Same cluster · four Services",
    file: "production-manifests.yaml",
    found: "Spotted in the same manifests, during the move to an ALB.",
    lines: [
      L(" ", "kind: Service"),
      L(" ", "metadata:"),
      L(" ", "  name: frontend"),
      L(" ", "  annotations:"),
      L("!", '    service.beta.kubernetes.io/aws-load-balancer-type: "alb"'),
      L(" ", "spec:"),
      L("!", "  type: ClusterIP"),
    ],
    body: [
      "Two reasons this is dead. A ClusterIP Service never gets a load balancer at all. And alb is not a value that annotation takes, it understands nlb and external.",
      "Nothing errored. Kubernetes stores annotations it does not understand and carries on, which is exactly how a line like this survives for months looking important. It was on four Services.",
      "An ALB comes from an Ingress with ingressClassName alb, picked up by the AWS Load Balancer Controller. That is the next receipt.",
    ],
  },
  {
    id: "alb-http2",
    tint: "var(--l2)",
    title: "Moving the frontend off the NLB so browsers get HTTP/2",
    where: "Same cluster · frontend only",
    file: "production-manifests.yaml",
    found: "Every asset on the site was loading over HTTP/1.1. The app was fine. The load balancer was the wrong kind.",
    lines: [
      L("+", "apiVersion: networking.k8s.io/v1"),
      L("+", "kind: Ingress"),
      L("+", "metadata:"),
      L("+", "  name: frontend"),
      L("+", "  annotations:"),
      L("+", "    alb.ingress.kubernetes.io/scheme: internet-facing"),
      L("+", "    alb.ingress.kubernetes.io/target-type: ip"),
      L("+", "    alb.ingress.kubernetes.io/certificate-arn: <acm certificate>"),
      L("+", '    alb.ingress.kubernetes.io/ssl-redirect: "443"'),
      L("+", `    alb.ingress.kubernetes.io/listen-ports: '[{"HTTP": 80}, {"HTTPS": 443}]'`),
      L("+", "    alb.ingress.kubernetes.io/load-balancer-attributes: |"),
      L("+", "      routing.http2.enabled=true,"),
      L("+", "      idle_timeout.timeout_seconds=300"),
      L("+", "spec:"),
      L("+", "  ingressClassName: alb"),
    ],
    body: [
      "Before, ingress-nginx sat behind a network load balancer with the certificate in ACM. TLS ended on the NLB and nothing offered h2, so every browser fell back to HTTP/1.1 and queued its requests six at a time.",
      "Now the frontend is behind an ALB created by the AWS Load Balancer Controller. target-type ip sends traffic straight to pod IPs, no extra hop through a node port.",
      "HTTP/2 is on by default on an ALB. I set it anyway, so the next person reading this does not need to know that. The backend and admin stayed on their NLBs. They did not need it, and moving them was risk for nothing.",
    ],
    check: {
      cmd: "curl -sI --http2 https://<frontend> | head -1",
      out: "HTTP/2 200",
    },
  },
  {
    id: "irsa-trust",
    tint: "var(--l3)",
    title: "The controller could not get credentials, and the error never said why",
    where: "Same cluster · AWS Load Balancer Controller · IAM",
    file: "fix-oidc-provider.sh",
    found: "No ALB appeared, whatever the Ingress said.",
    lines: [
      L(" ", '"Principal": {'),
      L(" ", '  "Federated": "arn:aws:iam::<account>:oidc-provider/<cluster-oidc>"'),
      L(" ", "},"),
      L(" ", '"Action": "sts:AssumeRoleWithWebIdentity",'),
      L(" ", '"Condition": {'),
      L(" ", '  "StringEquals": {'),
      L("+", '    "<cluster-oidc>:sub": "system:serviceaccount:kube-system:aws-load-balancer-controller",'),
      L("+", '    "<cluster-oidc>:aud": "sts.amazonaws.com"'),
      L(" ", "  }"),
      L(" ", "}"),
    ],
    body: [
      "Three things were wrong at the same time. The cluster's OIDC provider had never been created in IAM. The trust policy did not match the controller's service account. And there were two controller installs from earlier attempts, fighting.",
      "Each one on its own gives you the same line in the logs: not authorized to perform sts:AssumeRoleWithWebIdentity. So fixing one of them changes nothing you can see, and you start doubting the fix that was actually right.",
      "Order that worked: delete every old controller install, create the OIDC provider, recreate the role with sub and aud pinned to the exact service account, then install the controller once.",
    ],
  },
];
