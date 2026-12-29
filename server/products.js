/* What Razorpay can charge for, in rupees. The server only ever charges these
   prices, never a number the browser sends (services advances excepted, they
   carry their own limits). lib/inr.ts reads this file for the buttons, so the
   price on the page and the price charged cannot drift apart.
   `file` is the KV key the zip lives under (file:<name>).
   `was` is only the struck-out price shown during a sale (round numbers,
   his call on 29 Dec 2026). Nothing ever charges it. */

export const SELLER = {
  name: "Deep Boda",
  kind: "an individual seller",
  address: "Jamnagar, Gujarat 361120, India",
  court: "Jamnagar, Gujarat",
  updated: "29 December 2026",
};

export const PRODUCTS = {
  everything: { name: "DevOps A to Z: the Everything Pack", inr: 999, was: 2499, file: "everything" },
  "everything-team": { name: "Everything Pack, team license (up to 10 people)", inr: 2999, was: 4999, file: "everything" },
  bundle: { name: "DevOps Fix Bundle", inr: 799, was: 1499, file: "bundle" },
  kb16: { name: "Flutter 16 KB Fix Kit", inr: 299, was: 499, file: "kb16" },
  apple: { name: "Apple Release: Signed, Notarized, Shipped", inr: 399, was: 699, file: "apple" },
  k8s: { name: "Kubernetes Fix Guide", inr: 299, was: 499, file: "k8s" },
  docker: { name: "Docker Fix Guide", inr: 299, was: 499, file: "docker" },
  nginx: { name: "Nginx Fix Guide", inr: 299, was: 499, file: "nginx" },
  gateway: { name: "Ingress NGINX to Gateway API runbook", inr: 399, was: 699, file: "gateway" },
  /* Free everywhere else; in India they are ₹1, his call on 29 Dec 2026. */
  play: { name: "Play Store Release: Signed Right", inr: 1, file: "play" },
  linux: { name: "Linux A to Z", inr: 1, file: "linux" },
  sampler: { name: "Kubernetes Fix Guide: free sampler", inr: 1, file: "sampler" },
};

/* Release check: paid after my reply, not by a button. Shown on the page;
   in India I send the /pay advance link for this amount. */
export const RELEASE = { name: "Release check, one app", inr: 999 };

export const PREMORTEM = { name: "Premortem Pro, monthly", inr: 299 };

/* Services advances: the amount is agreed by email first, so it is typed in. */
export const ADVANCE = { min: 500, max: 200000 };
