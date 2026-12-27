import Link from "next/link";
import { education, experience, research } from "@/content/profile";
import { projects } from "@/content/projects";
import { asset, canonical } from "@/lib/paths";
export const metadata = { title: "Research", alternates: { canonical: canonical("/research") } };
export default function Research() {
  return (
    <div className="wrap section">
      <div className="page-heading">
        <p className="eyebrow">RESEARCH / ACADEMIC PROFILE</p>
        <h1>
          Research<em>.</em>
        </h1>
        <div className="page-heading-footer">
          <p>
            How can models learn with limited communication, interpret student progress and help inspect
            infrastructure?
          </p>
          <a href={asset("CV.pdf")} className="living-link">
            Academic CV ↗
          </a>
        </div>
      </div>
      <h2>Manuscript, thesis & applied work</h2>
      <div className="living-grid">
        {research.map((r, i) => (
          <article className="living-card" key={r.title}>
            <small>{r.eyebrow}</small>
            <h3>{r.title}</h3>
            <p>{r.body}</p>
            {i === 1 ? (
              <>
                <strong>Related teaching demos</strong>
                <p>These simplified models illustrate the ideas separately from the thesis experiments.</p>
                <Link href="/lab/knowledge-tracing">Bayesian tracing →</Link>
                <Link href="/lab/attention">Attention →</Link>
              </>
            ) : i === 2 ? (
              <Link href="/about#experience-1">Research assistantship →</Link>
            ) : (
              <a href={asset("CV.pdf")}>View CV ↗</a>
            )}
          </article>
        ))}
      </div>
      <h2>Research projects</h2>
      <div className="living-grid">
        {projects
          .filter((p) => p.categories.includes("Research"))
          .map((p) => (
            <article className="living-card" key={p.slug}>
              <small>{p.status}</small>
              <h3>{p.title}</h3>
              <p>{p.approach}</p>
              <p>{p.limitation}</p>
              <Link href={"/work/" + p.slug}>Inspect evidence →</Link>
            </article>
          ))}
      </div>
      <h2>Education & teaching</h2>
      <div className="living-grid">
        {education.map((e) => (
          <article key={e.degree} className="living-card">
            <small>{e.period}</small>
            <h3>{e.degree}</h3>
            {e.institution}
            <p>{e.detail}</p>
          </article>
        ))}
        {experience
          .filter((e) => e.position.includes("Teaching"))
          .map((e) => (
            <article key={e.position} className="living-card">
              <small>{e.period}</small>
              <h3>{e.position}</h3>
              {e.organization}
              <p>{e.details}</p>
            </article>
          ))}
      </div>
    </div>
  );
}
