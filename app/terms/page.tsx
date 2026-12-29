import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/content";
import { SELLER, PREMORTEM, rupees } from "@/lib/inr";
import PolicyPage, { type PolicyPart } from "@/app/policy-page";

export const metadata: Metadata = {
  title: "Terms: buying guides, Premortem and services",
  description:
    "Who you buy from, what you get, how the license works, Premortem Pro billing, services advances, and the law that applies. In normal words.",
  alternates: { canonical: `${SITE.url}/terms` },
};

const L = "link-u text-[var(--ink)]";

const PARTS: PolicyPart[] = [
  {
    t: "Who you are buying from",
    b: `${SELLER.name}, ${SELLER.kind}, ${SELLER.address}. Everything on deepboda.in is made and sold by me. Using this site or paying for something here means you agree to these terms.`,
  },
  {
    t: "What I sell",
    b: (
      <>
        Three kinds of things. <strong>Guides</strong>: PDF fix guides with lab files and cheat sheets, delivered as a download.{" "}
        <strong>Premortem Pro</strong>: monthly access to the paid checks in the{" "}
        <a href="/premortem/" className={L}>Premortem</a> web tool. <strong>Services</strong>: audits, fixes and builds that we agree
        on by email first. Nothing is shipped by post.
      </>
    ),
  },
  {
    t: "Prices and paying",
    b: "Prices are shown on each page. In rupees you pay through Razorpay with UPI, cards, net banking or wallets. In dollars you pay through Gumroad, and Gumroad's own terms apply to that payment too. The price on the checkout screen is the price you pay. I am not registered for GST, so no GST is added.",
  },
  {
    t: "Your license",
    b: "A personal license is for one person. You can use what you learn and the lab code at work and in your own projects. You cannot resell the guides, share the files, or upload them anywhere public. A team license covers up to 10 people at one company, shared inside that company only.",
  },
  {
    t: "Premortem Pro",
    id: "premortem",
    b: `Pro is ${rupees(PREMORTEM.inr)} a month and renews by itself every month until you cancel. Cancel anytime: you will not be charged again, and Pro stays on until the month you paid for ends. Unused days are not refunded. Premortem reads your project inside your own browser. Its results are advice from known failure patterns, not a promise that your app will not break.`,
  },
  {
    t: "Services",
    id: "services",
    b: "Before any work, we agree on the job, the price and the dates by email. You pay 50% as an advance and the rest when the work is delivered. If I cannot start the work, you get the full advance back. Once work has started, the advance pays for the work done and is not refunded. Changes to the job are agreed by email, with a new price if needed.",
  },
  {
    t: "Test before production",
    b: "The guides and checks come from real labs I ran, but your systems are not my lab. Try fixes somewhere safe first. I am not responsible for downtime, lost data or cloud bills that come from following a guide or a check. If something I sold you causes a problem, the most I owe you is what you paid for it.",
  },
  {
    t: "Using the site",
    b: "Do not attack the site, flood the forms, or try to get paid files without paying. I can block anyone who does.",
  },
  {
    t: "Refunds and delivery",
    b: (
      <>
        How refunds work: <Link href="/refund-policy" className={L}>refund policy</Link>. How you get what you bought:{" "}
        <Link href="/delivery-policy" className={L}>delivery policy</Link>. What I keep about you:{" "}
        <Link href="/privacy" className={L}>privacy</Link>.
      </>
    ),
  },
  {
    t: "Changes and the law",
    b: `I may update these terms. The version on the day you paid applies to that purchase. These terms follow the laws of India, and any dispute goes to the courts in ${SELLER.court}.`,
  },
];

export default function Terms() {
  return (
    <PolicyPage
      eyebrow="Terms"
      title="The deal when you buy from me."
      lede="Short and plain. If anything here is unclear, write to me before you pay."
      tint="var(--l2)"
      parts={PARTS}
    />
  );
}
