import { existsSync, readFileSync, readdirSync } from "node:fs";
import assert from "node:assert/strict";
import { join } from "node:path";
const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
const files = readdirSync("out", { recursive: true }).filter(
  (name) => name.endsWith("index.html") && !name.startsWith("classic"),
);
for (const page of files) {
  const html = readFileSync(join("out", page), "utf8");
  for (const [, url] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
    const path = url.split(/[?#]/)[0];
    assert(path.startsWith(base + "/"), page + " has a URL outside the configured base path " + url);
    const local = join("out", decodeURIComponent(path.slice(base.length)));
    assert(
      existsSync(path.endsWith("/") ? join(local, "index.html") : local),
      page + " has a broken link " + url,
    );
  }
}
for (const path of ["classic/fa.html", "CV.pdf", "profile.jpg", "404.html", "sitemap.xml", "robots.txt"])
  assert(existsSync("out/" + path), path);
console.log("Checked internal links and assets on " + files.length + " pages at " + base + "/");
