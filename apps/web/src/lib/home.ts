import { SERDE_ZIG_VERSION } from "@zigshape/core";

// Home-page copy shared by the rendered page (and its FAQPage schema) and the
// Markdown mirror (/index.md).  Keeping one record means the HTML, the JSON-LD
// and what an AI crawler reads can't drift apart.
//
// Bodies may contain inline <code>/<em> markup; Markdown generation strips or
// converts it (see markdown.ts).

export type HomeFeature = { title: string; body: string };
export type HomeStep = { title: string; body: string };
export type FaqItem = { q: string; a: string };

/** H1 — primary keyword first, editorial second. Shared with /index.md. */
export const HOME_H1 = "Zig struct generator for real-world data";

export const HOME_LEDE =
  "zigshape turns pasted JSON, YAML, TOML, XML, CSV, ZON, TOON or NDJSON into Zig structs that <code>std.json</code> or serde.zig parse as-is. Each type decision is explained, and every converter runs entirely in the browser.";

export const HOME_FEATURES: HomeFeature[] = [
  {
    title: "Inference across samples",
    body: "Add several payloads of the same shape. Fields missing or null in any of them become optional, and integer widths fit the observed range.",
  },
  {
    title: "Every decision explained",
    body: "The field table shows how often each key appeared, which value kinds were seen, and where it sits in the input. Override any type in place.",
  },
  {
    title: "Output that parses",
    body: "Plain structs keep wire names for <code>std.json</code>; serde.zig structs get <code>rename_all</code>, aliases and tagged unions. Both read your samples back.",
  },
  {
    title: "Also a CLI and VS Code",
    body: "The same pipeline ships as a Bun CLI with <code>--report</code> / <code>--check-drift</code> for schema CI, and as a VS Code extension for pasting a struct at the cursor.",
  },
];

export const HOME_STEPS: HomeStep[] = [
  {
    title: "Paste a sample",
    body: "Drop a JSON response, a YAML or TOML config, an XML document, a CSV file, a ZON file or a TOON document, or paste a <code>curl</code> command. The format is detected automatically.",
  },
  {
    title: "Pick a target",
    body: "Choose <code>std.json</code> (plain Zig structs, wire field names) or serde.zig (snake_case fields plus a <code>pub const serde</code> block). Inference options and per-format presets sit in one panel.",
  },
  {
    title: "Copy the struct",
    body: "Copy the Zig code, or grab the <code>parse&lt;Root&gt;</code> helper, a <code>build.zig</code> snippet, a test scaffold or the JSON schema report. Share links keep settings and samples in the URL hash.",
  },
];

export const HOME_FAQ: FaqItem[] = [
  {
    q: "What is zigshape?",
    a: "zigshape is a free Zig struct generator and type-inference playground. It reads a data sample in JSON, YAML, TOML, XML, CSV, ZON, TOON or NDJSON and writes the Zig struct that <code>std.json</code>, <code>std.zon</code> or <a href=\"https://github.com/OrlovEvgeny/serde.zig\" target=\"_blank\" rel=\"noopener noreferrer\">serde.zig</a> deserializes it into.",
  },
  {
    q: "Is zigshape free, and do I need an account?",
    a: "Yes, it is free and there is no signup, no server-side processing and no rate limit. The page is a static site; parsing, inference and <code>zig fmt</code> all run in your browser.",
  },
  {
    q: "Does my data leave the browser?",
    a: "No. Samples are never uploaded. Share links encode settings (and optionally the sample) into the URL hash, which browsers do not send to a server, and the CLI reads local files or URLs you pass it.",
  },
  {
    q: "Which Zig version does the generated code target?",
    a: `The plain target emits ordinary structs, maps and unions that current Zig releases parse with <code>std.json</code> and <code>std.zon</code>. The serde-zig target matches serde.zig ${SERDE_ZIG_VERSION}, which supports Zig 0.15.2, 0.16.0 and 0.17.1.`,
  },
  {
    q: "How do I generate one struct from several API responses?",
    a: "Add each response as a separate sample. Keys that are absent from some samples become <code>?T = null</code>, integer widths expand to cover every observed value, and the field table reports presence as <code>observed/total</code>.",
  },
  {
    q: "Can I use zigshape in CI?",
    a: "Yes. The CLI writes a JSON schema report with <code>--report</code> and exits 3 on a breaking change with <code>--check-drift</code>, so a schema regression fails the build.",
  },
];
