import Link from "next/link";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { canonical } from "@/lib/paths";
import { snapshot } from "@/lib/repos";
export const metadata = { title: "GitHub", alternates: { canonical: canonical("/github") } };
export default function Github() {
  const sources = projects.filter((p) => p.githubUrl);
  const stats = sources.flatMap((p) => snapshot(p.githubUrl) ?? []);
  const languages = stats.flatMap((r) => (r.language ? [r.language] : []));
  return (
    <div className="wrap section">
      <div className="page-heading">
        <p className="eyebrow">DEVELOPER / PUBLIC CODE</p>
        <h1>
          GitHub<em>.</em>
        </h1>
        <div className="page-heading-footer">
          <p>
            {stats.length
              ? "Snapshot from " + stats[0].checked.slice(0, 10) + ". Counts may have changed."
              : "Repository statistics are unavailable."}{" "}
            View contribution history on GitHub.
          </p>
          <a className="living-link" href={profile.github}>
            @pooyabrz ↗
          </a>
        </div>
      </div>
      {languages.length > 0 && (
        <section className="living-card">
          <h2>Projects by primary language</h2>
          {[...new Set(languages)].map((l) => (
            <p key={l}>
              {l} · {languages.filter((x) => x === l).length} repositories{" "}
              <meter max={languages.length} value={languages.filter((x) => x === l).length} />
            </p>
          ))}
        </section>
      )}
      <div className="living-grid">
        {sources.map((p) => {
          const s = snapshot(p.githubUrl);
          return (
            <article className="living-card" key={p.slug}>
              <small>{p.status}</small>
              <h2>{p.title}</h2>
              <p>{p.summary}</p>
              {s && (
                <p>
                  ★ {s.stars} stars · {s.forks} forks
                  <br />
                  Last push {s.updated.slice(0, 10)}
                </p>
              )}
              <a href={p.githubUrl}>Code ↗</a>
              <Link href={"/work/" + p.slug}>Case study →</Link>
            </article>
          );
        })}
      </div>
    </div>
  );
}
