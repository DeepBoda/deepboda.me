/* Browser side of rupee payments. Razorpay's checkout.js loads only when
   someone presses a pay button, so pages stay light. */

type RzpResponse = Record<string, string>;
type RzpOptions = Record<string, unknown> & { handler: (r: RzpResponse) => void };
type RzpInstance = { open: () => void; on: (ev: string, fn: (e: { error?: { description?: string } }) => void) => void };
type Win = {
  Razorpay?: new (o: RzpOptions) => RzpInstance;
  gtag?: (...a: unknown[]) => void;
  dbAuth?: { user: () => { email: string; name?: string } | null; signIn: (app?: string) => void };
};
export const win = () => window as unknown as Win;

let loading: Promise<void> | null = null;
function loadCheckout(): Promise<void> {
  if (win().Razorpay) return Promise.resolve();
  loading ||= new Promise<void>((res, rej) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.async = true;
    s.onload = () => res();
    s.onerror = () => {
      loading = null;
      rej(new Error("load"));
    };
    document.head.appendChild(s);
  });
  return loading;
}

export type PayDone = {
  ok: true;
  product: string;
  name: string;
  amount: number;
  payment: string;
  saved: boolean;
  token?: string;
  own?: string;
};

const WHY: Record<string, string> = {
  off: "Rupee payments are not switched on yet. Use Gumroad, or write to me.",
  slow: "Too many tries. Wait a minute and press again.",
  amount: "Type the amount we agreed, between ₹500 and ₹2,00,000.",
  note: "Add a few words about the job, like the quote date or what it is for.",
  signature: "The payment could not be checked. If money left your account, write to me with the payment id.",
  mismatch: "The payment did not match the order. Write to me with the payment id.",
  pending: "The bank has not confirmed the payment yet. If money left your account, it shows on your downloads page soon, or comes back by itself.",
  load: "Razorpay did not load. Check your connection or turn off the ad blocker for this page.",
  down: "Could not reach the payment server. Try again in a minute.",
};
export const payWhy = (e: string) => WHY[e] || WHY.down;

async function post(path: string, body: unknown) {
  const r = await fetch(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  try {
    return await r.json();
  } catch {
    return { ok: false, error: "down" };
  }
}

const THEME = { color: "#111111" };

/* One-time payment: guide, pack, team license or services advance.
   Resolves with the verified result, or rejects with an error code. */
export async function payOnce(product: string, extra: { amount?: number; note?: string } = {}): Promise<PayDone> {
  const [o] = await Promise.all([post("/api/pay/order", { product, ...extra }), loadCheckout().catch(() => null)]);
  if (!o.ok) throw new Error(o.error || "down");
  if (!win().Razorpay) throw new Error("load");
  return new Promise<PayDone>((resolve, reject) => {
    const Rzp = win().Razorpay!;
    const rzp = new Rzp({
      key: o.key,
      order_id: o.order,
      amount: o.amount,
      currency: "INR",
      name: "Deep Boda",
      description: o.name,
      prefill: o.prefill,
      theme: THEME,
      modal: { ondismiss: () => reject(new Error("closed")) },
      handler: async (resp: RzpResponse) => {
        const v = await post("/api/pay/verify", resp);
        if (v.ok) resolve(v as PayDone);
        else reject(new Error(v.error || "down"));
      },
    });
    rzp.on("payment.failed", () => {
      /* Razorpay shows its own retry screen; nothing to do until it closes. */
    });
    rzp.open();
  });
}

/* Premortem Pro, monthly. Needs the Google sign in, so Pro follows the account. */
export async function paySubscription(): Promise<{ license: string; tier: string; email: string }> {
  const [s] = await Promise.all([post("/api/pay/subscribe", {}), loadCheckout().catch(() => null)]);
  if (!s.ok) throw new Error(s.error || "down");
  if (s.already) return s;
  if (!win().Razorpay) throw new Error("load");
  return new Promise((resolve, reject) => {
    const Rzp = win().Razorpay!;
    const rzp = new Rzp({
      key: s.key,
      subscription_id: s.subscription,
      name: "Deep Boda",
      description: s.name,
      prefill: s.prefill,
      theme: THEME,
      modal: { ondismiss: () => reject(new Error("closed")) },
      handler: async (resp: RzpResponse) => {
        const v = await post("/api/pay/subverify", resp);
        if (v.ok) resolve(v);
        else reject(new Error(v.error || "down"));
      },
    });
    rzp.open();
  });
}

export const DONE_KEY = "pay-done";
export const fileUrl = (token: string) => `/api/pay/file?t=${encodeURIComponent(token)}`;
