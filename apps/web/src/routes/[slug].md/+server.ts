import { PAGE_BY_SLUG, PAGES } from "$lib/pages";
import { pageMarkdown } from "$lib/markdown";
import type { EntryGenerator, RequestHandler } from "./$types";

export const prerender = true;

// One Markdown twin per landing page: /json-to-zig-struct.md and friends.
// `entries` keeps them in lockstep with pages.ts, exactly like the sitemap.
export const entries: EntryGenerator = () => PAGES.map((p) => ({ slug: p.slug }));

export const GET: RequestHandler = ({ params }) => {
  const page = PAGE_BY_SLUG.get(params.slug);
  if (!page) return new Response("Not found\n", { status: 404, headers: { "Content-Type": "text/plain" } });
  return new Response(pageMarkdown(page), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
};
