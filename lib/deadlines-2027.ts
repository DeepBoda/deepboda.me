/* Every date here was read on the vendor's own page on 24 Dec 2026.
   If a vendor moves a date, change it here and in public/deadlines-2027.ics
   (scripts/deadlines-ics.mjs writes that file from this list). */

export type Deadline = {
  id: string;
  date: string; // YYYY-MM-DD. For month-only dates, the 1st of the month.
  monthOnly?: boolean;
  tag: string;
  title: string;
  happens: string;
  todo: string;
  source: { label: string; url: string };
  mine?: { label: string; href: string };
};

export const CHECKED = "24 Dec 2026";

export const DEADLINES: Deadline[] = [
  {
    id: "elasticache-redis6",
    date: "2027-01-31",
    tag: "AWS ElastiCache",
    title: "Redis OSS 6 on ElastiCache leaves standard support",
    happens: "From 1 Feb 2027 you pay extra for extended support if the cluster is still on version 6.",
    todo: "Plan the move to a newer engine version before the bill changes.",
    source: { label: "ElastiCache engine versions", url: "https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/engine-versions.html" },
  },
  {
    id: "apple-developer-id",
    date: "2027-02-01",
    tag: "Apple",
    title: "The original Developer ID Certification Authority expires",
    happens: "codesign shows the same name for the old authority and the new G2 one, so you can't tell by looking.",
    todo: "Check the apps you shipped and your signing certificate. Two commands, in my post.",
    source: { label: "Apple: replace Developer ID certificates", url: "https://developer.apple.com/help/account/certificates/replace-developer-id-certificates" },
    mine: { label: "How I checked mine", href: "/writing/developer-id-1-feb-2027" },
  },
  {
    id: "k8s-135-eol",
    date: "2027-02-28",
    tag: "Kubernetes",
    title: "Kubernetes 1.35 reaches end of life",
    happens: "No more patches from the Kubernetes project for 1.35, security fixes included.",
    todo: "Self-managed clusters on 1.35 should be on a newer minor version by now.",
    source: { label: "kubernetes.io releases", url: "https://kubernetes.io/releases/" },
    mine: { label: "Pods crashing after an upgrade? My free CrashLoopBackOff guide", href: "/shop/kubernetes-break-fix-free" },
  },
  {
    id: "eks-132-ext",
    date: "2027-03-23",
    tag: "Amazon EKS",
    title: "EKS 1.32 extended support ends",
    happens: "This is the last day AWS supports 1.32 at all. Clusters still on it get upgraded by AWS, on AWS's schedule.",
    todo: "Upgrade yourself first, so the upgrade happens when you're watching.",
    source: { label: "EKS Kubernetes versions", url: "https://docs.aws.amazon.com/eks/latest/userguide/kubernetes-versions.html" },
    mine: { label: "My free guide for pods that won't start", href: "/shop/kubernetes-break-fix-free" },
  },
  {
    id: "eks-135-std",
    date: "2027-03-27",
    tag: "Amazon EKS",
    title: "EKS 1.35 standard support ends",
    happens: "The cluster moves to extended support, and the hourly cluster fee goes up.",
    todo: "Upgrade before this date if you don't want the higher fee.",
    source: { label: "EKS Kubernetes versions", url: "https://docs.aws.amazon.com/eks/latest/userguide/kubernetes-versions.html" },
  },
  {
    id: "node22-eol",
    date: "2027-04-30",
    tag: "Node.js",
    title: "Node.js 22 reaches end of life",
    happens: "No more security fixes for Node 22. Docker images, CI runners and servers on it keep running, unpatched.",
    todo: "Move to Node 24 and run your tests on it before the date, not after.",
    source: { label: "Node.js release schedule", url: "https://github.com/nodejs/release" },
    mine: { label: "What broke when I moved Docker to 24", href: "/writing/node-22-to-24-docker" },
  },
  {
    id: "ubuntu-2204",
    date: "2027-05-01",
    monthOnly: true,
    tag: "Ubuntu",
    title: "Ubuntu 22.04 LTS standard security maintenance ends (May 2027)",
    happens: "Free security updates stop. After May 2027, fixes for 22.04 come only through Ubuntu Pro, up to May 2032.",
    todo: "Move servers and images to 24.04, or turn on Ubuntu Pro for the ones you can't move yet.",
    source: { label: "Ubuntu release cycle", url: "https://ubuntu.com/about/release-cycle" },
    mine: { label: "My free Linux A to Z guide, every command run on 24.04", href: "/shop/linux-a-to-z" },
  },
  {
    id: "lambda-node22",
    date: "2027-05-30",
    tag: "AWS Lambda",
    title: "Lambda runtime nodejs22.x is deprecated",
    happens: "No more patches for functions on nodejs22.x. Creating them is blocked from 29 Jul 2027, updating them from 31 Aug 2027.",
    todo: "Switch the runtime to nodejs24.x and run your tests before July.",
    source: { label: "Lambda runtimes", url: "https://docs.aws.amazon.com/lambda/latest/dg/lambda-runtimes.html" },
  },
  {
    id: "k8s-136-eol",
    date: "2027-06-28",
    tag: "Kubernetes",
    title: "Kubernetes 1.36 reaches end of life",
    happens: "No more patches from the Kubernetes project for 1.36.",
    todo: "Self-managed clusters on 1.36 should move up a minor version.",
    source: { label: "kubernetes.io releases", url: "https://kubernetes.io/releases/" },
  },
  {
    id: "lambda-py311-java",
    date: "2027-06-30",
    tag: "AWS Lambda",
    title: "Lambda python3.11, java11 and java17 (Amazon Linux 2) are deprecated",
    happens: "No more patches for these runtimes. Creating functions is blocked from 29 Jul 2027, updating them from 31 Aug 2027.",
    todo: "Python: move to a newer python3.x. Java: the Amazon Linux 2023 versions of java11 and java17 have dates in 2029.",
    source: { label: "Lambda runtimes", url: "https://docs.aws.amazon.com/lambda/latest/dg/lambda-runtimes.html" },
  },
  {
    id: "eks-133-ext",
    date: "2027-07-29",
    tag: "Amazon EKS",
    title: "EKS 1.33 extended support ends",
    happens: "Last day of any support for 1.33. AWS upgrades what's left.",
    todo: "Upgrade on your own schedule before AWS does it on theirs.",
    source: { label: "EKS Kubernetes versions", url: "https://docs.aws.amazon.com/eks/latest/userguide/kubernetes-versions.html" },
  },
  {
    id: "lambda-block-create",
    date: "2027-07-29",
    tag: "AWS Lambda",
    title: "Lambda blocks new functions on nodejs22.x, python3.11, java11 and java17 (AL2)",
    happens: "You can't create a new function on these runtimes from this day. Existing ones still run.",
    todo: "Any template or IaC that creates functions on these runtimes will start failing. Update them first.",
    source: { label: "Lambda runtimes", url: "https://docs.aws.amazon.com/lambda/latest/dg/lambda-runtimes.html" },
  },
  {
    id: "eks-136-std",
    date: "2027-08-02",
    tag: "Amazon EKS",
    title: "EKS 1.36 standard support ends",
    happens: "The cluster moves to extended support, and the hourly cluster fee goes up.",
    todo: "Upgrade before this date if you don't want the higher fee.",
    source: { label: "EKS Kubernetes versions", url: "https://docs.aws.amazon.com/eks/latest/userguide/kubernetes-versions.html" },
  },
  {
    id: "lambda-block-update",
    date: "2027-08-31",
    tag: "AWS Lambda",
    title: "Lambda blocks updates to functions on those old runtimes",
    happens: "You can't deploy new code to functions still on nodejs22.x, python3.11, java11 or java17 (AL2).",
    todo: "This is the one that hurts during an incident. Be off them before this date.",
    source: { label: "Lambda runtimes", url: "https://docs.aws.amazon.com/lambda/latest/dg/lambda-runtimes.html" },
  },
  {
    id: "python311-eol",
    date: "2027-10-01",
    monthOnly: true,
    tag: "Python",
    title: "Python 3.11 reaches end of life (scheduled for October 2027)",
    happens: "No more security releases for 3.11. The exact day can still move.",
    todo: "Containers on python:3.11 images should move to a newer 3.x.",
    source: { label: "Python versions", url: "https://devguide.python.org/versions/" },
  },
  {
    id: "k8s-137-eol",
    date: "2027-10-28",
    tag: "Kubernetes",
    title: "Kubernetes 1.37 reaches end of life",
    happens: "No more patches from the Kubernetes project for 1.37.",
    todo: "Self-managed clusters on 1.37 should move up a minor version.",
    source: { label: "kubernetes.io releases", url: "https://kubernetes.io/releases/" },
  },
  {
    id: "pg15-final",
    date: "2027-11-11",
    tag: "PostgreSQL",
    title: "PostgreSQL 15 gets its final release",
    happens: "After this, no more fixes for 15 from the PostgreSQL project.",
    todo: "Test a dump and restore on a newer major version. Time the restore, that's your real downtime.",
    source: { label: "PostgreSQL versioning", url: "https://www.postgresql.org/support/versioning/" },
  },
  {
    id: "eks-137-std",
    date: "2027-12-01",
    tag: "Amazon EKS",
    title: "EKS 1.37 standard support ends",
    happens: "The cluster moves to extended support, and the hourly cluster fee goes up.",
    todo: "Upgrade before this date if you don't want the higher fee.",
    source: { label: "EKS Kubernetes versions", url: "https://docs.aws.amazon.com/eks/latest/userguide/kubernetes-versions.html" },
  },
  {
    id: "eks-134-ext",
    date: "2027-12-02",
    tag: "Amazon EKS",
    title: "EKS 1.34 extended support ends",
    happens: "Last day of any support for 1.34. AWS upgrades what's left.",
    todo: "Upgrade on your own schedule before AWS does it on theirs.",
    source: { label: "EKS Kubernetes versions", url: "https://docs.aws.amazon.com/eks/latest/userguide/kubernetes-versions.html" },
  },
];

export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function stamp(d: Deadline) {
  const [y, m, day] = d.date.split("-").map(Number);
  return d.monthOnly ? `${MONTHS[m - 1].toUpperCase()} ${y}` : `${String(day).padStart(2, "0")} ${MONTHS[m - 1].toUpperCase()} ${y}`;
}
