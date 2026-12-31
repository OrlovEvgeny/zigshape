import { SERDE_ZIG_VERSION } from "@zigshape/core";

// Markdown mirrors of every page, plus the two llms.txt files.
//
// The same records that drive the HTML pages (pages.ts, home.ts) drive these
// files, so an AI crawler, an agent fetching /json-to-zig-struct.md and a
// browser looking at /json-to-zig-struct all read the same sentences.  No
// second copy of the copy exists.
//
// Generated at build time by the +server.ts routes and prerendered to
// /<slug>.md, /index.md, /llms.txt and /llms-full.txt.  A Pages Function
// (_worker.js) switches a request to the Markdown file when an AI crawler
// asks for the HTML URL.

import { HOME_FAQ, HOME_FEATURES, HOME_H1, HOME_LEDE, HOME_STEPS } from "./home";
import { PAGES } from "./pages";
import type { LandingPage } from "./pages";
import { ALL_FORMATS_TEXT, LLMS_FULL_URL, SERDE_URL, SITE_NAME, SITE_UPDATED, SITE_URL } from "./seo";

const FORMAT_LABEL: Record<string, string> = {
  json: "JSON",
  ndjson: "NDJSON / JSON Lines",
  yaml: "YAML",
  toml: "TOML",
  xml: "XML",
  csv: "CSV",
  zon: "ZON",
  toon: "TOON",
};

const TARGET_LABEL: Record<LandingPage["target"], string> = {
  plain: "std.json (plain Zig structs)",
  "serde-zig": "serde.zig",
};

/** Display label for what a page emits — ZON reads with std.zon, not std.json. */
function outputLabel(page: LandingPage): string {
  if (page.target === "serde-zig") return TARGET_LABEL["serde-zig"];
  return page.format === "zon" ? "std.zon (plain Zig types)" : TARGET_LABEL.plain;
}

/** Markdown mirror of a converter page's canonical URL. */
export function markdownPath(slugOrPath: string): string {
  const slug = slugOrPath.replace(/^\/+|\/+$/g, "");
  return slug === "" ? "/index.md" : `/${slug}.md`;
}

export function markdownUrl(path: string): string {
  return `${SITE_URL}${markdownPath(path)}`;
}

// ---------------------------------------------------------------------------
// Inline HTML → Markdown

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  hellip: "…",
  mdash: "—",
  ndash: "–",
};

function decodeEntities(text: string): string {
  return text
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(Number.parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&([a-z]+);/gi, (entity, name: string) => ENTITIES[name.toLowerCase()] ?? entity);
}

/**
 * Converts the small inline HTML subset used in page copy (`code`, `a`, `em`,
 * `strong`, `br`) into Markdown.  Anything else is unwrapped, so no tag can
 * leak into the .md files.
 */
export function htmlToMarkdown(html: string): string {
  const codes: string[] = [];
  // Code spans are pulled out first so link/emphasis rules can't touch them.
  let out = html.replace(/<code\b[^>]*>([\s\S]*?)<\/code>/gi, (_, inner: string) => {
    codes.push(decodeEntities(inner.replace(/<[^>]+>/g, "")));
    return `\u0000${codes.length - 1}\u0000`;
  });

  out = out
    .replace(
      /<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi,
      (_, href: string, label: string) => `[${decodeEntities(label.replace(/<[^>]+>/g, ""))}](${href})`,
    )
    .replace(/<strong\b[^>]*>([\s\S]*?)<\/strong>/gi, "**$1**")
    .replace(/<(?:em|i)\b[^>]*>([\s\S]*?)<\/(?:em|i)>/gi, "_$1_")
    .replace(/<br\s*\/?>/gi, "  \n")
    .replace(/<[^>]+>/g, "");

  out = decodeEntities(out);
  return out
    .replace(/\u0000(\d+)\u0000/g, (_, i: string) => `\`${codes[Number(i)]}\``)
    .replace(/[ \t]{2,}\n/g, "\n")
    .trim();
}

// ---------------------------------------------------------------------------
// Pages

function frontMatter(fields: Record<string, string | undefined>): string {
  const lines = Object.entries(fields)
    .filter((entry): entry is [string, string] => typeof entry[1] === "string")
    .map(([key, value]) => `${key}: ${JSON.stringify(value)}`);
  return `---\n${lines.join("\n")}\n---`;
}

