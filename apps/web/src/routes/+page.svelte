<script lang="ts">
  import { SERDE_ZIG_VERSION } from "@zigshape/core";
  import Playground from "$lib/Playground.svelte";
  import Seo from "$lib/Seo.svelte";
  import { HOME_FAQ, HOME_FEATURES, HOME_H1, HOME_LEDE, HOME_STEPS } from "$lib/home";
  import { PAGES } from "$lib/pages";
  import {
    faqPage,
    howTo,
    organization,
    person,
    SERDE_URL,
    softwareApplication,
    webPage,
    website,
  } from "$lib/seo";

  const title = "Zig Struct Generator: JSON, YAML, TOML, XML, CSV · zigshape";
  const description =
    "Paste JSON, YAML, TOML, XML, CSV, ZON or TOON and get idiomatic Zig structs for std.json or serde.zig, with every type decision explained. Free, runs in your browser.";

  const schema = [
    website(),
    organization(),
    person(),
    webPage({ name: title, path: "/", description }),
    softwareApplication(),
    howTo({
      name: "Generate a Zig struct from a data sample",
      path: "/",
      steps: HOME_STEPS.map((s) => `${s.title} — ${s.body}`),
    }),
    faqPage(HOME_FAQ),
  ];
</script>

<Seo
  {title}
  {description}
  path="/"
  mdPath="/index.md"
  keywords={[
    "zig struct generator",
    "json to zig",
    "yaml to zig",
    "toml to zig",
    "xml to zig",
    "csv to zig",
    "zon to zig",
    "serde.zig",
    "std.json",
  ]}
  {schema}
/>

<main class="page">
  <header class="intro">
    <h1>{HOME_H1}</h1>
    <p>{@html HOME_LEDE}</p>
  </header>

  <Playground />

  <section class="prose features" aria-label="Why zigshape">
    {#each HOME_FEATURES as feature (feature.title)}
      <div>
        <h2>{feature.title}</h2>
        <p>{@html feature.body}</p>
      </div>
    {/each}
  </section>

  <section class="prose how" aria-labelledby="how">
    <h2 id="how">How it works</h2>
    <ol>
      {#each HOME_STEPS as step (step.title)}
        <li><strong>{step.title}</strong> — {@html step.body}</li>
      {/each}
    </ol>
  </section>

  <section class="converters" aria-labelledby="converters">
    <h2 id="converters">Converters</h2>
    <ul>
      {#each PAGES as p (p.slug)}
        <li>
          <a href="/{p.slug}">{p.name}</a>
          <span>{p.target === "serde-zig" ? "serde.zig" : p.format === "zon" ? "std.zon" : "std.json"}</span>
        </li>
      {/each}
    </ul>
  </section>

  <section class="prose faq-section" aria-labelledby="faq">
    <h2 id="faq">Questions</h2>
    <dl class="faq">
      {#each HOME_FAQ as item (item.q)}
        <dt>{item.q}</dt>
        <dd>{@html item.a}</dd>
      {/each}
    </dl>
    <p class="more">
      The same pipeline ships as a CLI (<code>--report</code> and <code>--check-drift</code> for schema CI) and as a
      VS Code extension. The serde-zig output targets <a href={SERDE_URL} target="_blank" rel="noopener noreferrer">serde.zig</a> {SERDE_ZIG_VERSION}.
    </p>
  </section>
</main>

<style>
  .features {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
    gap: 20px 32px;
    max-width: none;
  }
  .features p {
    margin: 0;
    font-size: 13px;
  }
  .how {
    margin-top: 32px;
  }
  .how ol {
    margin: 0;
    padding-left: 20px;
  }
  .how li {
    margin-top: 6px;
  }
  .converters {
    margin-top: 36px;
  }
  .converters h2 {
    margin: 0 0 12px;
    font-size: 15px;
    font-weight: 600;
  }
  .converters ul {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .converters li {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 12px;
    padding: 10px 12px;
    border: 1px solid var(--border);
    border-radius: var(--radius);
    background: var(--surface);
  }
  .converters li a {
    color: var(--text);
    font-weight: 500;
    text-decoration: none;
  }
  .converters li a:hover {
    text-decoration: underline;
  }
  .converters li span {
    color: var(--text-3);
    font-family: var(--font-mono);
    font-size: 11.5px;
  }
  .faq-section {
    margin-top: 36px;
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
  .more {
    margin-top: 18px;
    color: var(--text-2);
    font-size: 13px;
  }
</style>
