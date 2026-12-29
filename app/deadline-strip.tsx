import Link from "next/link";
import { Gate } from "./release-check/art";
import DaysLeft from "./release-check/days-left";
import GeoSwap from "./geo-swap";
import { INR, PAY_INR, rupees } from "@/lib/inr";

/* One date that matters to anyone with an app in a store. Drops off the home
   page on the first build after the deadline week. */
const OVER = Date.now() > Date.UTC(2027, 1, 8);

export default function DeadlineStrip() {
  if (OVER) return null;
  return (
    <section className="wrap" aria-labelledby="deadline-h">
      <div className="dl reveal" style={{ ["--tint" as string]: "var(--l4)" }}>
        <div className="dl-art"><Gate /></div>
        <div className="min-w-0">
          <p className="t-sm text-[var(--soft)]"><DaysLeft /></p>
          <h2 id="deadline-h" className="h3 mt-2 max-w-[24ch]">Got an app on Google Play? Check it before February.</h2>
          <p className="mt-3 t-body text-[var(--mid)] leading-relaxed max-w-[52ch]">
            Google will refuse updates that have one old library inside. Your
            build may not warn you. Pick what you have and see if it affects
            you. Takes ten seconds.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link href="/release-check" className="btn-primary" data-ev="release_check_home">See if you need it</Link>
            <Link href="/writing/fix-16kb-flutter" className="btn">Fix it yourself, free</Link>
            <Link href="/shop/flutter-16kb-fix" className="hit link-u t-sm text-[var(--mid)]" data-ev="kit16_home">Or get my scripts, {PAY_INR ? <GeoSwap world="$12" india={rupees(INR.kb16.inr)} /> : "$12"}</Link>
          </div>
          <p className="mt-5 t-sm text-[var(--soft)]">
            Node 22, Ubuntu 22.04, Lambda runtimes, EKS versions and more:{" "}
            <Link href="/deadlines-2027" className="link-u text-[var(--ink)]" data-ev="deadlines_home">every 2027 deadline on one page</Link>.
          </p>
        </div>
      </div>
    </section>
  );
}
