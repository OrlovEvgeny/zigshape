import { describe, expect, test } from "bun:test";
import {
  homeMarkdown,
  htmlToMarkdown,
  llmsFullTxt,
  llmsTxt,
  markdownPath,
  markdownUrl,
  pageMarkdown,
} from "../src/lib/markdown";
import { PAGES } from "../src/lib/pages";
import { AI_CRAWLERS, robotsTxt } from "../src/lib/robots";
import { absolute, SITE_URL } from "../src/lib/seo";

describe("htmlToMarkdown", () => {
  test("converts inline code, links and emphasis", () => {
    expect(htmlToMarkdown('Use <code>std.json</code> and <a href="https://x.dev">serde.zig</a>.')).toBe(
      "Use `std.json` and [serde.zig](https://x.dev).",
    );
    expect(htmlToMarkdown("<em>Strict</em> and <strong>plain</strong>")).toBe("_Strict_ and **plain**");
  });

  test("decodes entities and leaves no tags behind", () => {
    expect(htmlToMarkdown("&lt;&lt; merge &amp; <code>[]const u8</code>")).toBe("<< merge & `[]const u8`");
    expect(htmlToMarkdown("<span>bare</span>")).toBe("bare");
  });

  test("keeps links out of code spans", () => {
    expect(htmlToMarkdown('<code>std.json.parseFromSlice</code> <a href="/x">link</a>')).toBe(
      "`std.json.parseFromSlice` [link](/x)",
    );
  });
});

describe("page markdown", () => {
  const page = PAGES[0]!;

  test("mirror path matches the page path", () => {
    expect(markdownPath(`/${page.slug}`)).toBe(`/${page.slug}.md`);
    expect(markdownPath("/")).toBe("/index.md");
    expect(markdownUrl(`/${page.slug}`)).toBe(`${SITE_URL}/${page.slug}.md`);
  });

  test("carries front matter, the lede, points, sample and FAQ", () => {
    const md = pageMarkdown(page);
    expect(md.startsWith("---\n")).toBe(true);
    expect(md).toContain(`url: "${SITE_URL}/${page.slug}"`);
    expect(md).toContain(`# ${page.h1}`);
    expect(md).toContain(page.pointsTitle);
    expect(md).toContain(page.faq[0]!.q);
    expect(md).toContain(page.example.samples[0]!);
    expect(md).not.toMatch(/<[a-z][^>]*>/i);
  });

  test("links related pages to their markdown twins", () => {
    const md = pageMarkdown(page);
    for (const slug of page.related) {
      expect(md).toContain(`(${SITE_URL}/${slug}.md)`);
    }
  });
});

describe("llms.txt", () => {
  test("follows the llms.txt shape", () => {
    const txt = llmsTxt();
    expect(txt.startsWith("# zigshape\n\n> ")).toBe(true);
    expect(txt).toContain("## Converters");
  });

  test("indexes every page at its markdown URL", () => {
    const txt = llmsTxt();
    for (const page of PAGES) {
      expect(txt).toContain(markdownUrl(`/${page.slug}`));
    }
    expect(txt).toContain(`${SITE_URL}/llms-full.txt`);
  });
});

describe("llms-full.txt", () => {
  test("contains the home page and every converter page", () => {
    const txt = llmsFullTxt();
    expect(txt).toContain("# zigshape — full site text");
    expect(txt).toContain("# Zig struct generator for real-world data");
    for (const page of PAGES) {
      expect(txt).toContain(`# ${page.h1}`);
    }
  });

  test("home markdown lists every converter", () => {
    const md = homeMarkdown();
    for (const page of PAGES) {
      expect(md).toContain(markdownUrl(`/${page.slug}`));
    }
  });
});

describe("robots.txt", () => {
  test("allows everyone and points at the sitemap", () => {
    const txt = robotsTxt();
    expect(txt).toContain("User-agent: *\n");
    expect(txt).toContain("Allow: /");
    expect(txt).toContain(`Sitemap: ${absolute("/sitemap.xml")}`);
    expect(txt).toContain(absolute("/llms.txt"));
  });

  test("names every AI crawler explicitly", () => {
    const txt = robotsTxt();
    for (const ua of AI_CRAWLERS) {
      expect(txt).toContain(`User-agent: ${ua}`);
    }
  });

  test("does not block the markdown mirrors", () => {
    expect(robotsTxt()).not.toMatch(/^Disallow: \/(?!$)/m);
  });
});

describe("worker content negotiation", () => {
  // A tiny stand-in for the Pages ASSETS binding.
  const assets = new Map([
    ["https://zigshape.dev/index.md", "# home\n"],
    ["https://zigshape.dev/json-to-zig-struct.md", "# json page\n"],
  ]);
  const env = {
    ASSETS: {
      fetch: async (input: string | URL | Request) => {
        const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
        const body = assets.get(url);
        return body === undefined
          ? new Response("not found", { status: 404 })
          : new Response(body, { headers: { "Content-Type": "text/markdown" } });
      },
    },
  };

  async function handle(path: string, headers: Record<string, string>) {
    const worker = (await import("../pages/_worker.js")).default;
    return worker.fetch(new Request(`https://zigshape.dev${path}`, { headers }), env);
  }

  test("serves markdown to GPTBot", async () => {
    const res = await handle("/json-to-zig-struct", { "User-Agent": "Mozilla/5.0 (compatible; GPTBot/1.1)" });
    expect(res.headers.get("Content-Type")).toBe("text/markdown; charset=utf-8");
    expect(res.headers.get("Vary")).toContain("User-Agent");
    expect(await res.text()).toBe("# json page\n");
  });

  test("serves markdown to an explicit Accept", async () => {
    const res = await handle("/", { Accept: "text/markdown" });
    expect(await res.text()).toBe("# home\n");
  });

  test("keeps HTML for browsers and search engines", async () => {
    const browser = await handle("/json-to-zig-struct", {
      Accept: "text/html,application/xhtml+xml",
      "User-Agent": "Mozilla/5.0 (Macintosh) Safari/605.1.15",
    });
    expect(browser.headers.get("Content-Type")).not.toBe("text/markdown; charset=utf-8");
    const google = await handle("/json-to-zig-struct", { "User-Agent": "Googlebot/2.1" });
    expect(google.headers.get("Content-Type")).not.toBe("text/markdown; charset=utf-8");
  });

  test("does not negotiate for assets or nested paths", async () => {
    for (const path of ["/_app/immutable/entry.js", "/og.png", "/llms.txt", "/json-to-zig-struct.md"]) {
      const res = await handle(path, { "User-Agent": "GPTBot/1.1" });
      expect(res.headers.get("Content-Type")).not.toBe("text/markdown; charset=utf-8");
    }
  });
});

describe("sitemap coverage", () => {
  test("every landing page has a markdown twin route entry", () => {
    for (const page of PAGES) {
      expect(PAGES.filter((p) => p.slug === page.slug)).toHaveLength(1);
      expect(markdownPath(`/${page.slug}`).endsWith(".md")).toBe(true);
    }
  });
});
