import { SITE } from "@/lib/content";
import { sortedPosts } from "@/lib/posts";
import { SHOP } from "@/lib/shop";
import { DETAILS } from "@/lib/shop-details";
import { RELEASE, rupees } from "@/lib/inr";

export const dynamic = "force-static";

const HEAD = `# Deep Boda

> Senior DevOps and full-stack engineer in Gujarat, India. Four and a half years running production on AWS: Kubernetes on EKS, ECS microservices, Terraform, CI/CD on Jenkins, GitHub Actions and ArgoCD, Prometheus and Grafana, plus the Node.js, Next.js and React on top. Available immediately, remote or on site anywhere in India.

Also takes projects: DevOps and cloud setup on AWS, Flutter apps for Android and iOS, Next.js web apps and SaaS, Node.js APIs, AI features on the OpenAI API, and one week infrastructure audits. Also works white-label for agencies and freelancers. Project brief builder: https://deepboda.in/services#brief

Contact: deepboda18@gmail.com, +91 8128769896, https://linkedin.com/in/deep-boda

## Pages

- [CV as plain text](https://deepboda.in/cv.txt): the full CV, no formatting
- [Hire](https://deepboda.in/hire): availability, location, how to reach me
- [Experience](https://deepboda.in/experience): four and a half years, year by year
- [Work](https://deepboda.in/work): the platforms I built and run, client names withheld
- [Receipts](https://deepboda.in/receipts): real before and after diffs from production Kubernetes files
- [Learn](https://deepboda.in/learn): 5 free courses built from the lab and incident posts, with checkpoint questions, XP, levels and badges, no signup
- [Release check](https://deepboda.in/release-check): a $49 check (${rupees(RELEASE.inr)} in India) of one Android or Mac build against the Google Play 16 KB rule and the Apple Developer ID change, both on 1 Feb 2027, with a plain report and one free recheck
- [Free checks](https://deepboda.in/check): the three free browser checks below plus Premortem, and a checklist of the mistakes that leave an app built fast open or blocked from the store
- [16 KB page size checker](https://deepboda.in/check/16kb-page-size): free browser tool, drop an APK, AAB or .so and see which 64-bit native libraries fail the Google Play 16 KB rule (LOAD alignment, zip offset, bundle setting); the file is never uploaded
- [16 KB errors explained](https://deepboda.in/check/16kb-page-size/play-console-does-not-support-16kb): what "Your app does not support 16 KB memory page sizes", "This app isn't 16 KB compatible. ELF alignment check failed" and check_elf_alignment.sh "UNALIGNED (2**12)" mean, with real output from a Flutter lab app and the fix
- [16 KB library lookup](https://deepboda.in/check/16kb-page-size/libc-shared-so-16kb): where libc++_shared.so, libsqlite3.so, libbarhopper_v3.so, libimage_processing_util_jni.so and the pdfium libraries (libmodpdfium, libjniPdfium, libmodft2, libmodpng) came from in a Flutter lab app, which plugin version made each one 16 KB aligned, and how to find the source of your own
- [Firebase security rules checker](https://deepboda.in/check/firebase-rules): free browser tool, paste Cloud Firestore, Cloud Storage or Realtime Database rules and get the patterns Firebase calls insecure (open access, test mode dates, any signed in user, catch all overrides, cascade, uploads with no limit); nothing is sent
- [Supabase RLS checker](https://deepboda.in/check/supabase-rls): free browser tool, paste Supabase migrations or a schema dump and get tables with RLS off, always-true policies, policies with no to clause, views without security_invoker, security definer functions, user_metadata in policies and secret keys; optional HEAD count=exact row count with the publishable key, sent from the browser straight to the project
- [App checkup](https://deepboda.in/checkup): 10 plain-language yes or no questions for business owners about backups, alerts, account ownership, secrets and the cloud bill, with a score and an ordered fix list
- [On call](https://deepboda.in/play): a game of 12 real production failures with the fixes
- [Writing](https://deepboda.in/writing): all the articles, listed below
- [Shop](https://deepboda.in/shop): all the guides, listed below
- [Site log](https://deepboda.in/log): every commit to this site, fixes marked`;

/* Articles and guides come from the same lists the site uses, so this file
   cannot fall behind when something new goes up. */
export async function GET() {
  const posts = sortedPosts().map(
    (p) => `- [${p.seo ?? p.title}](${SITE.url}/writing/${p.slug}): ${p.summary}`
  );
  const guides = SHOP.map(
    (p) => `- [${p.name}](${SITE.url}/shop/${DETAILS[p.id].slug}): ${p.price === "Free" ? "" : `${p.price}. `}${p.what}`
  );
  const body = [HEAD, "", "## Guides", "", ...guides, "", "## Articles", "", ...posts, ""].join("\n");
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
