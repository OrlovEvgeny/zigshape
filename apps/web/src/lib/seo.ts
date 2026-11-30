// Site-wide SEO constants and schema.org builders.  Pages pass their own
// title / description / path; everything derived (canonical, Open Graph,
// JSON-LD) comes from here so it stays consistent.

// Canonical origin. The Pages project serves zigshape.pages.dev as well;
// everything canonical (links, sitemap, llms.txt, schema.org @ids, worker
// Link header) points here. Change this one line when zigshape.dev is live.
export const SITE_URL = "https://zigshape.eorlov.org";
export const SITE_NAME = "zigshape";
export const OG_IMAGE = `${SITE_URL}/og.png`;
export const SERDE_URL = "https://github.com/OrlovEvgeny/serde.zig";
export const REPO_URL = "https://github.com/OrlovEvgeny/zigshape";
export const LLMS_URL = `${SITE_URL}/llms.txt`;
export const LLMS_FULL_URL = `${SITE_URL}/llms-full.txt`;

export const ALL_FORMATS_TEXT = "JSON, YAML, TOML, XML, CSV, ZON, TOON and NDJSON";

/** Author of the project, used for E-E-A-T and schema.org attribution. */
export const AUTHOR = {
  name: "Evgenii Orlov",
  url: "https://github.com/OrlovEvgeny",
} as const;

/**
 * Last content change, emitted in sitemap <lastmod> and schema.org dates.
 * Bump it when the page copy changes; a rebuild alone is not a content change.
 */
export const SITE_UPDATED = "2026-11-30";

export function absolute(path: string): string {
  return path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`;
}

type Json = Record<string, unknown>;

export function softwareApplication(): Json {
  return {
    "@type": "WebApplication",
    "@id": `${SITE_URL}/#app`,
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Any (runs in the browser)",
    browserRequirements: "Requires JavaScript",
    description: `Generate idiomatic Zig structs from ${ALL_FORMATS_TEXT}, for std.json or serde.zig. Every type decision is explained.`,
    featureList: [
      "Type inference across multiple samples",
      "Optional fields from missing or null values",
      "Smallest integer width that fits the observed range",
      "serde.zig rename_all, alias, flatten, skip and tagged unions",
      "std.json compatible output for the plain target",
      "Per-field explanation and overrides",
      "Runs locally in the browser",
    ],
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    isAccessibleForFree: true,
    isPartOf: { "@id": `${SITE_URL}/#website` },
    author: { "@id": `${SITE_URL}/#author` },
    publisher: { "@id": `${SITE_URL}/#organization` },
    sameAs: [REPO_URL, SERDE_URL],
    screenshot: OG_IMAGE,
  };
}

export function website(): Json {
  return {
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: SITE_NAME,
    alternateName: "zigshape Zig struct generator",
    url: `${SITE_URL}/`,
    description: `Generate Zig structs from ${ALL_FORMATS_TEXT} in the browser, for std.json or serde.zig.`,
    inLanguage: "en",
    publisher: { "@id": `${SITE_URL}/#organization` },
  };
}

export function organization(): Json {
  return {
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    logo: {
      "@type": "ImageObject",
      url: `${SITE_URL}/icon-512.png`,
      width: 512,
      height: 512,
    },
    sameAs: [REPO_URL, SERDE_URL, AUTHOR.url],
    founder: person(),
  };
}

export function person(): Json {
  return {
    "@type": "Person",
    "@id": `${SITE_URL}/#author`,
    name: AUTHOR.name,
    url: AUTHOR.url,
    sameAs: [AUTHOR.url],
  };
}

/** The page itself, so an answer engine can cite it unambiguously. */
export function webPage(params: { name: string; path: string; description: string }): Json {
  return {
    "@type": "WebPage",
    "@id": `${absolute(params.path)}#webpage`,
    url: absolute(params.path),
    name: params.name,
    description: params.description,
    isPartOf: { "@id": `${SITE_URL}/#website` },
    inLanguage: "en",
    dateModified: SITE_UPDATED,
    primaryImageOfPage: { "@type": "ImageObject", url: OG_IMAGE },
    author: { "@id": `${SITE_URL}/#author` },
    publisher: { "@id": `${SITE_URL}/#organization` },
  };
}

/** Article markup for a converter page: headline, topic and freshness. */
export function techArticle(params: {
  headline: string;
  path: string;
  description: string;
  about: string[];
}): Json {
  return {
    "@type": "TechArticle",
    "@id": `${absolute(params.path)}#article`,
    headline: params.headline,
    description: params.description,
    url: absolute(params.path),
    mainEntityOfPage: { "@id": `${absolute(params.path)}#webpage` },
    about: params.about.map((name) => ({ "@type": "Thing", name })),
    proficiencyLevel: "Expert",
    inLanguage: "en",
    datePublished: "2026-01-01",
    dateModified: SITE_UPDATED,
    author: { "@id": `${SITE_URL}/#author` },
    publisher: { "@id": `${SITE_URL}/#organization` },
  };
}

/** Three-step instructions — the shape answer engines quote back. */
export function howTo(params: { name: string; path: string; steps: string[] }): Json {
  return {
    "@type": "HowTo",
    "@id": `${absolute(params.path)}#howto`,
    name: params.name,
    totalTime: "PT1M",
    step: params.steps.map((text, i) => ({
      "@type": "HowToStep",
      position: i + 1,
      text: stripTags(text),
    })),
  };
}

export function breadcrumbs(items: { name: string; path: string }[]): Json {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: absolute(it.path),
    })),
  };
}

/** FAQ answers may contain inline markup; schema.org text gets it stripped. */
export function faqPage(faq: { q: string; a: string }[]): Json {
  return {
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: stripTags(f.a) },
    })),
  };
}

export function stripTags(html: string): string {
  return html.replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
}

/** One `<script type="application/ld+json">` payload with a @graph. */
export function jsonLd(nodes: Json[]): string {
  // `<` is escaped so the JSON can't close the script element.
  return JSON.stringify({ "@context": "https://schema.org", "@graph": nodes }).replace(/</g, "\\u003c");
}
