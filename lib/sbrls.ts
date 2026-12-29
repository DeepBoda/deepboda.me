/* Reads Supabase SQL (migrations or a schema dump) and lists what Supabase's
   own docs and database linter call unsafe. Nothing is sent anywhere.
   Sources: supabase.com/docs/guides/database/postgres/row-level-security,
   /docs/guides/database/database-linter, /docs/guides/api/api-keys. */

export type Sev = "crit" | "high" | "warn" | "info";

export type Finding = {
  sev: Sev;
  id: string;
  title: string;
  why: string;
  fix: string;
  line: number;
  code: string;
  table: string;
};

export type Table = { name: string; rls: boolean; policies: number; line: number };

export type Result = {
  tables: Table[];
  findings: Finding[];
  worst: Sev | null;
  statements: number;
};

const ORDER: Sev[] = ["crit", "high", "warn", "info"];
const IDENT = String.raw`(?:"[^"]+"|[A-Za-z_][\w$]*)`;
const QNAME = String.raw`(${IDENT}(?:\s*\.\s*${IDENT})?)`;

/* Blank out comments, strings and dollar-quoted bodies, keeping every offset. */
function mask(sql: string) {
  let out = "";
  let i = 0;
  const blank = (s: string) => s.replace(/[^\n]/g, " ");
  while (i < sql.length) {
    const c = sql[i];
    if (c === "-" && sql[i + 1] === "-") {
      const e = sql.indexOf("\n", i);
      const end = e < 0 ? sql.length : e;
      out += blank(sql.slice(i, end)); i = end;
    } else if (c === "/" && sql[i + 1] === "*") {
      const e = sql.indexOf("*/", i + 2);
      const end = e < 0 ? sql.length : e + 2;
      out += blank(sql.slice(i, end)); i = end;
    } else if (c === "'") {
      let j = i + 1;
      while (j < sql.length) { if (sql[j] === "'" && sql[j + 1] === "'") { j += 2; continue; } if (sql[j] === "'") break; j++; }
      out += "'" + sql.slice(i + 1, j).replace(/[^\n]/g, "x") + (j < sql.length ? "'" : ""); i = j + 1;
    } else if (c === "$") {
      const m = sql.slice(i).match(/^\$([A-Za-z_]\w*)?\$/);
      if (m) {
        const tag = m[0];
        const e = sql.indexOf(tag, i + tag.length);
        const end = e < 0 ? sql.length : e + tag.length;
        out += tag + blank(sql.slice(i + tag.length, end - (e < 0 ? 0 : tag.length))) + (e < 0 ? "" : tag); i = end;
      } else { out += c; i++; }
    } else { out += c; i++; }
  }
  return out;
}

