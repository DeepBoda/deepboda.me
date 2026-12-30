import { SITE } from "@/lib/content";

/** Home > (parent >) this page, for search results. The nav already shows it to people. */
export default function Crumbs({ name, path, parent }: { name: string; path: string; parent?: { name: string; path: string } }) {
  const mid = parent ? [{ "@type": "ListItem", position: 2, name: parent.name, item: `${SITE.url}${parent.path}` }] : [];
  const ld = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE.url },
      ...mid,
      { "@type": "ListItem", position: mid.length + 2, name, item: `${SITE.url}${path}` },
    ],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />;
}
