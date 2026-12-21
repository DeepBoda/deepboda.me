import Link from "next/link";
import { SITE } from "@/lib/content";
import { DoorShop, DoorLearn, DoorOncall, DoorHire } from "./scene-art";

/* Four kinds of people land here and want four different things. One door
   each, in their own words, so nobody has to read the Kubernetes bits to find
   what they came for. */
const DOORS = [
  {
    who: "I run a business",
    sub: "No tech words, promise",
    line: "Find out in two minutes if your app is one bad day away from trouble. Then get it fixed by someone who has seen it break.",
    tint: "var(--l1)",
    art: DoorShop,
    links: [
      { href: "/checkup", label: "Take the checkup", primary: true },
      { href: "/services", label: "What I build" },
    ],
  },
  {
    who: "I am learning",
    sub: "Student, fresher, or switching in",
    line: "Five free courses made from real breakages, not slides. Earn XP, level up, no signup. Docker and Nginx is a good first one.",
    tint: "var(--l3)",
    art: DoorLearn,
    links: [
      { href: "/learn#containers", label: "Start the first course", primary: true },
      { href: "/learn#words", label: "Tech words, said plainly" },
    ],
  },
  {
    who: "I am already on call",
    sub: "Developer, DevOps, SRE",
    line: "Something broken right now? Find your error, see what the terminal printed for me, run the fix. Quiet night? Play the on call game.",
    tint: "var(--l4)",
    art: DoorOncall,
    links: [
      { href: "/writing#errors", label: "Find your error", primary: true },
      { href: "/play", label: "Play the on call game" },
    ],
  },
  {
    who: "I am hiring",
    sub: "Full time or contract",
    line: "Senior DevOps and full-stack, four and a half years on live products. One page with everything you would ask on a first call.",
    tint: "var(--l2)",
    art: DoorHire,
    links: [
      { href: "/hire", label: "The hiring page", primary: true },
      { href: SITE.cv, label: "CV, PDF", download: true },
    ],
  },
];

export default function Doors() {
  return (
    <section id="start" className="section" aria-labelledby="doors-h">
      <div className="wrap">
        <p className="eyebrow reveal">Start here</p>
        <h2 id="doors-h" className="h2 mt-4 max-w-[18ch] reveal">
          Who is reading? Pick your door.
        </h2>
        <ul className="doors mt-10">
          {DOORS.map((d, i) => {
            const Art = d.art;
            return (
              <li key={d.who} className="reveal">
                <div className="door" style={{ ["--tint" as string]: d.tint, ["--tilt" as string]: `${[-0.8, 0.6, -0.5, 0.9][i]}deg` }}>
                  <div className="door-art"><Art /></div>
                  <p className="mono t-xs text-[var(--faint)] mt-4">{d.sub}</p>
                  <h3 className="h4 mt-1.5">{d.who}</h3>
                  <p className="t-body text-[var(--mid)] mt-2.5 leading-relaxed">{d.line}</p>
                  <div className="door-links mt-auto pt-5">
                    {d.links.map((l) =>
                      "download" in l ? (
                        <a key={l.href} href={l.href} download className="link-u t-sm">{l.label}</a>
                      ) : (
                        <Link key={l.href} href={l.href} className={l.primary ? "door-go" : "link-u t-sm"}>
                          {l.label}
                          {l.primary && <span aria-hidden="true">&rarr;</span>}
                        </Link>
                      )
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
