import data from "../content/repos.json" with { type: "json" };
type Repo = {
  url: string;
  stars: number;
  forks: number;
  language: string | null;
  updated: string;
  checked: string;
};
export function validRepo(r: unknown): r is Repo {
  if (!r || typeof r !== "object") return false;
  const repo = r as Repo;
  return (
    typeof repo.url === "string" &&
    /^https:\/\/github.com\/pooyabrz\/[\w.-]+$/i.test(repo.url) &&
    [repo.updated, repo.checked].every((x) => typeof x === "string" && Number.isFinite(Date.parse(x))) &&
    [repo.stars, repo.forks].every((x) => Number.isSafeInteger(x) && x >= 0) &&
    (repo.language === null || typeof repo.language === "string")
  );
}
export const repos: Repo[] = Array.isArray(data) ? (data as unknown[]).filter(validRepo) : [];
export function snapshot(url?: string) {
  return repos.find((r) => r.url.toLowerCase() === url?.toLowerCase());
}
