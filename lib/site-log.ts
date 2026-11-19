import { execFileSync } from "node:child_process";
import snapshot from "./site-log.json";

/* The commit log of this site, read at build time. If the build machine only
   has a shallow clone, the snapshot in site-log.json fills in the history. */

export type Commit = { h: string; d: string; s: string; kind: "fix" | "change" };

/* CV edits and names I keep private stay out of the public log */
const HIDE = /ctrlops|\bseven\b|\bcv\b|runbook|\bgcp\b|claims|skills|certificate number/i;

function fromGit(): { h: string; d: string; s: string }[] {
  try {
    return execFileSync("git", ["log", "--format=%h%x1f%cI%x1f%s"], { stdio: ["ignore", "pipe", "ignore"] })
      .toString()
      .trim()
      .split("\n")
      .filter(Boolean)
      .map((l) => {
        const [h, d, s] = l.split("\x1f");
        return { h, d, s };
      });
  } catch {
    return [];
  }
}

function load() {
  const live = fromGit();
  const seen = new Set(live.map((c) => c.h));
  const merged = [...live, ...(snapshot as { h: string; d: string; s: string }[]).filter((c) => !seen.has(c.h))];
  merged.sort((a, b) => (a.d < b.d ? 1 : -1));
  const hidden = merged.filter((c) => HIDE.test(c.s)).length;
  const commits: Commit[] = merged
    .filter((c) => !HIDE.test(c.s))
    .map((c) => ({
      ...c,
      kind: /^(fix|patch|hotfix)|\bfix(es|ed)?\b|\bpatch\b|breaking|dying|leaking/i.test(c.s) ? "fix" : "change",
    }));
  return { commits, hidden, total: merged.length };
}

export const SITE_LOG = load();
