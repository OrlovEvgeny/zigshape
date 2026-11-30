import { PAGES } from "$lib/pages";
import { absolute, SITE_UPDATED } from "$lib/seo";

export const prerender = true;

// Built from pages.ts so a new landing page can't be left out.  lastmod is the
// content date from seo.ts, not the build date: a redeploy that changes no copy
// must not look like a content change to a crawler.
export function GET() {
  const urls = [
    { path: "/", priority: "1.0" },
    ...PAGES.map((p) => ({ path: `/${p.slug}`, priority: "0.8" })),
  ];
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map(
      (u) =>
        `  <url><loc>${absolute(u.path)}</loc><lastmod>${SITE_UPDATED}</lastmod><priority>${u.priority}</priority></url>`,
    ),
    "</urlset>",
    "",
  ].join("\n");
  return new Response(body, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
