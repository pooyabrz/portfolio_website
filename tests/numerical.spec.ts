import { test, expect } from "@playwright/test";
import { simulate, initial, qUpdate, demos, type Params } from "../src/lib/experiments";
import { original, compute, train } from "../src/lib/network";
import { validRepo } from "../src/lib/repos";
import { experiments } from "../src/content/experiments";
import { projects } from "../src/content/projects";
function run(slug: string, p: Params = {}) {
  return simulate(slug, { ...initial(slug), ...p });
}
function last(slug: string, p?: Params) {
  return run(slug, p).at(-1)!;
}
test("content, snapshot and bounded deterministic defaults", () => {
  expect(new Set(projects.map((p) => p.slug)).size).toBe(projects.length);
  expect(experiments.slice(1).map((x) => x[0])).toEqual(Object.keys(demos));
  for (const slug in demos) {
    expect(run(slug)).toEqual(run(slug));
    expect(run(slug).length).toBeLessThan(200);
  }
  const valid = {
    url: "https://github.com/pooyabrz/foo",
    stars: 0,
    forks: 5,
    checked: "2025-01-01",
    updated: "2025-01-01",
    language: null,
  };
  expect(validRepo(valid)).toBe(true);
  for (const row of [
    null,
    {},
    { ...valid, stars: -1 },
    { ...valid, url: "javascript:alert(0)" },
    { ...valid, checked: "invalid" },
  ])
    expect(validRepo(row)).toBe(false);
});
test("forward reference and gradient step", () => {
  const inputs: [number, number] = [0.75, -0.25],
    before = compute(inputs, original).output;
  expect(before).toBeCloseTo(0.551614367177, 10);
  for (const target of [0, 1])
    expect(Math.abs(compute(inputs, train(inputs, original, target, 0.5)).output - target)).toBeLessThan(
      Math.abs(before - target),
    );
});
test("weighted search, no path and Q-learning", () => {
  for (const Method of ["Dijkstra", "A*"])
    expect(last("pathfinding", { Method, Goal: "2", Walls: "", Heavy: "1" }).summary).toContain("Cost 4");
  expect(last("pathfinding", { Walls: "1 6" }).summary).toMatch(/No path/);
  expect(qUpdate(2, 1, 4, 0.5, 0.9)).toBeCloseTo(3.3);
  expect(last("gridworld").grid?.[15]).toBe("G");
});
test("optimizer steps, softmax, clustering, FFT reference", () => {
  expect(run("optimization")[1].points?.[1][0]).toBeCloseTo(3.2);
  expect(run("optimization", { Method: "Adam" })[1].points?.[1][0]).toBeCloseTo(3.9);
  const a = last("attention").values!;
  for (let i = 0; i < 4; i++) {
    expect(a.slice(i * 4, i * 4 + 4).reduce((s, x) => s + x)).toBeCloseTo(1);
    expect(a.slice(i * 4 + i + 1, i * 4 + 4).every((x) => x === 0)).toBe(true);
  }
  expect(last("clustering").summary).toContain("Inertia 8");
  expect(() => run("clustering", { Points: "0 1", K: "2" })).toThrow();
  expect(last("signals").values?.[8]).toBeCloseTo(1);
  expect(() => run("signals", { "Frequency (Hz)": "33" })).toThrow();
});
test("similarity, posterior and recommendation", () => {
  expect(last("embeddings").labels?.[0]).toBe("star");
  const probs = last("knowledge-tracing").series!;
  expect(probs[1]).toBeCloseTo((0.18 / 0.34) * 0.85 + 0.15);
  expect(probs.every((x) => x >= 0 && x <= 1)).toBe(true);
  expect(last("recommendation").labels).toEqual(["E", "C"]);
  expect(last("recommendation", { Ratings: "0 0 0 0 0" }).values).toEqual([]);
});
test("scheduling, sorting and graph distances", () => {
  expect(last("scheduling").summary).toContain("P2 4/7/4");
  expect(last("scheduling", { Method: "Round robin" }).grid?.slice(0, 6)).toEqual([
    "P1",
    "P1",
    "P2",
    "P2",
    "P3",
    "P3",
  ]);
  for (const Method of ["Selection", "Bubble"])
    expect(last("sorting", { Order: "Reversed", Length: "3", Method }).values).toEqual([1, 2, 3]);
  expect(last("graphs").values).toEqual([0, 2, 1, 4, 6]);
  expect(last("graphs", { Edges: "0 1 1" }).summary).toContain("Disconnected");
  expect(() => run("graphs", { Edges: "0 1 -1" })).toThrow();
});
test("allocation and threshold pixel fixtures", () => {
  expect(last("portfolio", { Aversion: "0" }).values).toEqual([0, 100]);
  expect(last("portfolio").values?.reduce((x, y) => x + y)).toBe(100);
  expect(last("vision").values?.[0]).toBe(12);
  expect(last("vision", { Filter: "Threshold" }).values?.slice(0, 6)).toEqual([0, 0, 0, 0, 255, 255]);
});
