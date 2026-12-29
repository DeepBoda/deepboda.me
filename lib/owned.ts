/* What this browser bought with rupees. Each entry keeps the purchase's own
   key (works as a download link until a refund), so guide pages can show
   "You own this" and a download button, signed in or not. When signed in,
   the account's purchases are pulled in once per visit, so a guide bought
   on the phone shows as owned on the laptop too. */
import { fileUrl, win } from "@/lib/pay-client";

export type Owned = { product: string; name: string; own: string; at: number; payment: string; amount?: number };

const KEY = "owned-v1";
const PULLED = "owned-pulled";

/* the team license is the same zip as the personal one */
const base = (product: string) => product.replace(/-team$/, "");

/* packs that hold other guides, so a guide page knows you have it already */
const IN_PACK: Record<string, string[]> = {
  everything: ["bundle", "k8s", "docker", "nginx", "gateway", "apple", "kb16", "linux", "play", "sampler"],
  bundle: ["k8s", "docker", "nginx", "gateway"],
};

export function readOwned(): Record<string, Owned> {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "{}");
    return v && typeof v === "object" ? v : {};
  } catch {
    return {};
  }
}

export function addOwned(items: (Partial<Owned> & { product: string })[]) {
  const m = readOwned();
  let changed = false;
  for (const i of items) {
    if (!i.own || !/^pay_[A-Za-z0-9]+\.own\.[a-f0-9]{32}$/.test(i.own)) continue;
    const k = base(i.product);
    if (m[k]?.own === i.own) continue;
    m[k] = { product: i.product, name: i.name || "", own: i.own, at: i.at || Math.floor(Date.now() / 1000), payment: i.payment || i.own.split(".")[0], amount: i.amount };
    changed = true;
  }
  if (!changed) return;
  try {
    localStorage.setItem(KEY, JSON.stringify(m));
  } catch {}
  window.dispatchEvent(new Event("owned"));
}

/* The purchase that gives you this guide: bought on its own first, else a
   pack that has it inside. */
export function ownedFor(id: string, m = readOwned()): { o: Owned; via?: string } | null {
  const k = base(id);
  if (m[k]) return { o: m[k] };
  for (const [pack, inside] of Object.entries(IN_PACK)) if (inside.includes(k) && m[pack]) return { o: m[pack], via: m[pack].name };
  return null;
}

export const ownedUrl = (o: Owned) => fileUrl(o.own);

let pulling: Promise<void> | null = null;
export function pullOwned(force = false): Promise<void> {
  if (!win().dbAuth?.user()) return Promise.resolve();
  try {
    if (!force && sessionStorage.getItem(PULLED) === "1") return Promise.resolve();
  } catch {}
  pulling ||= fetch("/api/pay/mine", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => {
      if (!d?.ok) return;
      addOwned(d.items.map((i: { product: string; name: string; own: string | null; at: number; payment: string; amount: number }) => ({ ...i, own: i.own || undefined })));
      try {
        sessionStorage.setItem(PULLED, "1");
      } catch {}
    })
    .catch(() => {})
    .finally(() => {
      pulling = null;
    });
  return pulling;
}