function bulletList(items: string[]): string {
  return items.map((item) => `- ${htmlToMarkdown(item)}`).join("\n");
}

function faqBlock(faq: { q: string; a: string }[]): string {
  return faq.map((item) => `### ${item.q}\n\n${htmlToMarkdown(item.a)}`).join("\n\n");
}

function codeFence(sample: string, language: string): string {
  const body = sample.replace(/\n+$/, "");
  // A fence longer than any backtick run in the sample can't be closed early.
  const longest = Math.max(3, ...(body.match(/`{3,}/g) ?? []).map((run) => run.length + 1));
  const fence = "`".repeat(longest);
  return `${fence}${language}\n${body}\n${fence}`;
}

function exampleLanguage(page: LandingPage): string {
  switch (page.format) {
    case "ndjson":
      return "json";
    case "toon":
      return "yaml";
    case "zon":
      return "zig";
    default:
      return page.format;
  }
}

/** Markdown for one converter page. */
export function pageMarkdown(page: LandingPage, options: { frontMatter?: boolean } = {}): string {
  const path = `/${page.slug}`;
  const related = page.related
    .map((slug) => PAGES.find((p) => p.slug === slug))
    .filter((p): p is LandingPage => p !== undefined);

  const sections: string[] = [];

  if (options.frontMatter !== false) {
    sections.push(
      frontMatter({
        title: page.title,
        description: page.description,
        url: `${SITE_URL}${path}`,
        markdown: markdownUrl(path),
        input: FORMAT_LABEL[page.format] ?? page.format,
        output: outputLabel(page),
        updated: SITE_UPDATED,
      }),
    );
  }

  sections.push(`# ${page.h1}`);
  sections.push(htmlToMarkdown(page.lede));
  sections.push(
    [
      `**Converter:** ${SITE_URL}${path}`,
      `**Input:** ${FORMAT_LABEL[page.format] ?? page.format} · **Output:** ${outputLabel(page)}`,
      `**Free, no signup:** parsing, inference and \`zig fmt\` run in the browser; the sample is never uploaded.`,
    ].join("  \n"),
  );

  sections.push(`## ${page.pointsTitle}\n\n${bulletList(page.points)}`);

  const sample = page.example.samples[0];
  if (sample) {
    const more = page.example.samples.length > 1 ? ` (plus ${page.example.samples.length - 1} more sample(s))` : "";
    sections.push(
      `## Example\n\n${FORMAT_LABEL[page.format] ?? page.format} sample used by this converter${more}, root struct \`${page.example.rootName}\`:\n\n${codeFence(sample, exampleLanguage(page))}`,
    );
  }

  sections.push(`## Questions\n\n${faqBlock(page.faq)}`);

  if (related.length > 0) {
    sections.push(
      `## Related converters\n\n${related.map((p) => `- [${p.name}](${markdownUrl(`/${p.slug}`)}): ${p.description}`).join("\n")}`,
    );
  }

  sections.push(
    `---\n\nSource and CLI: ${SITE_URL}/ · llms.txt: ${SITE_URL}/llms.txt · Full text: ${SITE_URL}/llms-full.txt`,
  );

  return `${sections.join("\n\n")}\n`;
}

/** Markdown for the home page. */
export function homeMarkdown(options: { frontMatter?: boolean } = {}): string {
  const sections: string[] = [];

  if (options.frontMatter !== false) {
    sections.push(
      frontMatter({
        title: `${SITE_NAME} — Zig struct generator for JSON, YAML, TOML, XML, CSV, ZON, TOON`,
        description: `Generate idiomatic Zig structs from ${ALL_FORMATS_TEXT}, for std.json or serde.zig. Runs in the browser.`,
        url: `${SITE_URL}/`,
        markdown: `${SITE_URL}/index.md`,
        updated: SITE_UPDATED,
      }),
    );
  }

  sections.push(`# ${HOME_H1}\n\n${htmlToMarkdown(HOME_LEDE)}`);

  sections.push(
    `## How it works\n\n${HOME_STEPS.map((step, i) => `${i + 1}. **${step.title}** — ${htmlToMarkdown(step.body)}`).join("\n")}`,
  );

  sections.push(
    `## Why zigshape\n\n${HOME_FEATURES.map((f) => `- **${f.title}** — ${htmlToMarkdown(f.body)}`).join("\n")}`,
  );

  sections.push(
    `## Converters\n\n${PAGES.map(
      (p) =>
        `- [${p.name}](${markdownUrl(`/${p.slug}`)}): ${p.description} Output: ${outputLabel(p)}.`,
    ).join("\n")}`,
  );

  sections.push(
    `## Supported inputs\n\n| Format | Notes |\n| --- | --- |\n${PAGES.filter((p, i, all) => all.findIndex((q) => q.format === p.format) === i)
      .map(
        (p) =>
          `| ${FORMAT_LABEL[p.format] ?? p.format} | [${p.name}](${markdownUrl(`/${p.slug}`)}) — ${outputLabel(p)} |`,
      )
      .join("\n")}`,
  );

  sections.push(`## Questions\n\n${faqBlock(HOME_FAQ)}`);

  sections.push(
    `## Reference\n\n- CLI and VS Code extension: ${SITE_URL}/\n- serde.zig (output target): ${SERDE_URL}\n- llms.txt: ${SITE_URL}/llms.txt\n- llms-full.txt: ${SITE_URL}/llms-full.txt`,
  );

  return `${sections.join("\n\n")}\n`;
}

// ---------------------------------------------------------------------------
// llms.txt / llms-full.txt

/**
 * The llms.txt index (https://llmstxt.org): H1 name, one-sentence summary,
 * then link lists.  Everything an agent needs to pick the right page without
 * fetching the JavaScript app.
 */
export function llmsTxt(): string {
  const converters = PAGES.map(
    (p) =>
      `- [${p.name}](${markdownUrl(`/${p.slug}`)}): ${p.description} Output: ${outputLabel(p)}.`,
  );

  return [
    `# ${SITE_NAME}`,
    "",
    `> ${SITE_NAME} generates Zig structs from ${ALL_FORMATS_TEXT}, for \`std.json\`/plain Zig or serde.zig, entirely in the browser.`,
    "",
    `${SITE_NAME} is a free, open-source Zig struct generator and type-inference playground. Paste a sample, get the Zig type that parses it, and read why every field got its type. The same pipeline ships as a Bun CLI and a VS Code extension.`,
    "",
    "Every HTML page has a Markdown twin at the same path plus `.md`, and AI crawlers are served that Markdown directly. `/llms-full.txt` has the whole site in one file.",
    "",
    "## Converters",
    "",
    ...converters,
    "",
    "## Documentation",
    "",
    `- [Home page](${SITE_URL}/index.md): what ${SITE_NAME} does, how it works and the FAQ.`,
    `- [Full site text](${LLMS_FULL_URL}): every page in one Markdown file, with examples.`,
    `- [Sitemap](${SITE_URL}/sitemap.xml): canonical URLs of every page.`,
    "",
    "## Reference",
    "",
    `- [serde.zig](${SERDE_URL}): the deserialization library the serde-zig target emits for (version ${SERDE_ZIG_VERSION}).`,
    `- [Inference rules](${SITE_URL}/json-to-zig-struct.md): optional fields, integer widths, maps, enums and tagged unions, explained per decision.`,
    "",
    "## Optional",
    "",
    `- [Robots policy](${SITE_URL}/robots.txt): AI crawlers are allowed; the site is free to read, quote and train on.`,
    "",
  ].join("\n");
}

/** llms-full.txt: the home page and every converter page in one file. */
export function llmsFullTxt(): string {
  const header = [
    `# ${SITE_NAME} — full site text`,
    "",
    `> Complete Markdown text of ${SITE_URL}, generated from the same records as the HTML pages on ${SITE_UPDATED}.`,
    "",
    `Formats: ${ALL_FORMATS_TEXT}. Targets: plain Zig (\`std.json\`, \`std.zon\`) and serde.zig ${SERDE_ZIG_VERSION}.`,
    `Index: ${SITE_URL}/llms.txt · Sitemap: ${SITE_URL}/sitemap.xml`,
    "",
  ].join("\n");

  const home = homeMarkdown({ frontMatter: false });
  const pages = PAGES.map((page) => pageMarkdown(page, { frontMatter: false }));

  return [header, home, ...pages].join("\n\n<!-- ───────────────────────────────────────────────────────────── -->\n\n");
}
