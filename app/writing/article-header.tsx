import { srcSet } from "@/lib/srcset";
import { postBySlug } from "@/lib/posts";
import { SITE } from "@/lib/content";

export default function ArticleHeader({ slug }: { slug: string }) {
  const p = postBySlug(slug);
  if (!p) return null;
  const card = `/writing/cards/${p.slug}.webp`;
  const wide = p.image === card;

  const ld = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${SITE.url}/writing/${p.slug}#post`,
    headline: p.title,
    description: p.summary,
    datePublished: p.date,
    dateModified: p.updated ?? p.date,
    image: `${SITE.url}${p.image}`,
    keywords: p.tags.join(", "),
    author: { "@type": "Person", "@id": `${SITE.url}/#person`, name: SITE.name, url: SITE.url },
    publisher: { "@type": "Person", "@id": `${SITE.url}/#person`, name: SITE.name, url: SITE.url },
    isPartOf: { "@id": `${SITE.url}/#website` },
    mainEntityOfPage: `${SITE.url}/writing/${p.slug}`,
  };

  const crumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE.url },
      {
        "@type": "ListItem",
        position: 2,
        name: "Writing",
        item: `${SITE.url}/writing`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: p.seo ?? p.title,
        item: `${SITE.url}/writing/${p.slug}`,
      },
    ],
  };

  return (
    <header className="not-prose">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }}
      />
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mono text-[var(--faint)]">
        <time dateTime={p.date}>
          {new Date(p.date).toLocaleDateString("en-GB", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </time>
        <span aria-hidden="true">·</span>
        <span>{p.read}</span>
        {p.updated && (
          <>
            <span aria-hidden="true">·</span>
            <span>
              Updated{" "}
              <time dateTime={p.updated}>
                {new Date(p.updated).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </time>
            </span>
          </>
        )}
      </div>

      <h1 className="h2 mt-4 max-w-[22ch]">{p.title}</h1>
      <p className="lede mt-5">{p.summary}</p>

      <ul className="mt-6 flex flex-wrap gap-2">
        {p.tags.map((t) => (
          <li key={t} className="chip">
            {t}
          </li>
        ))}
      </ul>

      <div className="mt-10 overflow-hidden rounded-xl border border-[var(--line)]">
        <picture>
          {/* the tall posters have small print that a phone can't show, so phones get the big-word card */}
          {!wide && (
            <source
              media="(max-width: 640px)"
              srcSet={srcSet(card, 800, 1600)}
              sizes="100vw"
              width={1600}
              height={1000}
            />
          )}
          <img
            src={p.image}
            srcSet={wide ? srcSet(p.image, 800, 1600) : srcSet(p.image, 720, 1080)}
            alt={p.imageAlt}
            width={wide ? 1600 : 1080}
            height={wide ? 1000 : 1350}
            fetchPriority="high"
            sizes="(max-width: 768px) 100vw, 720px"
            className="w-full h-auto"
          />
        </picture>
      </div>
    </header>
  );
}
