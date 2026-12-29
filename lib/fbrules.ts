/* Reads Firebase Security Rules as text and lists the patterns Firebase's own
   docs call insecure. Nothing is sent anywhere. Cloud Firestore and Cloud
   Storage rules are scanned statement by statement with their match path;
   Realtime Database rules are walked as JSON, parent before child.
   Sources: firebase.google.com/docs/rules/insecure-rules,
   /docs/firestore/security/rules-structure, /docs/storage/security. */

export type Sev = "crit" | "high" | "warn" | "info";
export type Kind = "firestore" | "storage" | "rtdb";

export type Finding = {
  sev: Sev;
  id: string;
  title: string;
  why: string;
  fix: string;
  line: number;
  code: string;
  path: string;
};

export type Result = {
  kind: Kind;
  findings: Finding[];
  rules: number;
  worst: Sev | null;
  expires: { date: string; days: number } | null;
};

const ORDER: Sev[] = ["crit", "high", "warn", "info"];
const DAY = 86400000;
const READS = ["read", "get", "list"];

export function detect(text: string): Kind | null {
  if (/service\s+cloud\.firestore/.test(text)) return "firestore";
  if (/service\s+firebase\.storage/.test(text)) return "storage";
  if (/^\s*(\/\/[^\n]*\n\s*|\/\*[\s\S]*?\*\/\s*)*\{[\s\S]*"rules"\s*:/.test(text)) return "rtdb";
  if (/\ballow\s+(read|write|get|list|create|update|delete)\b/.test(text)) return "firestore";
  return null;
}

/* Blank out comments and string contents but keep every offset, so line
   numbers and positions stay true. */
function mask(text: string) {
  let out = "";
  let i = 0;
  while (i < text.length) {
    const c = text[i];
    const n = text[i + 1];
    if (c === "/" && n === "/") {
      while (i < text.length && text[i] !== "\n") { out += " "; i++; }
    } else if (c === "/" && n === "*") {
      while (i < text.length && !(text[i] === "*" && text[i + 1] === "/")) { out += text[i] === "\n" ? "\n" : " "; i++; }
      out += "  "; i += 2;
    } else if (c === '"' || c === "'") {
      out += c; i++;
      while (i < text.length && text[i] !== c && text[i] !== "\n") { out += text[i] === "\\" ? " " : "x"; if (text[i] === "\\") { out += " "; i++; } i++; }
      if (i < text.length) { out += text[i]; i++; }
    } else { out += c; i++; }
  }
  return out;
}

const lineOf = (text: string, pos: number) => text.slice(0, pos).split("\n").length;
const lineText = (text: string, line: number) => (text.split("\n")[line - 1] || "").trim().slice(0, 160);
const squash = (s: string) => s.replace(/\s+/g, "").replace(/^\((.*)\)$/, "$1");

function testDate(cond: string): { date: string; days: number; rest: string } | null {
  const m = cond.match(/request\.time\s*<\s*timestamp\.date\(\s*(\d{4})\s*,\s*(\d{1,2})\s*,\s*(\d{1,2})\s*\)/);
  if (!m) return null;
  const t = Date.UTC(+m[1], +m[2] - 1, +m[3]);
  const now = new Date();
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const rest = squash(cond.replace(m[0], "")).replace(/^&&|&&$/g, "");
  return { date: new Date(t).toISOString().slice(0, 10), days: Math.round((t - today) / DAY), rest };
}

const ANY_AUTH = /^(request\.auth(\.uid)?!=null|null!=request\.auth(\.uid)?)$/;
const fmtDate = (iso: string) =>
  new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

function finish(kind: Kind, findings: Finding[], rules: number): Result {
  const seen = new Set<string>();
  const list = findings
    .filter((f) => (seen.has(f.id + f.line) ? false : (seen.add(f.id + f.line), true)))
    .sort((a, b) => ORDER.indexOf(a.sev) - ORDER.indexOf(b.sev) || a.line - b.line);
  const t = list.find((f) => f.id === "test-mode");
  const exp = t ? t.title.match(/(\d{4}-\d{2}-\d{2})/) : null;
  let expires = null;
  if (t && exp) {
    const now = new Date();
    expires = { date: exp[1], days: Math.round((Date.parse(exp[1] + "T00:00:00Z") - Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())) / DAY) };
  }
  for (const x of list) if (x.id === "test-mode") x.title = x.title.replace(/\d{4}-\d{2}-\d{2}/, (d) => fmtDate(d));
  return { kind, findings: list, rules, worst: list.length ? list[0].sev : null, expires };
}

