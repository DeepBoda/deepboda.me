import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/content";
import PolicyPage, { type PolicyPart } from "@/app/policy-page";

export const metadata: Metadata = {
  title: "Refund and cancellation policy",
  description:
    "Guides are downloads you keep, so there are no refunds, except payment errors: double charges, a download that never works, or services work that never started.",
  alternates: { canonical: `${SITE.url}/refund-policy` },
};

const L = "link-u text-[var(--ink)]";

const PARTS: PolicyPart[] = [
  {
    t: "The short version",
    b: "Guides are files you download and keep, so I do not give refunds for a change of mind. I do give your money back when something went wrong on my side or with the payment.",
  },
  {
    t: "When you get your money back",
    id: "yes",
    b: (
      <ul className="list-disc pl-5 space-y-1.5">
        <li>You were charged twice for the same thing.</li>
        <li>Money left your account but no order was made. This usually comes back by itself; if not, write to me.</li>
        <li>The download never worked and I could not fix it within 3 working days of you writing to me.</li>
        <li>You paid a services advance and I could not start the work.</li>
      </ul>
    ),
  },
  {
    t: "When you do not",
    b: (
      <ul className="list-disc pl-5 space-y-1.5">
        <li>You changed your mind, or did not read the free sample pages first.</li>
        <li>You bought something you already had. Write to me anyway and I will see what I can do.</li>
        <li>Unused days of Premortem Pro after you cancel.</li>
        <li>A services advance once the work has started. It pays for the work done.</li>
      </ul>
    ),
  },
  {
    t: "How to ask",
    b: (
      <>
        Write to <a href={`mailto:${SITE.email}`} className={L}>{SITE.email}</a> within 30 days of paying. Send the payment id from
        your receipt (it starts with pay_) or the email you paid with. I reply within 2 working days.
      </>
    ),
  },
  {
    t: "How long it takes",
    b: "An approved refund goes back to the same UPI, card or bank account you paid with, in 5 to 7 working days. Your bank can take a few more days to show it.",
  },
  {
    t: "Cancelling",
    id: "cancel",
    b: (
      <>
        A guide cannot be cancelled after you pay, because the download is ready at once. Premortem Pro can be cancelled anytime from
        your <Link href="/downloads" className={L}>downloads page</Link> or by writing to me: no more charges, and Pro stays on until
        the paid month ends. A services job can be cancelled before work starts for a full refund of the advance.
      </>
    ),
  },
  {
    t: "Bought on Gumroad",
    b: "The same rules apply. Write to me and I make the refund through Gumroad.",
  },
];

export default function RefundPolicy() {
  return (
    <PolicyPage
      eyebrow="Refunds"
      title="No refunds, except when something broke."
      lede="Read the free pages of a guide before you buy. If the payment or the download goes wrong, you get your money back."
      tint="var(--l5)"
      parts={PARTS}
    />
  );
}
