import { llmsFullTxt } from "$lib/markdown";

export const prerender = true;

// Every page in one file, for a crawler that would rather take one request
// than eleven.  Still generated from pages.ts, so it can't go stale.
export function GET() {
  return new Response(llmsFullTxt(), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
