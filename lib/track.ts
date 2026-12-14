/* Sends one GA4 event. No-op until gtag has loaded, so it never throws. */
export function track(name: string, params: Record<string, string | number> = {}) {
  if (typeof window === "undefined") return;
  const g = (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag;
  if (typeof g === "function") g("event", name, params);
}
