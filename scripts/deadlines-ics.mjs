/* Writes public/deadlines-2027.ics from lib/deadlines-2027.ts.
   Run: node scripts/deadlines-ics.mjs   (Node 23.6+ reads the .ts file directly) */
import { writeFile } from "node:fs/promises";
import { DEADLINES, CHECKED } from "../lib/deadlines-2027.ts";

const esc = (s) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
/* RFC 5545: lines longer than 75 octets are folded with CRLF + space */
const fold = (line) => {
  const out = [];
  let buf = Buffer.from(line, "utf8");
  while (buf.length > 75) {
    let cut = 75;
    while ((buf[cut] & 0xc0) === 0x80) cut--;
    out.push(buf.subarray(0, cut).toString("utf8"));
    buf = Buffer.concat([Buffer.from(" "), buf.subarray(cut)]);
  }
  out.push(buf.toString("utf8"));
  return out.join("\r\n");
};
const day = (iso) => iso.replace(/-/g, "");
const next = (iso) => {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10).replace(/-/g, "");
};
const stamp = "20261224T000000Z";

const lines = [
  "BEGIN:VCALENDAR",
  "VERSION:2.0",
  "PRODID:-//deepboda.in//2027 DevOps deadlines//EN",
  "CALSCALE:GREGORIAN",
  "METHOD:PUBLISH",
  "X-WR-CALNAME:2027 DevOps deadlines (deepboda.in)",
  "X-WR-TIMEZONE:UTC",
];
for (const d of DEADLINES) {
  const desc = `${d.happens}\n\nWhat to do: ${d.todo}\n\nSource: ${d.source.url}\nChecked ${CHECKED}. Full list: https://deepboda.in/deadlines-2027`;
  lines.push(
    "BEGIN:VEVENT",
    `UID:${d.id}-2027@deepboda.in`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${day(d.date)}`,
    `DTEND;VALUE=DATE:${next(d.date)}`,
    `SUMMARY:${esc(`${d.tag}: ${d.title}`)}`,
    `DESCRIPTION:${esc(desc)}`,
    `URL:https://deepboda.in/deadlines-2027#${d.id}`,
    "TRANSP:TRANSPARENT",
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${esc(`In 30 days: ${d.tag}: ${d.title}`)}`,
    "TRIGGER:-P30D",
    "END:VALARM",
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${esc(`In 7 days: ${d.tag}: ${d.title}`)}`,
    "TRIGGER:-P7D",
    "END:VALARM",
    "END:VEVENT",
  );
}
lines.push("END:VCALENDAR");
await writeFile("public/deadlines-2027.ics", lines.map(fold).join("\r\n") + "\r\n");
console.log("wrote", DEADLINES.length, "events");
