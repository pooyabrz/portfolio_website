import { snapshot } from "@/lib/repos";
import { ProjectLink } from "./ProjectLink";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/content/projects";
import { ProjectArt } from "./ProjectArt";

export function ProjectCard({ project, index = 0 }: { project: Project; index?: number }) {
  const repo = snapshot(project.githubUrl);
  return (
    <article
      data-project={project.slug}
      className={`project-card ${index % 3 === 1 ? "project-card--offset" : ""}`}
    >
      <div className="project-frame">
        <ProjectArt project={project} />
        <ProjectLink slug={project.slug} label={`Read ${project.title} case study`}>
          <span className="project-open" aria-hidden="true">
            <ArrowUpRight size={24} />
          </span>
        </ProjectLink>
      </div>
      <div className="project-caption">
        <div>
          <div className="project-meta">
            <span>{project.kicker}</span>
            <span>{project.year ?? "ARCHIVE"}</span>
          </div>
          <h3 style={{ viewTransitionName: "title-" + project.slug }}>
            <ProjectLink slug={project.slug}>{project.title}</ProjectLink>
          </h3>
          <p>{project.summary}</p>
          <div className="tag-list">
            {project.technologies.slice(0, 3).map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
        </div>
        <ArrowUpRight className="caption-arrow" size={24} aria-hidden="true" />
      </div>
      <details>
        <summary>Quick look · {project.status}</summary>
        <p>{project.approach}</p>
        {repo && (
          <small>
            ★ {repo.stars} stars · {repo.forks} forks · {repo.checked.slice(0, 10)}
          </small>
        )}
      </details>
    </article>
  );
}
