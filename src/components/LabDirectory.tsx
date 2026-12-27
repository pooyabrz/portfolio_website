"use client";
import Link from "next/link";
import { useState } from "react";
import { experiments } from "@/content/experiments";
export function LabDirectory() {
  const [query, search] = useState(""),
    [category, filter] = useState("All");
  const matches = experiments.filter(
    (row) =>
      (category === "All" || row[2] === category) &&
      row.join(" ").toLowerCase().includes(query.toLowerCase().trim()),
  );
  return (
    <section id="experiments">
      <h2 className="section-title">
        Explore <em>experiments.</em>
      </h2>
      <div className="living-inputs">
        <label>
          Search experiments
          <input
            type="search"
            placeholder="Try attention or sorting"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        <label>
          Category
          <select value={category} onChange={(e) => filter(e.target.value)}>
            {["All", ...new Set(experiments.map((x) => x[2]))].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
      </div>
      <p role="status">{matches.length} experiments</p>
      <div className="living-grid">
        {matches.map(([slug, name, type, desc]) => (
          <article className="living-card" key={slug}>
            <small>{type}</small>
            <h3>
              <Link prefetch={false} href={"/lab/" + slug}>
                {name} ↗
              </Link>
            </h3>
            <p>{desc}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
