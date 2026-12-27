import { writeFile } from "node:fs/promises";
import { validRepo } from "../src/lib/repos.ts";
try {
  const response = await fetch("https://api.github.com/users/pooyabrz/repos?per_page=100&sort=pushed", {
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw Error(String(response.status));
  const checked = new Date().toISOString();
  const rows = (await response.json())
    .filter((r) => r.private === false)
    .map((r) => ({
      url: r.html_url,
      stars: r.stargazers_count,
      forks: r.forks_count,
      language: r.language,
      updated: r.pushed_at,
      checked,
    }));
  if (!rows.length || !rows.every(validRepo)) throw Error("Invalid snapshot");
  await writeFile("src/content/repos.json", JSON.stringify(rows, null, 2) + "\n");
} catch (error) {
  console.warn("Keeping previous public snapshot.", error.message);
}
