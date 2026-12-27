"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { projects, type Project } from "@/content/projects";
import { experience } from "@/content/profile";
const flows = {
  forecast: ["M5 sample", "LightGBM", "Forecast intervals"],
  water: ["Pressure readings", "Hydraulic simulation", "Area rankings"],
  facade: ["Façade model", "State machine", "Simulation"],
  chat: ["Client", "Matrix server", "Storage"],
  document: ["Documents", "Retrieval", "Cited answers"],
  sampling: ["Synthetic network", "Site selection", "Dashboard"],
  grid: ["Grid state", "Q-learning", "Policy"],
  audio: ["Audio", "Transcription", "Summary"],
  puzzle: ["React UI", "Express API", "Scores"],
  space: ["Player input", "Game loop", "Qt display"],
};
export function Workflow({ project: p }: { project: Project }) {
  const [active, select] = useState(0);
  return (
    <div className="living-card">
      <small>ILLUSTRATIVE WORKFLOW</small>
      <div className="workflow">
        {flows[p.art].map((name, i) => (
          <button key={name} aria-pressed={i === active} onClick={() => select(i)}>
            {name}
          </button>
        ))}
      </div>
      <p aria-live="polite">{[p.problem, p.implementation, p.result][active]}</p>
      <small>{p.limitation}</small>
    </div>
  );
}
const groups = ["Professional", "Research", "Academic", "Academic", "Professional"];
export function Timeline() {
  const [filter, set] = useState("All");
  useEffect(() => {
    const reset = () => set("All");
    window.addEventListener("hashchange", reset);
    return () => window.removeEventListener("hashchange", reset);
  }, []);
  return (
    <>
      <div className="living-actions">
        {["All", ...new Set(groups)].map((x) => (
          <button key={x} aria-pressed={filter === x} onClick={() => set(x)}>
            {x}
          </button>
        ))}
      </div>
      <div className="about-timeline">
        {experience.map((x, i) => (
          <div
            hidden={filter !== "All" && filter !== groups[i]}
            id={`experience-${i}`}
            className="about-timeline-item"
            key={i}
          >
            <span>{x.period}</span>
            <div>
              <h3>{x.position}</h3>
              <strong>{x.organization}</strong>
              <p>{x.details}</p>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
const clusters = {
  "AI / ML": ["LightGBM", "Whisper", "Ollama", "DeepSeek"],
  "Software engineering": ["React", "Node.js", "Express", "Qt 6"],
  Algorithms: ["BM25", "Q-learning", "PPO", "Bayesian planning"],
  Systems: ["Matrix", "Docker", "PostgreSQL", "Tailscale"],
  "Data & research": ["Python", "Matplotlib", "EPANET", "WNTR", "Streamlit"],
};
export function Skills() {
  const [category, set] = useState<keyof typeof clusters>("AI / ML"),
    [skill, choose] = useState("LightGBM"),
    [angle, rotate] = useState(0),
    [zoom, scale] = useState(1);
  const stack = clusters[category];
  return (
    <details className="living-card">
      <summary>Explore the skill constellation</summary>
      <div className="living-actions">
        {(Object.keys(clusters) as (keyof typeof clusters)[]).map((k) => (
          <button
            key={k}
            aria-pressed={category === k}
            onClick={() => {
              set(k);
              choose(clusters[k][0]);
            }}
          >
            {k}
          </button>
        ))}
      </div>
      <div className="skill-map">
        <div className="skill-orbit" style={{ scale: zoom }}>
          <strong>{skill}</strong>
          {stack.map((t, i) => {
            const a = (i * 2 * Math.PI) / stack.length + angle;
            return (
              <button
                key={t}
                style={{ left: 50 + 36 * Math.cos(a) + "%", top: 50 + 36 * Math.sin(a) + "%" }}
                onClick={() => choose(t)}
                aria-pressed={skill === t}
              >
                {t}
              </button>
            );
          })}
        </div>
        <div>
          <div className="living-actions">
            <button onClick={() => rotate(angle + 0.5)}>Rotate</button>
            <button onClick={() => scale(Math.min(1.1, zoom + 0.1))}>Zoom in</button>
            <button onClick={() => scale(Math.max(0.8, zoom - 0.1))}>Zoom out</button>
            <button
              onClick={() => {
                rotate(0);
                scale(1);
                set("AI / ML");
                choose("LightGBM");
              }}
            >
              Reset
            </button>
          </div>
          <h3>{skill} in practice</h3>
          {projects
            .filter((p) => p.technologies.includes(skill))
            .map((p) => (
              <p key={p.slug}>
                <Link href={"/work/" + p.slug}>{p.title} ↗</Link>
                {p.summary}
              </p>
            ))}
        </div>
      </div>
    </details>
  );
}
