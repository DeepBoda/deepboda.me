"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SITE } from "@/lib/content";
import { ContactForm } from "@/app/forms";
import { PAY_INR, RELEASE, rupees } from "@/lib/inr";

type Verdict = "check" | "maybe" | "skip";

const KINDS: { id: string; t: string; s: string; v: Verdict; head: string; body: string }[] = [
  {
    id: "flutter",
    t: "Flutter or React Native app",
    s: "On Google Play",
    v: "check",
    head: "Yes, check it.",
    body: "These apps always carry the kind of files this rule is about. Recent Flutter builds are fine on their own. The risk is an old plugin or SDK inside, and the build does not warn you about it.",
  },
  {
    id: "game",
    t: "Android game",
    s: "Unity, Unreal or another engine",
    v: "check",
    head: "Yes, check it.",
    body: "Games carry a lot of these files, from the engine and from ad and analytics SDKs. Any one of them can hold the update back.",
  },
  {
    id: "unknown",
    t: "Android app, no idea how it was made",
    s: "Someone else built it",
    v: "check",
    head: "Yes, check it.",
    body: "If the person who built it is gone, better to find out now than on the day you need to push a fix.",
  },
  {
    id: "native",
    t: "Kotlin or Java app",
    s: "On Google Play",
    v: "maybe",
    head: "Maybe. Look inside first.",
    body: "If everything in it is plain Kotlin or Java, you are already fine. If a library brought a .so file with it, you need the check. In Android Studio pick Build, then Analyze APK, and look for a lib folder. No lib folder means you can skip me.",
  },
  {
    id: "pkg",
    t: "Mac installer, a .pkg file",
    s: "You hand it out yourself",
    v: "check",
    head: "Yes, and this one is urgent.",
    body: "If it was signed with the old certificate, it will no longer install from 1 Feb 2027. That includes old installers still sitting on your download page.",
  },
  {
    id: "mac",
    t: "Mac app, outside the App Store",
    s: "A DMG or a zip",
    v: "maybe",
    head: "Your current version is probably fine.",
    body: "Apple says apps that were notarized with a secure timestamp keep working. But you cannot sign the next version with an old certificate. My free post shows how to check which one you have.",
  },
  {
    id: "ios",
    t: "iPhone app only",
    s: "On the App Store",
    v: "skip",
    head: "No. Keep your $49.",
    body: "None of these rules are about iPhone apps on the App Store. If something else is wrong with your release, write to me about that instead.",
  },
];

const TINT: Record<Verdict, string> = { check: "--l4", maybe: "--l1", skip: "--l6" };

export default function Quick() {
  const [id, setId] = useState<string | null>(null);
  /* India pays in rupees; read after load, the head script sets data-geo */
  const [price, setPrice] = useState("$49");
  useEffect(() => {
    const read = () => setPrice(PAY_INR && document.documentElement.dataset.geo === "IN" ? rupees(RELEASE.inr) : "$49");
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-geo"] });
    return () => mo.disconnect();
  }, []);
  const k = KINDS.find((x) => x.id === id);

  /* on a phone the answer lands below the list, so bring it into view */
  const answer = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = answer.current;
    if (!id || !el || el.getBoundingClientRect().top < window.innerHeight * 0.7) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
  }, [id]);

  const subject = `Release check: ${k?.t ?? "my app"}`;
  const body = [
    "Hi Deep,",
    "",
    `I would like the ${price} release check.`,
    "",
    `What I have: ${k?.t ?? ""}`,
    "Store or download link: ",
    "My next update is due: ",
    "",
    "Tell me how to send you the file.",
  ].join("\n");
  const mail = `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const wa = `https://wa.me/${SITE.phone.replace(/\D/g, "")}?text=${encodeURIComponent(`${subject}\n\n${body}`)}`;

  return (
    <div className="oc-shell br" style={{ ["--tint" as string]: "var(--l2)" }}>
      <fieldset className="br-step !mb-0">
        <legend className="br-legend">What do you have?</legend>
        <div className="rk-kinds">
          {KINDS.map((x) => (
            <button
              key={x.id}
              type="button"
              className="br-card"
              aria-pressed={id === x.id}
              onClick={() => setId(x.id)}
              data-ev="release_check_pick"
              data-ev-kind={x.id}
            >
              <span className="font-semibold">{x.t}</span>
              <span className="t-sm text-[var(--soft)] leading-snug">{x.s}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <div aria-live="polite" ref={answer}>
        {k ? (
          <div className="rk-answer" style={{ ["--tint" as string]: `var(${TINT[k.v]})` }}>
            <p className="h4">{k.head.replace("$49", price)}</p>
            <p className="mt-2 text-[var(--mid)] leading-relaxed max-w-[64ch]">{k.body}</p>
            {k.v !== "skip" && (
              <div className="mt-5 flex flex-wrap gap-3">
                <a href={mail} className="btn-primary" data-ev="release_check_send" data-ev-method="email" data-ev-kind={k.id}>
                  Ask for the check by email
                </a>
                <a href={wa} className="btn" target="_blank" rel="noopener" data-ev="release_check_send" data-ev-method="whatsapp" data-ev-kind={k.id}>
                  Ask on WhatsApp
                </a>
                {k.id === "mac" && (
                  <Link href="/writing/developer-id-1-feb-2027" className="btn">
                    Check it yourself, free
                  </Link>
                )}
              </div>
            )}
            {k.v !== "skip" && (
              <p className="mt-4 t-xs text-[var(--soft)] leading-relaxed max-w-[64ch]">
                Those open your own email or WhatsApp with the message written.
                Or ask right here. No file and no money until I reply.
              </p>
            )}
            {k.v !== "skip" && (
              <details className="fm-details mt-5" data-ev="release_check_form_open">
                <summary>Ask right here instead</summary>
                <div className="mt-4">
                  <ContactForm
                    key={k.id}
                    topics={[`Release check: ${k.t}`]}
                    source="release-check"
                    cta="Ask for the check"
                    defaultMessage={"Store or download link: \nMy next update is due: "}
                  />
                </div>
              </details>
            )}
          </div>
        ) : (
          <p className="mt-5 t-sm text-[var(--soft)]">Pick one and I will tell you if you need this.</p>
        )}
      </div>
    </div>
  );
}
