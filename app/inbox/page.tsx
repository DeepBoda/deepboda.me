import type { Metadata } from "next";
import InboxApp from "./inbox-app";

export const metadata: Metadata = {
  title: "Inbox",
  robots: { index: false, follow: false },
};

export default function Inbox() {
  return (
    <main id="top">
      <section className="wrap page-head pb-6">
        <p className="eyebrow">Private</p>
        <h1 className="h2 mt-4">Inbox</h1>
        <p className="lede mt-4 max-w-[52ch]">Messages and signups from the site. Only works with the key.</p>
      </section>
      <section className="wrap pb-4 page-end">
        <InboxApp />
      </section>
    </main>
  );
}
