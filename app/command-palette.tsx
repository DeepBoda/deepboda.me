"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { SITE } from "@/lib/content";
import { POSTS } from "@/lib/posts";
import { MENU_TOGGLE_EVENT } from "./smooth-scroll";

export const PALETTE_EVENT = "app:palette";

type Item = {
  group: "Pages" | "Writing" | "Do";
  label: string;
  hint: string;
  keys: string;
  run: () => void;
};

export default function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [at, setAt] = useState(0);
  const [note, setNote] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const opener = useRef<Element | null>(null);

  const items = useMemo<Item[]>(() => {
    const go = (href: string) => () => {
      setOpen(false);
      router.push(href);
    };
    const pages: Item[] = [
      ["/", "Home", "One request down the stack", "start index"],
      ["/work", "Work", "Platforms I built and run", "projects case study"],
      ["/experience", "Experience", "Four and a half years, year by year", "cv resume timeline"],
      ["/release-check", "Release check", "Will Google or Apple block your build in February", "16kb 16 kb play store app store developer id pkg aab apk deadline feb 2027 audit"],
      ["/check", "Free checks", "16 KB, Firebase rules, Supabase RLS, in your browser", "free check checker security scan audit vibe coded ai app checklist firebase supabase 16kb"],
      ["/check/supabase-rls", "Supabase RLS checker", "Paste your SQL, see tables open to anyone", "supabase rls row level security checker policy anon public table view security definer audit postgres"],
      ["/check/firebase-rules", "Firebase security rules checker", "Paste Firestore, Storage or Realtime Database rules", "firebase firestore storage realtime database rtdb security rules checker test mode open request.auth audit"],
      ["/check/16kb-page-size", "16 KB page size checker", "Drop an APK or AAB, free, nothing uploaded", "16kb 16 kb page size checker apk aab so elf alignment zipalign play store feb 2027 flutter react native"],
      ["/checkup", "The 2 minute app checkup", "For business owners, no tech words", "checkup audit health check owner founder business backup risk score"],
      ["/learn", "Learn: free courses", "XP, levels, badges, checkpoint quizzes", "course learn quiz xp level badge tutorial training"],
      ["/play", "Play: On call", "Eight alerts, find what broke", "game quiz incident learn"],
      ["/receipts", "Receipts", "The actual config diffs", "kubernetes yaml diff proof eks redis alb"],
      ["/shop", "Shop", "Field guides and labs", "buy book guide kubernetes docker nginx gumroad"],
      ["/log", "Site log", "Every commit to this site", "changelog git deploys history"],
      ["/hire", "Hire", "Immediate joiner, how to reach me", "contact job available"],
      ["/services", "Services", "Projects, retainers, audits", "freelance consulting"],
      ["/writing", "Writing", "Notes from production", "blog articles posts"],
      ["/tools", "Tools I use", "What is open right now", "setup uses"],
      ["/play/lab", "Break it, fix it", "Live infrastructure incident game", "game play lab incident deploy canary oom nginx"],
      ["/how-this-site-is-built", "How it's built", "This site, documented", "nextjs colophon"],
    ].map(([href, label, hint, keys]) => ({ group: "Pages", label, hint, keys, run: go(href) }));

    const posts: Item[] = POSTS.map((p) => ({
      group: "Writing",
      label: p.title,
      hint: p.read,
      keys: p.tags.join(" ") + " " + p.summary,
      run: go(`/writing/${p.slug}`),
    }));

    const acts: Item[] = [
      {
        group: "Do",
        label: "Copy email address",
        hint: SITE.email,
        keys: "mail contact",
        run: async () => {
          try {
            await navigator.clipboard.writeText(SITE.email);
            setNote("Email copied");
            setTimeout(() => setOpen(false), 700);
          } catch {
            window.location.href = `mailto:${SITE.email}`;
          }
        },
      },
      {
        group: "Do",
        label: "Open the CV as plain text",
        hint: "curl deepboda.in/cv.txt",
        keys: "resume txt terminal curl",
        run: () => {
          setOpen(false);
          window.open("/cv.txt", "_blank", "noopener");
        },
      },
      {
        group: "Do",
        label: "Download CV",
        hint: "PDF",
        keys: "resume pdf",
        run: () => {
          setOpen(false);
          window.open(SITE.cv, "_blank", "noopener");
        },
      },
      {
        group: "Do",
        label: "Open LinkedIn",
        hint: "linkedin.com/in/deep-boda",
        keys: "social profile",
        run: () => {
          setOpen(false);
          window.open(SITE.linkedin, "_blank", "noopener");
        },
      },
      {
        group: "Do",
        label: "Switch light or dark",
        hint: "Theme",
        keys: "theme dark light mode",
        run: () => {
          setOpen(false);
          document.querySelector<HTMLButtonElement>(".theme-toggle")?.click();
        },
      },
    ];
    return [...pages, ...acts, ...posts];
  }, [router]);

  const shown = useMemo(() => {
    const words = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
    if (!words.length) return items;
    return items.filter((it) => {
      const hay = `${it.label} ${it.hint} ${it.keys} ${it.group}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    });
  }, [q, items]);

  useEffect(() => setAt(0), [q]);

  /* open and close */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const typing = t && (/input|textarea|select/i.test(t.tagName) || t.isContentEditable);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === "/" && !typing && !open) {
        e.preventDefault();
        setOpen(true);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener(PALETTE_EVENT, onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(PALETTE_EVENT, onOpen);
    };
  }, [open]);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent(MENU_TOGGLE_EVENT, { detail: { open } }));
    if (open) {
      opener.current = document.activeElement;
      setQ("");
      setNote("");
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      requestAnimationFrame(() => input.current?.focus());
      return () => {
        document.body.style.overflow = prev;
        (opener.current as HTMLElement | null)?.focus?.({ preventScroll: true });
      };
    }
  }, [open]);

  /* keep the active row in view */
  useEffect(() => {
    list.current
      ?.querySelector<HTMLElement>(`[data-i="${at}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [at]);

  const onInputKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setAt((a) => Math.min(shown.length - 1, a + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setAt((a) => Math.max(0, a - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      shown[at]?.run();
    } else if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
    } else if (e.key === "Tab") {
      e.preventDefault();
    }
  };

  if (!open) return null;

  let lastGroup = "";
  return (
    <div className="cp-root" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}>
      <div className="cp" role="dialog" aria-modal="true" aria-label="Search the site">
        <div className="cp-top">
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" />
          </svg>
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={onInputKey}
            placeholder="Search or jump to"
            aria-label="Search"
            role="combobox"
            aria-expanded="true"
            aria-controls="cp-list"
            aria-activedescendant={shown[at] ? `cp-${at}` : undefined}
            autoComplete="off"
            spellCheck={false}
          />
          <button type="button" className="cp-esc mono" onClick={() => setOpen(false)}>
            esc
          </button>
        </div>
        <ul ref={list} id="cp-list" role="listbox" className="cp-list">
          {shown.length === 0 && <li className="cp-empty">Nothing for &ldquo;{q}&rdquo;. Try kubernetes, cv or game.</li>}
          {shown.map((it, i) => {
            const head = it.group !== lastGroup;
            lastGroup = it.group;
            return (
              <li key={it.group + it.label} role="presentation">
                {head && <p className="cp-group" aria-hidden="true">{it.group}</p>}
                <div
                  id={`cp-${i}`}
                  data-i={i}
                  role="option"
                  aria-selected={i === at}
                  className="cp-item"
                  onMouseMove={() => i !== at && setAt(i)}
                  onClick={() => it.run()}
                >
                  <span className="cp-label">{it.label}</span>
                  <span className="cp-hint">{it.hint}</span>
                </div>
              </li>
            );
          })}
        </ul>
        <div className="cp-foot mono" aria-live="polite">
          {note || (
            <>
              <span><kbd>↑</kbd><kbd>↓</kbd> move</span>
              <span><kbd>enter</kbd> open</span>
              <span className="max-sm:hidden"><kbd>/</kbd> or <kbd>ctrl k</kbd> anywhere</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
