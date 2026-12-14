"use client";

import Link from "next/link";
import { useState } from "react";

/* Tech words, said the way you would explain them to a friend who runs a
   shop. Tap a card to flip it. Where a lesson covers the word, the back links
   to it. */
const WORDS: { w: string; plain: string; lesson?: string; tint: string }[] = [
  { w: "Server", plain: "A computer that never sleeps, in a building you will never visit, waiting to answer when someone opens your app.", tint: "--l6" },
  { w: "Cloud", plain: "Renting someone else's computers by the hour instead of buying your own. AWS and Google Cloud are the landlords.", lesson: "three-lakh-api-calls", tint: "--l5" },
  { w: "Container", plain: "Your app packed like a lunchbox, with everything it needs inside, so it runs the same on every machine.", lesson: "docker-image-1-88-gb", tint: "--l2" },
  { w: "Kubernetes", plain: "A manager for lots of containers. One crashes, it starts a new one. Traffic grows, it starts more.", lesson: "crashloop-says-running", tint: "--l3" },
  { w: "Load balancer", plain: "The person at the restaurant door who sends each guest to a free table, so no single waiter drowns.", lesson: "nginx-502-five-kinds", tint: "--l2" },
  { w: "502 error", plain: "The door person knocked on your app's door and got no proper answer. The app is down, slow, or confused.", lesson: "nginx-502-five-kinds", tint: "--l4" },
  { w: "DNS", plain: "The phone book of the internet. It turns a name like deepboda.in into the address of a real machine.", tint: "--l1" },
  { w: "HTTPS padlock", plain: "Proof that the site really is yours, and a sealed envelope for whatever people type into it.", tint: "--l6" },
  { w: "CI/CD", plain: "A robot that tests your code and ships it the same way every time, so releases stop depending on one person's memory.", tint: "--l3" },
  { w: "Staging", plain: "A full copy of your app to try things on before customers see them. Only useful if it truly cannot touch the real one.", lesson: "staging-was-prod", tint: "--l4" },
  { w: "Backup", plain: "A copy of your data. Getting it back is called a restore, and only the restore has ever saved anyone.", lesson: "restore-time", tint: "--l5" },
  { w: "On call", plain: "Being the person whose phone rings when the app breaks, at any hour, for that week.", lesson: "alert-fatigue", tint: "--l4" },
  { w: "Signing key", plain: "Your app's signature. The stores only accept an update signed with the same one, so losing it hurts.", lesson: "flutter-release-debug-key", tint: "--l1" },
  { w: "Autoscaling", plain: "Adding computers by itself when traffic grows and removing them when it drops, so you pay for what you use.", tint: "--l3" },
  { w: "Infrastructure as code", plain: "Your servers written down as a recipe instead of clicked together, so you can build the same thing again.", lesson: "terraform-drift", tint: "--l5" },
  { w: "Incident", plain: "Anything that stops customers using your app, from slow to gone. The clock runs from the first alert to the fix.", lesson: "where-it-breaks", tint: "--l4" },
];

export default function Words() {
  const [open, setOpen] = useState<Set<string>>(new Set());
  const flip = (w: string) =>
    setOpen((s) => {
      const n = new Set(s);
      if (n.has(w)) n.delete(w);
      else n.add(w);
      return n;
    });

  return (
    <div>
      <ul className="wd-grid">
        {WORDS.map((x) => {
          const on = open.has(x.w);
          return (
            <li key={x.w} className="wd" data-on={on ? "1" : "0"} style={{ ["--tint" as string]: `var(${x.tint})` }}>
              <button type="button" className="wd-btn" aria-expanded={on} onClick={() => flip(x.w)}>
                <span className="wd-face wd-front" aria-hidden={on}>
                  <span className="wd-w">{x.w}</span>
                  <span className="mono t-xs text-[var(--faint)]">tap to say it plainly</span>
                </span>
                <span className="wd-face wd-back" aria-hidden={!on}>
                  <span className="mono t-xs wd-k">{x.w}</span>
                  <span className="wd-plain">{x.plain}</span>
                </span>
              </button>
              {on && x.lesson && (
                <Link href={`/learn#${x.lesson}`} className="wd-more mono t-xs">
                  See it break &rarr;
                </Link>
              )}
            </li>
          );
        })}
      </ul>
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button
          type="button"
          className="btn"
          onClick={() => setOpen(open.size === WORDS.length ? new Set() : new Set(WORDS.map((x) => x.w)))}
        >
          {open.size === WORDS.length ? "Flip them all back" : "Flip them all"}
        </button>
        <span className="t-sm text-[var(--soft)]">{open.size} of {WORDS.length} turned</span>
      </div>
    </div>
  );
}
