import { homeMarkdown } from "$lib/markdown";

export const prerender = true;

// Markdown twin of "/", served to AI crawlers by the Pages Function and
// linked as <link rel="alternate" type="text/markdown"> from the home page.
export function GET() {
  return new Response(homeMarkdown(), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
