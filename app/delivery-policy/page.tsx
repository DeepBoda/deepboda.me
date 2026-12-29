import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/content";
import PolicyPage, { type PolicyPart } from "@/app/policy-page";

export const metadata: Metadata = {
  title: "Delivery policy: how you get what you bought",
  description:
    "Nothing is shipped by post. Guides download right after you pay, Premortem Pro turns on at once, and services are delivered on the dates agreed by email.",
  alternates: { canonical: `${SITE.url}/delivery-policy` },
};

const L = "link-u text-[var(--ink)]";

const PARTS: PolicyPart[] = [
  {
    t: "Nothing is shipped",
    b: "Everything I sell is digital. There is no courier, no shipping charge and no address needed. It works anywhere you have internet.",
  },
  {
    t: "Guides",
    b: (
      <>
        The download button shows on the page right after you pay in rupees. If you are signed in with Google, the purchase is also
        saved on your <Link href="/downloads" className={L}>downloads page</Link>, so you can download it again anytime from any
        device. Bought on Gumroad: Gumroad shows the download and emails you the link.
      </>
    ),
  },
  {
    t: "If the download did not show",
    b: (
      <>
        Maybe the page closed or the internet dropped. Write to{" "}
        <a href={`mailto:${SITE.email}`} className={L}>{SITE.email}</a> with the payment id (it starts with pay_) or the email you
        paid with, and I send the files within 24 hours.
      </>
    ),
  },
  {
    t: "Premortem Pro",
    b: "Pro turns on right after the payment goes through, for the Google account you were signed in with. It stays on while the monthly payment keeps working.",
  },
  {
    t: "Services",
    b: "The work, the dates and how it is handed over (files, a GitHub repo, or changes on your own servers) are agreed by email before you pay the advance. You pay the rest when it is delivered.",
  },
];

export default function DeliveryPolicy() {
  return (
    <PolicyPage
      eyebrow="Delivery"
      title="How you get what you bought."
      lede="Downloads, not parcels. Most things are ready the second you pay."
      tint="var(--l1)"
      parts={PARTS}
    />
  );
}
