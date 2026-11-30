import { llmsTxt } from "$lib/markdown";

export const prerender = true;

// https://llmstxt.org — the entry point for an agent that wants the site
// without running the JavaScript playground.
export function GET() {
  return new Response(llmsTxt(), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
