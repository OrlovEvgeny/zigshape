// Cloudflare Pages Function (advanced mode) for the zigshape site.
//
// The site is a prerendered SvelteKit build: HTML, one Markdown twin per page
// (/json-to-zig-struct.md, /index.md), /llms.txt and /llms-full.txt.  This
// worker does one thing — when a request comes from an AI crawler or asks for
// Markdown explicitly, it serves the Markdown twin instead of the JavaScript
// app shell.  Everything else goes straight to the static assets.
//
// Deployed by copying this file into the build output (scripts/postbuild.mjs);
// Pages detects _worker.js there and switches the project to advanced mode,
// where env.ASSETS is the asset handler.
//
// Keep this file dependency-free: it is not part of the SvelteKit build.

// Canonical origin, kept in sync with SITE_URL in src/lib/seo.ts.
const SITE_ORIGIN = "https://zigshape.eorlov.org";
const LLMS_TXT = `${SITE_ORIGIN}/llms.txt`;

// Lowercase substrings of the User-Agent values used by crawlers that feed
// AI answers or training corpora.  Search engines are deliberately absent:
// Googlebot and Bingbot must keep receiving the HTML page.
const AI_AGENTS = [
  "gptbot",
  "oai-searchbot",
  "chatgpt-user",
  "claudebot",
  "claude-user",
  "claude-searchbot",
  "anthropic-ai",
  "perplexitybot",
  "perplexity-user",
  "google-extended",
  "applebot-extended",
  "ccbot",
  "amazonbot",
  "bytespider",
  "meta-externalagent",
  "meta-externalfetcher",
  "cohere-ai",
  "duckassistbot",
  "youbot",
  "mistralai-user",
  "deepseekbot",
  "diffbot",
  "ai2bot",
  "img2dataset",
  "friendlycrawler",
  "omgili",
  "timpibot",
  "webzio",
  "qwantbot",
  "novaact",
  "kimi",
];

/** @param {string} userAgent */
function isAiAgent(userAgent) {
  return AI_AGENTS.some((token) => userAgent.includes(token));
}

/** @param {string} accept */
function prefersMarkdown(accept) {
  // Agents that follow the llms.txt convention send an explicit Accept.
  // `text/html` still wins when a browser lists both, so only treat this as a
  // signal when Markdown is asked for and HTML is not.
  return accept.includes("text/markdown") && !accept.includes("text/html");
}

/** @param {Request} request */
function wantsMarkdown(request) {
  const accept = (request.headers.get("accept") || "").toLowerCase();
  if (prefersMarkdown(accept)) return true;
  return isAiAgent((request.headers.get("user-agent") || "").toLowerCase());
}

/**
 * The Markdown twin of a page path, or null when the path is not a page
 * (an asset, a feed, a file, a nested route we don't mirror).
 */
/** @param {string} pathname */
function markdownAssetPath(pathname) {
  if (pathname.endsWith(".md")) return null;
  const trimmed = pathname.replace(/\/+$/, "");
  if (trimmed === "") return "/index.md";
  // Only single-segment paths are pages: /_app/..., /examples/... are assets.
  if (trimmed.slice(1).includes("/")) return null;
  if (trimmed.slice(trimmed.lastIndexOf("/") + 1).includes(".")) return null;
  return `${trimmed}.md`;
}

/**
 * Cloudflare Pages environment.
 *
 * @typedef {object} Env
 * @property {{ fetch: (input: string | URL | Request) => Promise<Response> }} ASSETS
 *   Asset-handler binding available in advanced mode; it applies the
 *   project's _headers and clean-URL rules.
 */

export default {
  /**
   * @param {Request} request
   * @param {Env} env
   */
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method !== "GET" && request.method !== "HEAD") {
      return env.ASSETS.fetch(request);
    }
    if (!wantsMarkdown(request)) {
      return env.ASSETS.fetch(request);
    }

    const mdPath = markdownAssetPath(url.pathname);
    if (!mdPath) return env.ASSETS.fetch(request);

    let asset;
    try {
      asset = await env.ASSETS.fetch(new URL(mdPath, url.origin).toString());
    } catch {
      return env.ASSETS.fetch(request);
    }
    if (!asset.ok) return env.ASSETS.fetch(request);

    const body = request.method === "HEAD" ? null : await asset.text();
    const canonical = url.pathname === "/" ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${url.pathname.replace(/\/+$/, "")}`;

    return new Response(body, {
      status: 200,
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        "Content-Language": "en",
        // Two clients asking for the same URL get different representations.
        Vary: "Accept, User-Agent",
        "Cache-Control": "public, max-age=300",
        "X-Content-Type-Options": "nosniff",
        Link: `<${canonical}>; rel="canonical", <${LLMS_TXT}>; rel="llms.txt"`,
        "X-Llms-Txt": LLMS_TXT,
        "X-Markdown-Source": mdPath,
      },
    });
  },
};