const unq = (s: string) => (s.match(/"[^"]+"|[A-Za-z_][\w$]*/g) || []).map((p) => (p.startsWith('"') ? p.slice(1, -1) : p.toLowerCase()));
function qname(s: string) {
  const parts = unq(s);
  return parts.length === 2 ? { schema: parts[0], name: parts[1] } : { schema: "public", name: parts[0] };
}
const squash = (s: string) => {
  let t = s.replace(/\s+/g, "").toLowerCase();
  while (/^\(.*\)$/.test(t) && balanced(t.slice(1, -1))) t = t.slice(1, -1);
  return t;
};
function balanced(s: string) {
  let d = 0;
  for (const c of s) { if (c === "(") d++; else if (c === ")") { d--; if (d < 0) return false; } }
  return d === 0;
}
/* The text inside the parentheses that follow position `at` in the masked text. */
function parens(masked: string, orig: string, at: number) {
  const open = masked.indexOf("(", at);
  if (open < 0) return null;
  let d = 0;
  for (let j = open; j < masked.length; j++) {
    if (masked[j] === "(") d++;
    else if (masked[j] === ")") { d--; if (d === 0) return orig.slice(open + 1, j); }
  }
  return null;
}

const ANY_AUTH = /^(auth\.uid\(\)isnotnull|\(selectauth\.uid\(\)\)isnotnull|auth\.role\(\)='authenticated'|\(selectauth\.role\(\)\)='authenticated'|auth\.jwt\(\)isnotnull)$/;

export function checkSql(sql: string): Result {
  const m = mask(sql);
  const lineOf = (pos: number) => sql.slice(0, pos).split("\n").length;
  const lineText = (line: number) => (sql.split("\n")[line - 1] || "").trim().slice(0, 160);

  const stmts: { s: number; e: number }[] = [];
  let start = 0;
  for (let i = 0; i <= m.length; i++) {
    if (i === m.length || m[i] === ";") {
      if (m.slice(start, i).trim()) stmts.push({ s: start, e: i });
      start = i + 1;
    }
  }

  const tables = new Map<string, Table>();
  const rls = new Map<string, boolean>();
  type Pol = { table: string; name: string; cmd: string; roles: string[]; using: string | null; check: string | null; line: number; noTo: boolean };
  const pols: Pol[] = [];
  type View = { name: string; invoker: boolean; authUsers: boolean; line: number };
  const views = new Map<string, View>();
  type Fn = { name: string; definer: boolean; path: boolean; revoked: boolean; trigger: boolean; line: number };
  const fns = new Map<string, Fn>();
  const f: Finding[] = [];
  const at = (pos: number) => { const line = lineOf(pos); return { line, code: lineText(line) }; };

  for (const { s, e } of stmts) {
    const ms = m.slice(s, e);
    const os = sql.slice(s, e);
    const lead = ms.search(/\S/);
    const pos = s + Math.max(lead, 0);
    let x: RegExpMatchArray | null;

    if ((x = ms.match(new RegExp(String.raw`^\s*create\s+(?:(?:global|local)\s+)?(?:temp(?:orary)?\s+|unlogged\s+)?table\s+(?:if\s+not\s+exists\s+)?${QNAME}`, "i")))) {
      const q = qname(x[1]);
      if (q.schema === "public" && !/^\s*create\s+(?:(?:global|local)\s+)?temp/i.test(ms)) {
        const key = q.name;
        if (!tables.has(key)) tables.set(key, { name: key, rls: false, policies: 0, line: lineOf(pos) });
      }
      continue;
    }
    if ((x = ms.match(new RegExp(String.raw`^\s*alter\s+table\s+(?:if\s+exists\s+)?(?:only\s+)?${QNAME}\s+(enable|disable|force|no\s+force)\s+row\s+level\s+security`, "i")))) {
      const q = qname(x[1]);
      if (q.schema === "public" && /^(enable|force)$/i.test(x[2])) rls.set(q.name, true);
      if (q.schema === "public" && /^disable$/i.test(x[2])) rls.set(q.name, false);
      continue;
    }
    if ((x = ms.match(new RegExp(String.raw`^\s*create\s+policy\s+${IDENT}\s+on\s+${QNAME}`, "i")))) {
      const q = qname(x[1]);
      if (q.schema !== "public") continue;
      const cmd = (ms.match(/\bfor\s+(all|select|insert|update|delete)\b/i)?.[1] || "all").toLowerCase();
      const toM = ms.match(/\bto\s+([\w\s,"]+?)(?=\s+using\b|\s+with\s+check\b|\s*$)/i);
      const roles = toM ? toM[1].split(",").map((r) => r.trim().replace(/"/g, "").toLowerCase()).filter(Boolean) : ["public"];
      const ui = ms.search(/\busing\s*\(/i);
      const ci = ms.search(/\bwith\s+check\s*\(/i);
      pols.push({
        table: q.name,
        name: (ms.match(new RegExp(String.raw`create\s+policy\s+(${IDENT})`, "i"))?.[1] || "").replace(/"/g, ""),
        cmd,
        roles,
        using: ui >= 0 ? parens(ms, os, ui) : null,
        check: ci >= 0 ? parens(ms, os, ci) : null,
        line: lineOf(pos),
        noTo: !toM,
      });
      continue;
    }
    if ((x = ms.match(new RegExp(String.raw`^\s*create\s+(?:or\s+replace\s+)?(materialized\s+)?view\s+(?:if\s+not\s+exists\s+)?${QNAME}`, "i")))) {
      const q = qname(x[2]);
      if (q.schema !== "public" || x[1]) continue;
      const withOpt = os.slice(0, Math.max(0, ms.search(/\bas\b/i))).match(/security_invoker\s*=\s*'?(true|on|1)'?/i);
      views.set(q.name, { name: q.name, invoker: !!withOpt, authUsers: /\bauth\s*\.\s*users\b/i.test(ms), line: lineOf(pos) });
      continue;
    }
    if ((x = ms.match(new RegExp(String.raw`^\s*alter\s+view\s+(?:if\s+exists\s+)?${QNAME}\s+set\s*\(`, "i")))) {
      const q = qname(x[1]);
      const v = views.get(q.name);
      if (v && /security_invoker\s*=\s*'?(true|on|1)'?/i.test(os)) v.invoker = true;
      continue;
    }
    if ((x = ms.match(new RegExp(String.raw`^\s*create\s+(?:or\s+replace\s+)?function\s+${QNAME}`, "i")))) {
      const q = qname(x[1]);
      if (q.schema !== "public") continue;
      fns.set(q.name, {
        name: q.name,
        definer: /\bsecurity\s+definer\b/i.test(ms),
        path: /\bset\s+search_path\b/i.test(ms),
        revoked: fns.get(q.name)?.revoked || false,
        trigger: /\breturns\s+trigger\b/i.test(ms),
        line: lineOf(pos),
      });
      continue;
    }
    if ((x = ms.match(new RegExp(String.raw`^\s*alter\s+function\s+${QNAME}`, "i")))) {
      const fn = fns.get(qname(x[1]).name);
      if (fn && /\bset\s+search_path\b/i.test(ms)) fn.path = true;
      if (fn && /\bsecurity\s+invoker\b/i.test(ms)) fn.definer = false;
      continue;
    }
    if ((x = ms.match(new RegExp(String.raw`^\s*revoke\s+(?:all|execute)(?:\s+privileges)?\s+on\s+function\s+${QNAME}[\s\S]*\bfrom\s+([\w\s,"]+)`, "i")))) {
      const name = qname(x[1]).name;
      if (/\b(anon|public)\b/i.test(x[2])) {
        const fn = fns.get(name);
        if (fn) fn.revoked = true;
        else fns.set(name, { name, definer: false, path: false, revoked: true, trigger: false, line: lineOf(pos) });
      }
      continue;
    }
    if (/\bsb_secret_[A-Za-z0-9_-]{10,}/.test(os) || /service_role/.test(os) && /eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\./.test(os)) {
      f.push({ sev: "crit", id: "secret-key", ...at(pos), table: "",
        title: "A secret key is in this text",
        why: "A secret key, or the legacy service_role key, skips every RLS policy you have. Supabase's docs say it must never be in a web page, an app or source control. If this text came from your app or repo, the key is already out.",
        fix: "Rotate the key in the Supabase dashboard (Project Settings, API keys), move it to server only environment variables, and use the publishable key in the app.",
      });
    }
  }

  for (const [k, v] of rls) { const t = tables.get(k); if (t) t.rls = v; }
  for (const p of pols) { const t = tables.get(p.table); if (t) t.policies++; }

  for (const t of tables.values()) {
    const tp = pols.filter((p) => p.table === t.name);
    if (!t.rls) {
      f.push({
        sev: "crit", id: tp.length ? "policy_exists_rls_disabled" : "rls_disabled_in_public", line: t.line, code: lineText(t.line), table: t.name,
        title: tp.length ? `${t.name} has policies, but RLS is off, so they do nothing` : `RLS is off on ${t.name}`,
        why: tp.length
          ? `You wrote ${tp.length === 1 ? "a policy" : `${tp.length} policies`} for ${t.name}, but they only apply once RLS is enabled. Until then the table is as open as if they did not exist. Supabase's linter flags both.`
          : `${t.name} is in the public schema, which the API exposes. Supabase's docs: a table there without RLS "is readable and writable by any role with a grant on it". Their linter rates this ERROR: anyone with your project URL and publishable key can read, change and delete rows.`,
        fix: `alter table public.${t.name} enable row level security;\n\ncreate policy "Owners read their rows" on public.${t.name}\n  for select to authenticated\n  using ( (select auth.uid()) = user_id );`,
      });
    } else if (!tp.length) {
      f.push({
        sev: "info", id: "rls_enabled_no_policy", line: t.line, code: lineText(t.line), table: t.name,
        title: `${t.name} has RLS on and no policies`,
        why: "Safe, but nothing is readable or writable through the API with the publishable key. Fine if only your server touches this table. If the app reads it, it will get empty results.",
        fix: "",
      });
    }
  }

  for (const p of pols) {
    const anyone = p.roles.includes("anon") || p.roles.includes("public");
    const exprs = [p.using, p.check].filter((v): v is string => v !== null);
    const allTrue = exprs.length > 0 && exprs.every((v) => squash(v) === "true");
    const writes = p.cmd !== "select";
    const who = anyone ? "anyone" : "any signed in user";
    const verb = ({ all: "read and change", select: "read", insert: "add", update: "change", delete: "delete" } as Record<string, string>)[p.cmd];
    const code = lineText(p.line);
    if (allTrue) {
      const sev: Sev = anyone ? (writes ? "crit" : "warn") : writes ? "high" : "warn";
      f.push({
        sev, id: "permissive_rls_policy", line: p.line, code, table: p.table,
        title: p.cmd === "insert" ? `${who === "anyone" ? "Anyone" : "Any signed in user"} can add rows to ${p.table}` : `${who === "anyone" ? "Anyone" : "Any signed in user"} can ${verb} every row in ${p.table}`,
        why: anyone && !writes
          ? `A select policy that is always true, for ${p.noTo ? "public (no to clause, which includes anon)" : p.roles.join(", ")}. Supabase's docs: use it only for data that is meant to be public, like published posts.`
          : `"${p.name}" is always true${p.noTo ? " and has no to clause, so it applies to public, which includes anon" : ""}. ${anyone ? "No sign in is needed." : "Signed in is not the same as allowed: every account reaches everyone's rows."}`,
        fix: `create policy "${p.name || "Owners only"}" on public.${p.table}\n  for ${p.cmd} to authenticated\n  ${p.cmd === "insert" ? "with check" : "using"} ( (select auth.uid()) = user_id );`,
      });
      continue;
    }
    if (exprs.length && exprs.every((v) => ANY_AUTH.test(squash(v)))) {
      f.push({
        sev: writes ? "high" : "warn", id: "any-auth", line: p.line, code, table: p.table,
        title: p.cmd === "insert" ? `Any signed in user can add rows to ${p.table}` : `Any signed in user can ${verb} every row in ${p.table}`,
        why: `The policy only checks that someone is signed in, not whose row it is. If anyone can sign up for your app, this is close to open.`,
        fix: `${p.cmd === "insert" ? "with check" : "using"} ( (select auth.uid()) = user_id )`,
      });
      continue;
    }
    if (exprs.some((v) => /user_metadata|raw_user_meta_data/i.test(v))) {
      f.push({
        sev: "high", id: "rls_references_user_metadata", line: p.line, code, table: p.table,
        title: `A policy on ${p.table} trusts user_metadata`,
        why: "Users can edit their own user_metadata, so anyone can give themselves the role or flag this policy checks. Supabase's linter rates this ERROR.",
        fix: "Keep roles in app_metadata (only your server can set it) or in a table users cannot write.",
      });
      continue;
    }
    if (p.noTo && !anyone) continue;
    if (p.noTo) {
      f.push({
        sev: "info", id: "no-to", line: p.line, code, table: p.table,
        title: `"${p.name}" on ${p.table} has no to clause`,
        why: "Without to, the policy applies to public, a role every role belongs to, including anon. Supabase's docs say to always name the role.",
        fix: `create policy "${p.name}" on public.${p.table}\n  for ${p.cmd} to authenticated\n  ...`,
      });
    }
  }

  for (const v of views.values()) {
    if (v.authUsers) {
      f.push({
        sev: "crit", id: "auth_users_exposed", line: v.line, code: lineText(v.line), table: v.name,
        title: `View ${v.name} shows auth.users through the API`,
        why: "auth.users holds every user's email and sign in details. A view of it in public puts that behind your API. Supabase's linter rates this ERROR.",
        fix: `Move the view to a schema the API does not expose, or select only the columns you need from your own profiles table.`,
      });
    }
    if (!v.invoker) {
      f.push({
        sev: "high", id: "security_definer_view", line: v.line, code: lineText(v.line), table: v.name,
        title: `View ${v.name} skips RLS`,
        why: "Supabase's docs: views bypass RLS by default, because they run as the user who created them. Whoever can select this view sees every row of the tables behind it.",
        fix: `alter view public.${v.name} set (security_invoker = true);  -- Postgres 15+`,
      });
    }
  }

  for (const fn of fns.values()) {
    if (!fn.definer || fn.trigger) continue;
    if (!fn.revoked) {
      f.push({
        sev: "warn", id: "security_definer_function", line: fn.line, code: lineText(fn.line), table: fn.name,
        title: `${fn.name}() runs with its creator's rights and anyone can call it`,
        why: "Supabase's docs: a security definer function in an exposed schema is callable over the API with the creator's privileges, which usually bypass RLS. Fine only if the function checks who is calling.",
        fix: `revoke execute on function public.${fn.name} from public, anon;\n-- or move it to a schema the API does not expose`,
      });
    }
    if (!fn.path) {
      f.push({
        sev: "warn", id: "function_search_path_mutable", line: fn.line, code: lineText(fn.line), table: fn.name,
        title: `${fn.name}() has no fixed search_path`,
        why: "Supabase's docs: set search_path = '' on every security definer function, so it cannot be tricked into using someone else's table or function.",
        fix: `alter function public.${fn.name} set search_path = '';`,
      });
    }
  }

  const seen = new Set<string>();
  const list = f
    .filter((x) => (seen.has(x.id + x.line + x.table) ? false : (seen.add(x.id + x.line + x.table), true)))
    .sort((a, b) => ORDER.indexOf(a.sev) - ORDER.indexOf(b.sev) || a.line - b.line);
  return { tables: [...tables.values()], findings: list, worst: list.length ? list[0].sev : null, statements: stmts.length };
}

export function looksLikeSql(text: string) {
  return /\b(create|alter)\s+(table|policy|view|function)\b/i.test(text);
}

/* ---------- live count check, the browser talks to the project directly ---------- */

export type KeyKind = "publishable" | "anon" | "secret" | "bad";

export function keyKind(key: string): KeyKind {
  const k = key.trim();
  if (/^sb_secret_/.test(k)) return "secret";
  if (/^sb_publishable_[A-Za-z0-9_-]{10,}$/.test(k)) return "publishable";
  const parts = k.split(".");
  if (parts.length === 3 && parts[0].startsWith("eyJ")) {
    try {
      const b = parts[1].replace(/-/g, "+").replace(/_/g, "/");
      const role = JSON.parse(atob(b + "=".repeat((4 - (b.length % 4)) % 4))).role;
      if (role === "anon") return "anon";
      if (role === "service_role") return "secret";
    } catch {
      return "bad";
    }
  }
  return "bad";
}

export function projectUrl(url: string): string | null {
  const m = url.trim().match(/^(?:https:\/\/)?([a-z0-9]{15,30})\.supabase\.co\/?$/i);
  return m ? `https://${m[1].toLowerCase()}.supabase.co` : null;
}

export type Live = { table: string; status: "open" | "empty" | "blocked" | "missing" | "error"; rows: number | null; code: number };

/* HEAD with count=exact: Postgres counts the rows this key can see and no row
   is ever sent back. Nothing is written. */
export async function countRows(base: string, key: string, table: string): Promise<Live> {
  const headers: Record<string, string> = { apikey: key.trim(), Prefer: "count=exact" };
  if (keyKind(key) === "anon") headers.Authorization = `Bearer ${key.trim()}`;
  try {
    const r = await fetch(`${base}/rest/v1/${encodeURIComponent(table)}?select=*`, { method: "HEAD", headers });
    const range = r.headers.get("content-range") || "";
    const total = range.includes("/") ? Number(range.split("/")[1]) : NaN;
    if (r.ok) {
      const rows = Number.isFinite(total) ? total : null;
      return { table, status: rows && rows > 0 ? "open" : "empty", rows, code: r.status };
    }
    if (r.status === 401 || r.status === 403) return { table, status: "blocked", rows: null, code: r.status };
    if (r.status === 404) return { table, status: "missing", rows: null, code: r.status };
    return { table, status: "error", rows: null, code: r.status };
  } catch {
    return { table, status: "error", rows: null, code: 0 };
  }
}

export const SAMPLES: Record<string, string> = {
  "Built fast": `create table profiles (
  id uuid primary key references auth.users,
  full_name text,
  is_admin boolean default false
);
alter table profiles enable row level security;
create policy "Public profiles" on profiles for select using (true);
create policy "Edit profiles" on profiles for update using (auth.uid() is not null);

create table orders (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users,
  total numeric
);
create policy "Own orders" on orders for select to authenticated using (auth.uid() = user_id);

create view order_totals as
  select user_id, sum(total) as spent from orders group by user_id;`,
  "Done right": `create table public.notes (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users,
  body text
);
alter table public.notes enable row level security;

create policy "Owners read notes" on public.notes
  for select to authenticated using ( (select auth.uid()) = user_id );
create policy "Owners add notes" on public.notes
  for insert to authenticated with check ( (select auth.uid()) = user_id );

create view public.my_notes with (security_invoker = true) as
  select id, body from public.notes;`,
  "Admin function": `create table public.settings (key text primary key, value text);
alter table public.settings enable row level security;

create or replace function public.make_admin(target uuid)
returns void
language sql
security definer
as $$
  update public.profiles set is_admin = true where id = target;
$$;

create policy "Admins" on public.settings for all to authenticated
  using ( (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin' );`,
};