/* ---------- Cloud Firestore and Cloud Storage ---------- */

type Allow = { methods: string[]; cond: string | null; path: string; pos: number };

function allows(text: string): Allow[] {
  const m = mask(text);
  const stack: { kind: "match" | "other"; path: string }[] = [];
  const out: Allow[] = [];
  let i = 0;
  while (i < m.length) {
    const rest = m.slice(i);
    const mm = rest.match(/^match\s+(\S+)\s*\{/);
    if (mm && (i === 0 || /[\s{};]/.test(m[i - 1]))) {
      stack.push({ kind: "match", path: mm[1] });
      i += mm[0].length;
      continue;
    }
    const am = rest.match(/^allow\s+([a-z,\s]+?)\s*(:|;)/);
    if (am && (i === 0 || /[\s{};]/.test(m[i - 1]))) {
      const methods = am[1].split(",").map((s) => s.trim()).filter(Boolean);
      let end = i + am[0].length;
      let cond: string | null = null;
      if (am[2] === ":") {
        let depth = 0;
        let j = end;
        while (j < m.length) {
          const ch = m[j];
          if (ch === "(" || ch === "[" || ch === "{") depth++;
          else if (ch === ")" || ch === "]" || ch === "}") { if (depth === 0) break; depth--; }
          else if (ch === ";" && depth === 0) break;
          j++;
        }
        cond = text.slice(end, j).replace(/^\s*if\b/, "").trim();
        end = j + 1;
      }
      const path = stack.filter((s) => s.kind === "match").map((s) => s.path).join("");
      out.push({ methods, cond, path, pos: i });
      i = end;
      continue;
    }
    if (m[i] === "{") stack.push({ kind: "other", path: "" });
    else if (m[i] === "}") stack.pop();
    i++;
  }
  return out;
}

/* /databases/{database}/documents/users/{userId} -> users/{userId} */
function shortPath(path: string, kind: Kind) {
  const p = kind === "firestore" ? path.replace(/^\/databases\/\{[^}]+\}\/documents/, "") : path.replace(/^\/b\/\{[^}]+\}\/o/, "");
  return p || "/";
}
const recursive = (p: string) => /=\*\*\}/.test(p);
const everything = (p: string) => /^\/\{[^}/]+=\*\*\}$/.test(p);

