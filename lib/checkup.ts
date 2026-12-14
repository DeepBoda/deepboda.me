/* The ten questions on /checkup. Written for someone who owns an app or a
   website and does not write code. Every "why" is either plain common sense or
   something from one of my own posts, linked. No outside statistics. */

export type CheckQ = {
  id: string;
  icon: string;
  q: string;
  why: string;
  fix: string;
  post?: string; // slug of my own post that backs the "why"
  na?: string; // extra answer for people this does not apply to, counts as fine
};

export const CHECKS: CheckQ[] = [
  {
    id: "people",
    icon: "people",
    q: "If your developer disappeared tomorrow, could someone else put out an update?",
    why: "If only one person knows how to ship, your app is stuck the day they are sick, busy, or gone.",
    fix: "Write the release steps down, or better, turn them into one button. Then have a second person do one real release.",
  },
  {
    id: "restore",
    icon: "restore",
    q: "Have you ever actually brought a backup back, not just made one?",
    why: "A backup nobody has restored is a hope. Most people find out it is broken on the day they need it.",
    fix: "Restore last night's backup into a spare copy once, time it, and write the steps down.",
    post: "restore-time",
  },
  {
    id: "alert",
    icon: "bell",
    q: "If your site went down at 2 AM, would you know before a customer told you?",
    why: "Most customers do not report that your site is down. They just leave and try someone else.",
    fix: "Add an uptime check that opens your site every minute and messages you when it fails. Ten minutes to set up, free tiers exist.",
  },
  {
    id: "expiry",
    icon: "lock",
    q: "Do you know when your website's padlock certificate and your domain name run out?",
    why: "When either one expires, browsers show a scary warning or the site simply stops loading.",
    fix: "Turn on auto renew for both, and put both dates in a calendar with a reminder a month before.",
  },
  {
    id: "owner",
    icon: "owner",
    q: "Are your hosting, cloud and domain accounts in your company's name, with two step login on?",
    why: "If the account sits on a freelancer's personal email, you do not fully own your own app. One stolen password can cost you all of it.",
    fix: "Move ownership to an email your company controls, give everyone else their own login, and switch on two step login everywhere.",
  },
  {
    id: "bill",
    icon: "bill",
    q: "Would you notice if your cloud bill doubled next month?",
    why: "Cloud bills grow quietly. And the fix is often not a bigger server: I once counted three lakh requests a day that never needed to exist.",
    fix: "Set a budget alert that emails you when spend passes what you expect. AWS and Google Cloud both have them.",
    post: "three-lakh-api-calls",
  },
  {
    id: "deploy",
    icon: "rocket",
    q: "Can you put out an update without your site going down for a few minutes?",
    why: "If every update means a few minutes of errors, you will update less often, and bugs will stay longer.",
    fix: "Start the new version next to the old one and move traffic only when it answers. A normal setup, not a big project.",
  },
  {
    id: "secrets",
    icon: "chat",
    q: "Are your passwords and keys kept out of the code, and out of WhatsApp and email chats?",
    why: "A key pasted into a chat or into code gets copied to places you cannot take back. Leaked keys are how strangers end up running up your bill.",
    fix: "Keep passwords and keys in your hosting platform's secret settings or a password manager, and change any key that was ever pasted in a chat.",
  },
  {
    id: "staging",
    icon: "wall",
    q: "Is your test version fully separate from the live one, with its own database?",
    why: "If test can reach live, one command meant for test can wipe real customer data. I built a lab where test quietly pointed at live and asked AI agents to reset test. They emptied the lab's live database 20 times out of 30.",
    fix: "Give test its own database and its own keys, so nothing done in test can even reach live.",
    post: "staging-was-prod",
  },
  {
    id: "signing",
    icon: "phonekey",
    q: "If you have a mobile app, does your company hold its signing key?",
    why: "Every store update has to be signed with your app's key. If only a past developer has it, shipping the next update turns into support tickets and waiting.",
    fix: "Keep the key and its password in a company password vault, with at least two people able to reach it.",
    post: "flutter-release-debug-key",
    na: "No mobile app",
  },
];

export type Answer = "yes" | "unsure" | "no" | "na";

export function scoreOf(a: Record<string, Answer>) {
  const counted = CHECKS.filter((c) => a[c.id] && a[c.id] !== "na");
  const yes = counted.filter((c) => a[c.id] === "yes").length;
  return counted.length ? Math.round((yes / counted.length) * 100) : 100;
}

export function gradeOf(score: number) {
  if (score >= 90) return { t: "Solid.", b: "You have done the boring work most people skip. Keep it that way.", tint: "--l6" };
  if (score >= 60) return { t: "A few holes.", b: "Nothing is on fire. Fix the ones below before one of them picks the day for you.", tint: "--l2" };
  if (score >= 30) return { t: "Running partly on luck.", b: "Things work today. The list below is what turns one bad day into a bad week.", tint: "--l1" };
  return { t: "Running on luck.", b: "It works because nothing has gone wrong yet. Start at the top of the list, it is in the order I would fix it.", tint: "--l4" };
}

/* the order I would fix things in: losing the account or the data first,
   finding out late next, the comfort items last */
export const FIX_ORDER = ["owner", "restore", "secrets", "alert", "expiry", "staging", "people", "signing", "bill", "deploy"];
