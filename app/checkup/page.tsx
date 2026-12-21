import Crumbs from "@/app/crumbs";
import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/content";
import { CHECKS } from "@/lib/checkup";
import CheckupApp from "./checkup-app";
import { DoorShop } from "../scene-art";

const TITLE = "Is your app one bad day away from a bad week?";
const DESC = `${CHECKS.length} plain yes or no questions for owners who do not code: backups, alerts, who owns the accounts, the cloud bill. Get a score and a fix list. No signup.`;

export const metadata: Metadata = {
  title: "App health check: 10 questions, 2 minutes",
  description: DESC,
  alternates: { canonical: `${SITE.url}/checkup` },
  openGraph: { title: TITLE, description: DESC, url: `${SITE.url}/checkup`, images: ["/og/checkup.png"] },
  twitter: { card: "summary_large_image", title: TITLE, images: ["/og/checkup.png"] },
};

export default function Checkup() {
  return (
    <main id="top">
      <Crumbs name="Checkup" path="/checkup" />
      <section className="wrap page-head pb-8 grid-bg glow" style={{ ["--tint" as string]: "var(--l1)" }}>
        <div className="ck-head">
          <div className="min-w-0">
            <p className="eyebrow reveal">The 2 minute checkup</p>
            <h1 className="h2 mt-4 max-w-[17ch] reveal">{TITLE}</h1>
            <p className="lede mt-5 max-w-[56ch] reveal">
              {CHECKS.length} yes or no questions, in plain words. You do not
              need to know what a server is. At the end you get a score and a
              short list of what to fix, in the order I would fix it, whoever
              ends up doing it.
            </p>
            <p className="mt-4 t-sm text-[var(--soft)] max-w-[56ch] reveal">
              Made for founders, shop owners, and anyone who paid someone to
              build their app and now just hopes it keeps working.
            </p>
          </div>
          <div className="ck-head-art reveal-slow" style={{ ["--tint" as string]: "var(--l1)" }}>
            <DoorShop />
          </div>
        </div>
        <svg className="ck-ecg" viewBox="0 0 1460 80" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 40 h70 l8 -7 l8 7 h22 l6 -32 l9 62 l8 -40 l5 10 h30 l10 -9 l12 9 h40 h70 l8 -7 l8 7 h22 l6 -32 l9 62 l8 -40 l5 10 h30 l10 -9 l12 9 h46 h70 l8 -7 l8 7 h22 l6 -32 l9 62 l8 -40 l5 10 h30 l10 -9 l12 9 h52 h70 l8 -7 l8 7 h22 l6 -32 l9 62 l8 -40 l5 10 h30 l10 -9 l12 9 h58 h70 l8 -7 l8 7 h22 l6 -32 l9 62 l8 -40 l5 10 h30 l10 -9 l12 9 h64 h70 l8 -7 l8 7 h22 l6 -32 l9 62 l8 -40 l5 10 h30 l10 -9 l12 9 h70" className="ck-ecg-dim" vectorEffect="non-scaling-stroke" />
          <path d="M0 40 h70 l8 -7 l8 7 h22 l6 -32 l9 62 l8 -40 l5 10 h30 l10 -9 l12 9 h40 h70 l8 -7 l8 7 h22 l6 -32 l9 62 l8 -40 l5 10 h30 l10 -9 l12 9 h46 h70 l8 -7 l8 7 h22 l6 -32 l9 62 l8 -40 l5 10 h30 l10 -9 l12 9 h52 h70 l8 -7 l8 7 h22 l6 -32 l9 62 l8 -40 l5 10 h30 l10 -9 l12 9 h58 h70 l8 -7 l8 7 h22 l6 -32 l9 62 l8 -40 l5 10 h30 l10 -9 l12 9 h64 h70 l8 -7 l8 7 h22 l6 -32 l9 62 l8 -40 l5 10 h30 l10 -9 l12 9 h70" className="ck-ecg-live" vectorEffect="non-scaling-stroke" />
        </svg>
      </section>

      <section className="wrap pb-10 md:pb-14">
        <CheckupApp />
      </section>

      <section className="wrap pb-4 page-end">
        <div className="band grid-bg rounded-2xl pad-lg overflow-hidden">
          <p className="eyebrow" style={{ color: "var(--accent)" }}>Who is asking</p>
          <h2 className="h2 mt-4 max-w-[22ch]">
            I am the person who gets called when these go wrong.
          </h2>
          <p className="mt-5 max-w-[58ch] text-[var(--soft)] leading-relaxed">
            Four and a half years running live products on AWS, from one
            server to Kubernetes at millions of requests a day, plus the apps on
            top. Every question here is something I have seen break, or tested
            breaking on purpose.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/services?for=business#brief" className="btn-primary">Tell me about your app</Link>
            <Link href="/services" className="btn">What I do</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
