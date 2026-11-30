// Copies Pages-only files into the static build output.
//
// `vite build` writes apps/web/build; Cloudflare Pages expects request-time
// code as `_worker.js` in that same directory (advanced mode) and reads
// `_headers` from it as well.  Keeping the sources outside the SvelteKit
// source tree means they never get bundled into the client JS, and the build
// can't accidentally ship a stale copy.

import { copyFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const out = join(root, "build");

if (!existsSync(out)) {
  console.error(`[postbuild] missing ${out} — run vite build first`);
  process.exit(1);
}

const copies = [
  ["pages/_worker.js", "_worker.js"],
];

for (const [from, to] of copies) {
  const target = join(out, to);
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(join(root, from), target);
  console.log(`[postbuild] ${from} → build/${to}`);
}

// The Markdown mirrors are the whole point of the worker; fail loudly if a
// route failed to prerender instead of shipping a site that answers bots
// with a 404.
const expected = ["llms.txt", "llms-full.txt", "index.md"];
const missing = expected.filter((file) => !existsSync(join(out, file)));
if (missing.length > 0) {
  console.error(`[postbuild] missing prerendered files: ${missing.join(", ")}`);
  process.exit(1);
}

const pageMarkdown = readdirSync(out).filter((file) => file.endsWith(".md"));
console.log(`[postbuild] ${pageMarkdown.length} Markdown file(s) in build/`);
