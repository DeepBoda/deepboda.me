import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/content";
import Lab from "./lab";

const TITLE = "Break it, fix it: a live infrastructure incident game";
const DESC =
  "Watch traffic flow through a small production system, see it break, inspect the boxes and pick the command that fixes it. Seven scenarios: bad deploy, OOMKilled, stale nginx upstream, full disk, traffic spike, expired certificate, and rolling vs blue/green vs canary.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: `${SITE.url}/play/lab` },
  openGraph: { title: TITLE, description: DESC, url: `${SITE.url}/play/lab` },
};

export default function LabPage() {
  return (
    <main id="top">
      <section className="wrap page-head pb-7 grid-bg glow" style={{ ["--tint" as string]: "var(--l2)" }}>
        <p className="eyebrow reveal">Play · Break it, fix it</p>
        <h1 className="h2 mt-4 max-w-[20ch] reveal">A small production system. Something is about to break.</h1>
        <p className="lede mt-5 max-w-[60ch] reveal">
          Requests flow left to right. When it breaks, read the charts, tap a box to see what it says, and pick a command.
          Some fix it, some do nothing, some make it worse, same as on a real night. The system is simulated. The failures
          and the fixes are ones I have hit in production or rebuilt in my labs.
        </p>
      </section>
      <section className="wrap pb-10">
        <Lab />
      </section>
      <section className="wrap pb-4 page-end">
        <div className="card pad-lg max-w-[64ch]">
          <p className="text-[var(--mid)] leading-relaxed">
            Prefer reading the evidence under a timer? <Link className="link-u text-[var(--ink)]" href="/play">On call</Link> deals
            eight real alerts, 25 seconds each. The long versions of these failures, with real terminal output, are in{" "}
            <Link className="link-u text-[var(--ink)]" href="/writing">writing</Link>.
          </p>
        </div>
      </section>
    </main>
  );
}
