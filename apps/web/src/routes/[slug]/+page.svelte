<script lang="ts">
  import Playground from "$lib/Playground.svelte";
  import Seo from "$lib/Seo.svelte";
  import { PAGE_BY_SLUG } from "$lib/pages";
  import { PRESETS } from "$lib/presets";
  import {
    breadcrumbs,
    faqPage,
    howTo,
    softwareApplication,
    techArticle,
    webPage,
  } from "$lib/seo";

  let { data } = $props();
  const page = $derived(data.page);
  const path = $derived(`/${page.slug}`);
  const related = $derived(page.related.map((s) => PAGE_BY_SLUG.get(s)).filter((p) => p !== undefined));

  const targetName = $derived(page.target === "serde-zig" ? "serde.zig" : page.format === "zon" ? "std.zon" : "std.json");

  const keywords = $derived([
    ...new Set([
      page.name.toLowerCase(),
      `${page.format} to zig`,
      `${page.format} to zig struct`,
      `${page.format} to ${targetName}`,
      "zig struct generator",
      "zig structs",
    ]),
  ]);

  const presetLabel = $derived(PRESETS.find((p) => p.id === page.preset)?.label ?? page.preset);

  const schema = $derived([
    webPage({ name: page.title, path, description: page.description }),
    techArticle({
      headline: page.h1,
      path,
      description: page.description,
      about: [`${page.format.toUpperCase()} (data format)`, "Zig (programming language)", targetName],
    }),
    breadcrumbs([
      { name: "zigshape", path: "/" },
      { name: page.name, path },
    ]),
    faqPage(page.faq),
    howTo({
      name: `Convert ${page.format.toUpperCase()} to ${targetName}`,
      path,
      steps: [
        `Paste a ${page.format.toUpperCase()} sample into the ${page.name} converter. The format is detected automatically; add more samples for a merged struct.`,
        `Keep the ${presetLabel} preset, or open Options to change the integer width, nullability, enum and rename rules.`,
        `Copy the generated Zig code, or the parse helper, build.zig snippet, test scaffold or schema report from the More menu.`,
      ],
    }),
    softwareApplication(),
  ]);
</script>

<Seo title={page.title} description={page.description} {path} {schema} {keywords} ogType="article" />

<main class="page">
  <nav class="crumbs" aria-label="Breadcrumb">
    <a href="/">zigshape</a>
    <span aria-hidden="true">/</span>
    <span aria-current="page">{page.name}</span>
  </nav>

  <header class="intro">
    <h1>{page.h1}</h1>
    <p>{@html page.lede}</p>
    <p class="facts">
      <span>{page.format.toUpperCase()} input</span>
      <span>{targetName} output</span>
      <span>Runs in your browser</span>
      <a href="/{page.slug}.md">Markdown</a>
    </p>
  </header>

  {#key page.slug}
    <Playground
      initialFormat={page.format}
      initialTarget={page.target}
      initialPreset={page.preset}
      initialExample={page.example}
    />
  {/key}

  <div class="prose columns">
    <section aria-labelledby="points">
      <h2 id="points">{page.pointsTitle}</h2>
      <ul>
        {#each page.points as point (point)}
          <li>{@html point}</li>
        {/each}
      </ul>
    </section>

    <section aria-labelledby="faq">
      <h2 id="faq">Questions</h2>
      <dl class="faq">
        {#each page.faq as item (item.q)}
          <dt>{item.q}</dt>
          <dd>{@html item.a}</dd>
        {/each}
      </dl>
    </section>
  </div>

  <nav class="related" aria-label="Related converters">
    <span class="label">Related</span>
    {#each related as r (r.slug)}
      <a href="/{r.slug}">{r.name}</a>
    {/each}
  </nav>
</main>

<style>
  .crumbs {
    display: flex;
    gap: 8px;
    padding-top: 18px;
    color: var(--text-3);
    font-size: 12.5px;
  }
  .crumbs a {
    color: var(--text-2);
    text-decoration: none;
  }
  .crumbs a:hover {
    color: var(--text);
  }
  .crumbs + .intro {
    padding-top: 10px;
  }
  .facts {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 0;
    margin: 10px 0 0;
    color: var(--text-3);
    font-family: var(--font-mono);
    font-size: 11.5px;
  }
  .facts span:not(:last-child)::after,
  .facts a::before {
    content: "·";
    padding: 0 7px;
    color: var(--border-strong);
  }
  .facts a {
    color: var(--text-2);
    text-decoration: none;
  }
  .facts a:hover {
    color: var(--text);
    text-decoration: underline;
  }
  .columns {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 24px 48px;
    max-width: none;
  }
  .faq {
    margin: 0;
  }
  .faq dt {
    margin-top: 14px;
    color: var(--text);
    font-weight: 500;
  }
  .faq dt:first-child {
    margin-top: 0;
  }
  .faq dd {
    margin: 4px 0 0;
  }
  .related {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 8px 18px;
    margin-top: 28px;
  }
  .related a {
    color: var(--text-2);
    text-decoration: none;
  }
  .related a:hover {
    color: var(--text);
  }
  @media (max-width: 900px) {
    .columns {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
