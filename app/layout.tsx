import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import TrackClicks from "./track-clicks";
import { GoogleAnalytics } from "@next/third-parties/google";
import { SITE } from "@/lib/content";
import Nav from "./nav";
import Footer from "./footer";
import UiEffects from "./ui-effects";
import RevealFallback from "./reveal-fallback";
import OffscreenPause from "./offscreen-pause";
import CommandPalette from "./command-palette";
import RouteProgress from "./route-progress";
import { DoodleDefs } from "./doodles";
import { SaleStrip } from "./winter";
import OfferCard from "./offer-card";
import { SALE } from "@/lib/sale";
import "./globals.css";
import "./geo.css";
import "./owned.css";

/* Fonts live in app/fonts so the build never has to download them. */
const inter = localFont({
  src: "./fonts/inter-latin.woff2",
  display: "swap",
  variable: "--font-inter",
  weight: "400 700",
});

/* One serif italic, used only for accent words in the hero. */
const serif = localFont({
  src: "./fonts/instrument-serif-italic-latin.woff2",
  display: "swap",
  variable: "--font-serif",
  weight: "400",
  style: "italic",
});

/* Handwriting for the doodle notes only. Not preloaded: it is never above the fold. */
const hand = localFont({
  src: "./fonts/caveat-latin.woff2",
  display: "swap",
  variable: "--font-hand",
  weight: "500 700",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} · DevOps & Full-Stack Engineer · Apps, Web, SaaS`,
    template: `%s · ${SITE.name}`,
  },
  description: SITE.description,
  authors: [{ name: SITE.name, url: SITE.url }],
  creator: SITE.name,
  openGraph: {
    type: "website",
    url: SITE.url,
    siteName: SITE.name,
    title: `${SITE.name} · ${SITE.role}`,
    description: SITE.description,
    locale: "en_GB",
    images: [
      {
        url: "/og/home.png",
        width: 1200,
        height: 630,
        alt: `${SITE.name} · ${SITE.role}`,
      },
    ],
  },
  /* card type only: X falls back to each page's own og:title, og:description
     and og:image, so a shared article shows the article and not the home card */
  twitter: {
    card: "summary_large_image",
  },
  alternates: {
    canonical: SITE.url,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fcfcfa" },
    { media: "(prefers-color-scheme: dark)", color: "#111115" },
  ],
  width: "device-width",
  initialScale: 1,
};

const person = {
  "@type": "Person",
  "@id": `${SITE.url}/#person`,
  name: SITE.name,
  url: SITE.url,
  email: `mailto:${SITE.email}`,
  jobTitle: "Senior DevOps & Full-Stack Engineer",
  description: SITE.description,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Jamnagar",
    addressRegion: "Gujarat",
    addressCountry: "IN",
  },
  sameAs: [
    SITE.linkedin,
    "https://github.com/DeepBoda",
    "https://x.com/Deep__Boda",
    "https://www.quora.com/profile/Deep-Boda-6", "https://dev.to/deepboda", "https://medium.com/@deepboda",
    "https://deepboda.gumroad.com",
  ],
  knowsAbout: [
    "Kubernetes",
    "Amazon Web Services",
    "Amazon EKS",
    "Amazon ECS",
    "Terraform",
    "ArgoCD",
    "Docker",
    "CI/CD",
    "Jenkins",
    "GitHub Actions",
    "Prometheus",
    "Grafana",
    "Site Reliability Engineering",
    "Node.js",
    "Next.js",
    "PostgreSQL",
    "Redis",
    "Linux",
    "Release Engineering",
    "Flutter",
    "SaaS Development",
    "OpenAI API",
  ],
  /* what a client can hire me for, same list as the home page */
  makesOffer: [
    ["infra", "DevOps and cloud setup on AWS"],
    ["mobile", "Flutter mobile apps for Android and iOS"],
    ["web", "Web apps and SaaS with Next.js and Node.js"],
    ["backend", "Backend and API development"],
    ["ai", "AI features with the OpenAI API"],
  ].map(([id, name]) => ({
    "@type": "Offer",
    name,
    itemOffered: { "@id": `${SITE.url}/services#${id}`, "@type": "Service", name },
    areaServed: "Worldwide",
  })),
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE.url}/#website`,
      url: SITE.url,
      name: SITE.name,
      alternateName: "deepboda.in",
      description: SITE.description,
      inLanguage: "en",
      publisher: { "@id": `${SITE.url}/#person` },
    },
    person,
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      data-scroll-behavior="smooth"
      lang="en"
      className={`${inter.variable} ${serif.variable} ${hand.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Runs while the HTML is still being parsed, so a returning visitor
            who chose a theme never sees the other one flash first. With no
            saved choice it does nothing and the system setting decides. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("theme");if(t==="dark"||t==="light")document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`,
          }}
        />
        {/* New Year week: switches the sale on until SALE.end, then the strip,
            snow and sale prices all hide by themselves. Never on the 2027
            deadlines page: Reddit links there and some subreddits remove
            posts that link to a sale. SaleSwitch repeats this on page changes. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{if(Date.now()<Date.parse("${SALE.end}")&&!/^\\/deadlines-2027/.test(location.pathname))document.documentElement.setAttribute("data-sale","on")}catch(e){}})()`,
          }}
        />
        {/* India sees rupees (Razorpay), everyone else dollars (Gumroad): sets
            <html data-geo> for app/geo.css. Cached for the visit; ?inr=1 forces
            India for someone paying with an Indian UPI or card from abroad. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var d=document.documentElement,k="geo-c",q=/[?&]inr=1/.test(location.search),g=q?"IN":sessionStorage.getItem(k);if(q)sessionStorage.setItem(k,"IN");if(g){d.setAttribute("data-geo",g);return}d.classList.add("geo-wait");var set=function(c){d.setAttribute("data-geo",c);d.classList.remove("geo-wait");try{sessionStorage.setItem(k,c)}catch(e){}};var t=setTimeout(function(){if(!d.getAttribute("data-geo"))set("XX")},1500);fetch("/api/geo").then(function(r){return r.json()}).then(function(j){clearTimeout(t);set(j.country||"XX")}).catch(function(){clearTimeout(t);set("XX")})}catch(e){}})()`,
          }}
        />
        {/* Keeps my own visits and test browsers out of GA. Open any page with
            ?notrack=1 once per browser to opt it out, ?notrack=0 to undo. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var q=/[?&]notrack=([01])/.exec(location.search);if(q)q[1]==="1"?localStorage.setItem("notrack","1"):localStorage.removeItem("notrack");if(navigator.webdriver||localStorage.getItem("notrack"))window["ga-disable-${SITE.gaId}"]=true}catch(e){}})()`,
          }}
        />
        {/* here and not in metadata: a page that sets its own canonical wipes the whole alternates block */}
        <link rel="alternate" type="application/rss+xml" title="Writing by Deep Boda" href={`${SITE.url}/writing/rss.xml`} />
      </head>
      <body className="min-h-dvh flex flex-col">
        <a
          href="#top"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:h-11 focus:px-5 focus:inline-flex focus:items-center focus:rounded-full focus:bg-[var(--ink)] focus:text-[var(--bg)] focus:font-medium"
        >
          Skip to content
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <DoodleDefs />
        <RouteProgress />
        <UiEffects />
        <RevealFallback />
        <OffscreenPause />
        <SaleStrip />
        <Nav />
        <CommandPalette />
        {children}
        <Footer />
        <OfferCard />
        <TrackClicks />
        {/* Google sign in and progress sync. Google's own script loads only when a sign in card shows. */}
        <script src="/auth/auth.js" async />
      </body>
      {/* GA4. Loads after hydration, so it never delays the first paint.
          Page changes are picked up by GA's history-change tracking. */}
      <GoogleAnalytics gaId={SITE.gaId} />
    </html>
  );
}
