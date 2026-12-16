"use client";

import { useEffect } from "react";
import { track } from "@/lib/track";

/*
 * One listener for the clicks worth counting: CV and free guide downloads, email and
 * WhatsApp contact, shop links, follow links, share buttons, and anything
 * marked data-ev="name" (extra data-ev-* attributes become event params).
 */
export default function TrackClicks() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.("a, button");
      if (!el) return;
      const page = location.pathname.replace(/\/+$/, "") || "/";
      const tagged = el.closest("[data-ev]") as HTMLElement | null;
      if (tagged) {
        const params: Record<string, string> = { page };
        for (const [k, v] of Object.entries(tagged.dataset)) {
          if (k.startsWith("ev") && k !== "ev" && v) params[k.slice(2).toLowerCase()] = v;
        }
        track(tagged.dataset.ev as string, params);
        return;
      }
      if (el.classList.contains("share-btn")) {
        track("share", { page, method: (el.textContent || "").trim().toLowerCase() });
        return;
      }
      const href = el.getAttribute("href") || "";
      if (!href) return;
      const file = href.match(/\/free\/([^/?#]+\.(?:pdf|zip))/i);
      if (file) track("guide_download", { page, file: file[1] });
      else if (/\.pdf($|\?)/i.test(href)) track("cv_download", { page });
      else if (href.startsWith("mailto:")) track("contact", { page, method: "email" });
      else if (href.includes("wa.me/91")) track("contact", { page, method: "whatsapp" });
      else if (href === "https://x.com/Deep__Boda") track("follow_click", { page, method: "x" });
      else if (href.includes("gumroad.com/l/")) track("shop_click", { page, product: href.split("/l/")[1]?.split(/[?#]/)[0] || "" });
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);
  return null;
}