export function checkRulesText(text: string, kind: Kind): Result {
  if (kind === "rtdb") return checkRtdb(text);
  const list = allows(text);
  const f: Finding[] = [];
  const add = (a: Allow, x: Omit<Finding, "line" | "code" | "path">) => {
    const line = lineOf(text, a.pos);
    f.push({ ...x, line, code: lineText(text, line), path: shortPath(a.path, kind) });
  };
  const noun = kind === "storage" ? "file" : "document";
  const store = kind === "storage" ? "your storage bucket" : "your database";
  let open = 0;

  for (const a of list) {
    const p = shortPath(a.path, kind);
    const where = everything(p) ? `every ${noun} in ${store}` : recursive(p) ? `everything under ${p.replace(/\/\{[^}]+=\*\*\}$/, "") || "/"}` : p;
    const reads = a.methods.every((x) => READS.includes(x));
    const c = a.cond === null ? "true" : squash(a.cond);
    const td = a.cond ? testDate(a.cond) : null;

    if (c === "false") continue;
    open++;

    if (td && (td.rest === "" || td.rest === "true")) {
      add(a, {
        sev: "crit",
        id: "test-mode",
        title: td.days < 0 ? `Test mode rules, expired on ${td.date}` : `Test mode rules, open to everyone until ${td.date}`,
        why: td.days < 0
          ? `These are the rules Firebase writes when you pick test mode. The date has passed, so every ${a.methods.join(" and ")} from your app is refused now. Empty screens since that day come from this.`
          : `These are the rules Firebase writes when you pick test mode. Until that date anyone with your project ID can ${a.methods.join(" and ")} ${where}. On the day itself, everything starts being refused. Two problems, one rule.`,
        fix: kind === "storage"
          ? "match /user/{userId}/{fileName} {\n  allow read, write: if request.auth.uid == userId;\n}"
          : "match /users/{userId} {\n  allow read, write: if request.auth != null && request.auth.uid == userId;\n}",
      });
      continue;
    }

    if (c === "true") {
      if (!reads || everything(p)) {
        add(a, {
          sev: "crit",
          id: reads ? "open-read-all" : "open-write",
          title: reads ? `Anyone can read ${where}` : `Anyone can ${a.methods.join(" and ")} ${where}`,
          why: `There is no condition, so this applies to people who are not signed in. Firebase's own docs call this open access: anyone who finds your project ID, which ships inside your app, can ${reads ? "copy" : "change or delete"} the data.`,
          fix: kind === "storage"
            ? "match /user/{userId}/{fileName} {\n  allow read, write: if request.auth.uid == userId;\n}"
            : "match /posts/{postId} {\n  allow read: if true;  // only if posts are meant to be public\n  allow create: if request.auth.uid == request.resource.data.author_uid;\n  allow update, delete: if request.auth.uid == resource.data.author_uid;\n}",
        });
      } else {
        add(a, {
          sev: "warn",
          id: "open-read",
          title: `Anyone can read ${where}`,
          why: `Fine if this is meant to be public, like published posts or product photos. Not fine if it holds emails, orders or anything personal: no sign in is needed to read it.`,
          fix: `match ${p} {\n  allow read: if request.auth != null;  // or keep it public on purpose\n}`,
        });
      }
      continue;
    }

    if (ANY_AUTH.test(c) || (td && ANY_AUTH.test(td.rest))) {
      const sev: Sev = !reads || recursive(p) ? "high" : "warn";
      add(a, {
        sev,
        id: "any-auth",
        title: `Any signed in user can ${a.methods.join(" and ")} ${where}`,
        why: `Signed in is not the same as allowed. Any account can ${reads ? "read" : "change"} every ${noun} here, including other people's. If anyone can sign up for your app, this is close to open. Firebase's docs list this as not recommended.`,
        fix: kind === "storage"
          ? "match /user/{userId}/{fileName} {\n  allow read, write: if request.auth.uid == userId;\n}"
          : "match /users/{userId} {\n  allow read, write: if request.auth != null && request.auth.uid == userId;\n}",
      });
    }

    const hijack = c.match(/request\.auth\.uid==request\.resource\.data\.(\w+)|request\.resource\.data\.(\w+)==request\.auth\.uid/);
    if (hijack && a.methods.some((x) => x === "update" || x === "write")) {
      const field = hijack[1] || hijack[2];
      if (!new RegExp(`(?<!request\\.)resource\\.data\\.${field}\\b`).test(c)) {
        add(a, {
          sev: "high",
          id: "owner-new-only",
          title: `Updates check only the new data in ${p}`,
          why: `This checks that the new version says ${field} is you, not that the ${noun} was yours before. Someone can update another person's ${noun} by writing their own uid into ${field}.`,
          fix: `allow update: if request.auth.uid == request.resource.data.${field}\n  && request.auth.uid == resource.data.${field};`,
        });
      }
    }

    if (kind === "storage" && a.methods.some((x) => ["write", "create", "update"].includes(x)) && !/request\.resource\.size/.test(c)) {
      add(a, {
        sev: "warn",
        id: "no-size",
        title: everything(p) ? "Uploads anywhere in your bucket have no size or type limit" : `Uploads to ${p} have no size or type limit`,
        why: "Whoever is allowed to upload here can upload a 5 GB video as easily as a photo, and you pay for the storage and the downloads. Firebase's docs show how to limit size and type in the rule.",
        fix: "allow write: if request.auth.uid == userId\n  && request.resource.size < 5 * 1024 * 1024\n  && request.resource.contentType.matches('image/.*');",
      });
    }

    if (/\b(get|exists)\(/.test(a.cond || "")) {
      add(a, {
        sev: "info",
        id: "get-cost",
        title: `This rule reads another document to decide`,
        why: "Role checks with get() or exists() work, and Firebase charges each one as a document read. Fine, just know it shows up on the bill.",
        fix: "",
      });
    }
  }

  if (kind === "firestore") {
    const wide = list.filter((a) => everything(shortPath(a.path, kind)) && (a.cond === null || squash(a.cond) !== "false"));
    const narrow = list.filter((a) => !everything(shortPath(a.path, kind)) && a.cond && squash(a.cond) === "false");
    if (wide.length && list.length > wide.length) {
      const a = wide[0];
      add(a, {
        sev: wide.some((w) => w.cond === null || squash(w.cond) === "true" || ANY_AUTH.test(squash(w.cond))) ? "high" : "warn",
        id: "overlap",
        title: "A catch all rule overrides your other rules",
        why: `match /{document=**} covers every collection. When more than one rule matches, Firestore allows the request if any of them allows it, so your stricter rules${narrow.length ? ", including the ones that say false," : ""} lose to this one.`,
        fix: "Remove the {document=**} block and give each collection its own match with its own condition.",
      });
    }
    if (list.some((a) => recursive(a.path)) && !/rules_version\s*=\s*['"]2['"]/.test(text)) {
      f.push({
        sev: "info",
        id: "version",
        title: "No rules_version = '2' at the top",
        why: "Without it, a {name=**} wildcard matches one or more path parts, not zero or more, so a rule like /cities/{city}/{document=**} does not cover the city document itself. Check that the rule covers what you think it does.",
        fix: "rules_version = '2';",
        line: 1,
        code: lineText(text, 1),
        path: "/",
      });
    }
  }

  if (list.length && open === 0) {
    f.push({
      sev: "info",
      id: "closed",
      title: "Everything is closed to apps",
      why: "Every rule here says false. Only your server code with the Admin SDK or Cloud Functions can read and write. If your app reads Firebase directly, it will get permission errors.",
      fix: "",
      line: lineOf(text, list[0].pos),
      code: lineText(text, lineOf(text, list[0].pos)),
      path: "/",
    });
  }

  return finish(kind, f, list.length);
}

/* ---------- Realtime Database ---------- */

/* JSON with line and block comments, which Firebase accepts in database.rules.json. */
function stripJsonComments(text: string) {
  let out = "";
  let i = 0;
  let str = false;
  while (i < text.length) {
    const c = text[i];
    if (str) {
      out += c;
      if (c === "\\") { out += text[i + 1] ?? ""; i += 2; continue; }
      if (c === '"') str = false;
      i++;
      continue;
    }
    if (c === '"') { str = true; out += c; i++; continue; }
    if (c === "/" && text[i + 1] === "/") { while (i < text.length && text[i] !== "\n") { out += " "; i++; } continue; }
    if (c === "/" && text[i + 1] === "*") {
      out += "  "; i += 2;
      while (i < text.length && !(text[i] === "*" && text[i + 1] === "/")) { out += text[i] === "\n" ? "\n" : " "; i++; }
      out += "  "; i += 2;
      continue;
    }
    out += c; i++;
  }
  return out;
}

export function checkRtdb(text: string): Result {
  let data: unknown;
  try {
    data = JSON.parse(stripJsonComments(text));
  } catch {
    throw new Error("These look like Realtime Database rules, but the JSON does not parse. Check for a missing comma or quote.");
  }
  const rules = (data as { rules?: unknown })?.rules;
  if (!rules || typeof rules !== "object") throw new Error('No "rules" object found. Realtime Database rules start with { "rules": { ... } }.');
  const f: Finding[] = [];
  let count = 0;

  const locate = (key: string, val: unknown, path: string) => {
    const lit = typeof val === "string" ? JSON.stringify(val) : String(val);
    const re = new RegExp(`"${key.replace(/[.$]/g, "\\$&")}"\\s*:\\s*${lit.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`);
    const pos = text.search(re);
    const line = pos < 0 ? 1 : lineOf(text, pos);
    return { line, code: lineText(text, line), path };
  };

  const walk = (node: Record<string, unknown>, path: string, granted: { read: string | null; write: string | null }) => {
    const next = { ...granted };
    for (const op of ["read", "write"] as const) {
      const key = `.${op}`;
      if (!(key in node)) continue;
      count++;
      const v = node[key];
      const s = typeof v === "string" ? v.replace(/\s+/g, "") : v;
      const at = locate(key, v, path);
      if ((s === false || s === "false") && granted[op]) {
        f.push({
          ...at, sev: "high", id: "cascade",
          title: `".${op}": false at ${path} does nothing`,
          why: `A parent path (${granted[op]}) already allows ${op}. In Realtime Database, rules cascade down: a deeper rule can add access but cannot take it away. Firebase's docs call this improperly inherited rules.`,
          fix: `Move the broad ".${op}" down to the children that really need it, and leave ${path} without it.`,
        });
        continue;
      }
      if (s === true || s === "true") {
        const root = path === "/";
        f.push({
          ...at,
          sev: op === "write" || root ? "crit" : "warn",
          id: op === "write" ? "rt-open-write" : root ? "rt-open-read-all" : "rt-open-read",
          title: `Anyone can ${op} ${root ? "your whole database" : path}`,
          why: op === "write" || root
            ? `No sign in needed. Anyone who finds your database URL, which ships inside your app, can ${op === "write" ? "change or delete" : "copy"} ${root ? "everything" : "everything under " + path}. Firebase's docs call this open access.`
            : "Fine if this part is meant to be public. Not fine if it holds anything personal.",
          fix: `"$uid": {\n  ".read": "auth !== null && auth.uid === $uid",\n  ".write": "auth !== null && auth.uid === $uid"\n}`,
        });
        next[op] = path;
        continue;
      }
      if (typeof s === "string") {
        const nm = s.match(/^now<(\d{12,14})$/);
        if (nm) {
          const d = new Date(+nm[1]);
          const iso = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())).toISOString().slice(0, 10);
          const days = Math.round((Date.parse(iso + "T00:00:00Z") - Date.now()) / DAY);
          f.push({
            ...at, sev: "crit", id: "test-mode",
            title: days < 0 ? `Test mode rules, expired on ${iso}` : `Test mode rules, open to everyone until ${iso}`,
            why: days < 0
              ? `The date in "now < ${nm[1]}" has passed, so every ${op} is refused now.`
              : `Until that date anyone can ${op} ${path === "/" ? "your whole database" : path}. Then every ${op} is refused.`,
            fix: `"$uid": {\n  ".${op}": "auth !== null && auth.uid === $uid"\n}`,
          });
          next[op] = path;
          continue;
        }
        if (/^auth(\.uid)?!==?null$/.test(s)) {
          f.push({
            ...at, sev: op === "write" || path === "/" ? "high" : "warn", id: "rt-any-auth",
            title: `Any signed in user can ${op} ${path === "/" ? "your whole database" : path}`,
            why: "Signed in is not the same as allowed. Every account can reach everyone's data here. Firebase's docs list this as not recommended.",
            fix: `"$uid": {\n  ".${op}": "auth !== null && auth.uid === $uid"\n}`,
          });
        }
        next[op] = path;
      }
    }
    for (const [k, v] of Object.entries(node)) {
      if (k.startsWith(".") || !v || typeof v !== "object") continue;
      walk(v as Record<string, unknown>, path === "/" ? `/${k}` : `${path}/${k}`, next);
    }
  };
  walk(rules as Record<string, unknown>, "/", { read: null, write: null });

  if (count && !f.some((x) => x.sev !== "info") && JSON.stringify(rules).replace(/\s/g, "").match(/^\{"\.read":false,"\.write":false\}$/)) {
    f.push({ sev: "info", id: "closed", title: "Everything is closed to apps", why: "Only your server code with the Admin SDK can read and write. If your app reads the database directly, it will get permission errors.", fix: "", line: 1, code: lineText(text, 1), path: "/" });
  }
  return finish("rtdb", f, count);
}

export function checkRules(text: string): Result {
  const kind = detect(text);
  if (!kind) throw new Error("This does not look like Firebase rules. Paste the whole file: firestore.rules, storage.rules or database.rules.json.");
  return checkRulesText(text, kind);
}

export const SAMPLES: Record<string, string> = {
  "Test mode": `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.time < timestamp.date(2027, 1, 28);
    }
  }
}`,
  "Signed in only": `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null;
    }
    match /posts/{postId} {
      allow read: if true;
      allow write: if request.auth.uid == request.resource.data.author_uid;
    }
  }
}`,
  "Realtime Database": `{
  "rules": {
    ".read": "auth != null",
    ".write": "auth != null",
    "admin": {
      ".read": false
    }
  }
}`,
  Storage: `rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read;
      allow write: if request.auth != null;
    }
  }
}`,
};
