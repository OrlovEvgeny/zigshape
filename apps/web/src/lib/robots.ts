// robots.txt: search engines and AI agents are both welcome.  The AI groups
// are listed explicitly (rather than relying on `*`) because some crawlers
// only honour a named group, and because a future tightening of `*` would
// otherwise silently cut off the assistants we want to read the site.

import { LLMS_URL, SITE_URL } from "./seo";

/** Crawlers that answer questions or collect training data. */
export const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-User",
  "Claude-SearchBot",
  "anthropic-ai",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "CCBot",
  "Amazonbot",
  "Bytespider",
  "meta-externalagent",
  "cohere-ai",
  "DuckAssistBot",
  "YouBot",
  "MistralAI-User",
  "DeepSeekBot",
  "Diffbot",
  "AI2Bot",
];

/** Classic search engines, kept explicit so the intent is obvious. */
export const SEARCH_CRAWLERS = ["Googlebot", "Bingbot", "DuckDuckBot", "YandexBot", "Slurp"];

export function robotsTxt(): string {
  const lines = [
    `# ${SITE_URL} — free Zig struct generator. Everything is public and free to read.`,
    `# Markdown mirrors: ${SITE_URL}/<page>.md · Index: ${LLMS_URL}`,
    "",
    "# Everyone: full access. Content signals follow the Cloudflare/RSL proposal.",
    "User-agent: *",
    "Content-Signal: search=yes, ai-input=yes, ai-train=yes",
    "Allow: /",
    "",
    "# Search engines",
    ...SEARCH_CRAWLERS.map((ua) => `User-agent: ${ua}\nAllow: /\n`),
    "# AI assistants and training crawlers",
    ...AI_CRAWLERS.map((ua) => `User-agent: ${ua}\nAllow: /\n`),
    "",
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    `# llms.txt: ${LLMS_URL}`,
    "",
  ];
  // Entries already end with a newline; collapse the seam into one blank line.
  return lines.join("\n").replace(/\n{3,}/g, "\n\n");
}
