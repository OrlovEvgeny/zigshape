<script lang="ts">
  import { absolute, jsonLd, LLMS_URL, OG_IMAGE, SITE_NAME, SITE_UPDATED } from "./seo";

  type Props = {
    title: string;
    description: string;
    /** Site path, e.g. "/json-to-zig-struct". */
    path: string;
    /** schema.org nodes for this page. */
    schema?: Record<string, unknown>[];
    noindex?: boolean;
    /** Markdown twin; defaults to the page path plus ".md". */
    mdPath?: string;
    /** Comma-separated search phrases for the page. */
    keywords?: string[];
    /** Open Graph object type; converter pages are articles. */
    ogType?: "website" | "article";
  };

  let {
    title,
    description,
    path,
    schema = [],
    noindex = false,
    mdPath,
    keywords = [],
    ogType = "website",
  }: Props = $props();

  const url = $derived(absolute(path));
  const markdown = $derived(absolute(mdPath ?? (path === "/" ? "/index.md" : `${path.replace(/\/+$/, "")}.md`)));
  const ld = $derived(schema.length > 0 ? jsonLd(schema) : null);
</script>

<svelte:head>
  <title>{title}</title>
  <meta name="description" content={description} />
  {#if keywords.length > 0}
    <meta name="keywords" content={keywords.join(", ")} />
  {/if}
  <meta
    name="robots"
    content={noindex
      ? "noindex, follow"
      : "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1"}
  />
  <meta name="author" content="Evgenii Orlov" />
  {#if noindex}
    <meta name="googlebot" content="noindex, follow" />
  {:else}
    <link rel="canonical" href={url} />
    <link rel="alternate" type="text/markdown" href={markdown} title="Markdown version" />
    <link rel="alternate" type="text/plain" href={LLMS_URL} title="llms.txt" />
  {/if}
  <meta property="og:type" content={ogType} />
  <meta property="og:site_name" content={SITE_NAME} />
  <meta property="og:title" content={title} />
  <meta property="og:description" content={description} />
  <meta property="og:url" content={url} />
  <meta property="og:image" content={OG_IMAGE} />
  <meta property="og:image:type" content="image/png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="zigshape turns JSON, YAML, TOML, XML, CSV, ZON and TOON into Zig structs" />
  <meta property="og:locale" content="en_US" />
  {#if ogType === "article"}
    <meta property="article:modified_time" content={`${SITE_UPDATED}T00:00:00Z`} />
  {/if}
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content={title} />
  <meta name="twitter:description" content={description} />
  <meta name="twitter:image" content={OG_IMAGE} />
  {#if ld}
    {@html `<script type="application/ld+json">${ld}</script>`}
  {/if}
</svelte:head>
