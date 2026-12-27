// Small, deterministic teaching fixtures. Each frame is a complete snapshot.
export type Frame = {
  summary: string;
  values?: number[];
  labels?: string[];
  grid?: string[];
  size?: number;
  points?: number[][];
  series?: number[];
};
export type Params = Record<string, string>;
type Field = string | readonly string[] | [number, number, number, number];
type Demo = { note: string; fields: Record<string, Field>; run: (p: Params) => Frame[] };
const seed: [number, number, number, number] = [17, 1, 9999, 1];
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
function random(seed: number) {
  let state = seed;
  return () => (state = (state * 16807) % 2147483647) / 2147483647;
}
function check(ok: boolean, msg: string): asserts ok {
  if (!ok) throw new Error(msg);
}
const fmt = (n: number) => Number(n.toFixed(3));
const sum = (a: number[]) => a.reduce((s, x) => s + x, 0);
function rows(input: string, width: number) {
  const data = input.split(";").map((row) => row.trim().split(/\s+/).map(Number));
  check(
    data.length <= 30 &&
      data.every((r) => r.length === width && r.every((x) => Number.isFinite(x) && Math.abs(x) <= 100)),
    "Use up to 30 rows of " + width + " numbers between −100 and 100, separated by semicolons.",
  );
  return data;
}
function dot(a: number[], b: number[]) {
  return sum(a.map((x, i) => x * b[i]));
}
function distance(a: number[], b: number[]) {
  return Math.hypot(...a.map((x, i) => x - b[i]));
}
function similarity(a: number[], b: number[], metric: string) {
  return metric === "Cosine"
    ? dot(a, b) / (Math.hypot(...a) * Math.hypot(...b) || 1)
    : 1 / (1 + distance(a, b));
}
const metrics = ["Cosine", "Inverse distance"];
function neighbors(i: number, n: number) {
  return [i - n, i + 1, i + n, i - 1].map((j, k) =>
    j < 0 || j >= n * n || (k === 1 && i % n === n - 1) || (k === 3 && i % n === 0) ? -1 : j,
  );
}
export function search(p: Params): Frame[] {
  const n = +p.Size,
    start = +p.Start,
    end = +p.Goal;
  check(p.Start.trim() !== "" && p.Goal.trim() !== "", "Enter a start and goal.");
  const cells = (s: string) => (s.trim() ? s.trim().split(/\s+/).map(Number) : []);
  const walls = cells(p.Walls),
    heavy = cells(p.Heavy);
  check(
    [start, end, ...walls, ...heavy].every((i) => Number.isInteger(i) && i >= 0 && i < n * n),
    "Cell numbers must be between 0 and " + (n * n - 1),
  );
  check(
    !walls.includes(start) && !walls.includes(end) && start !== end,
    "Choose distinct open start and goal cells.",
  );
  const dist = range(n * n).map(() => Infinity),
    parent: number[] = [],
    seen = new Set<number>(),
    queue = [start],
    frames: Frame[] = [];
  const h = (i: number) =>
    p.Method === "A*" && p.Heuristic === "Manhattan"
      ? Math.abs((i % n) - (end % n)) + Math.abs(Math.floor(i / n) - Math.floor(end / n))
      : 0;
  const weighted = ["A*", "Dijkstra"].includes(p.Method);
  const board = (path: number[]) =>
    range(n * n).map((i) =>
      i === start
        ? "S"
        : i === end
          ? "G"
          : walls.includes(i)
            ? "■"
            : path.includes(i)
              ? "★"
              : seen.has(i)
                ? "·"
                : heavy.includes(i)
                  ? "×5"
                  : String(i),
    );
  dist[start] = 0;
  while (queue.length) {
    if (weighted) queue.sort((a, b) => dist[a] + h(a) - dist[b] - h(b));
    const i = (p.Method === "DFS" ? queue.pop() : queue.shift())!;
    seen.add(i);
    const path: number[] = [];
    if (i === end) {
      for (let j = end; j !== undefined; j = parent[j]) path.push(j);
    }
    frames.push({
      grid: board(path),
      size: n,
      summary:
        seen.size +
        " visited" +
        (path.length ? " · Cost " + dist[i] + " · Route " + path.reverse().join(" → ") : ""),
    });
    if (i === end) return frames;
    for (const j of neighbors(i, n)) {
      if (j < 0 || seen.has(j) || walls.includes(j)) continue;
      const cost = dist[i] + (heavy.includes(j) ? 5 : 1);
      if (weighted ? cost < dist[j] : dist[j] === Infinity) {
        dist[j] = cost;
        parent[j] = i;
        if (!queue.includes(j)) queue.push(j);
      }
    }
  }
  return [...frames, { grid: board([]), size: n, summary: "No path to the goal." }];
}
export function qUpdate(q: number, reward: number, next: number, alpha: number, gamma: number) {
  return q + alpha * (reward + gamma * next - q);
}
export const demos: Record<string, Demo> = {
  pathfinding: {
    note: "Cells start at zero. Tap a cell to toggle a wall or enter space-separated walls and heavy cells (cost 5). Dots mark visits, stars mark the route. BFS minimizes steps, DFS explores depth first. Dijkstra and A* minimize cost.",
    fields: {
      Method: ["A*", "BFS", "DFS", "Dijkstra"],
      Size: [6, 3, 9, 1],
      Start: "0",
      Goal: "29",
      Walls: "2 8 14 16 22 28",
      Heavy: "12 18 19",
      Heuristic: ["Manhattan", "Zero"],
    },
    run: search,
  },
  gridworld: {
    note: "Each frame ends a 4×4 episode after reaching the goal or taking 80 actions. Arrows show the greedy policy. The line shows total reward per episode. Invalid moves cost a step.",
    fields: {
      Seed: seed,
      Epsilon: [0.25, 0, 1, 0.05],
      Alpha: [0.5, 0.05, 1, 0.05],
      Gamma: [0.9, 0, 1, 0.05],
      Reward: [10, 1, 30, 1],
      Obstacle: [6, 1, 14, 1],
      Episodes: [40, 2, 150, 1],
    },
    run: (p) => {
      const rand = random(+p.Seed),
        q = range(16).map(() => [0, 0, 0, 0]),
        best = (i: number) => q[i].indexOf(Math.max(...q[i])),
        series: number[] = [];
      return range(+p.Episodes).map(() => {
        let i = 0,
          total = 0,
          steps = 0;
        while (i !== 15 && steps < 80) {
          const a = rand() < +p.Epsilon ? Math.floor(rand() * 4) : best(i),
            j = neighbors(i, 4)[a],
            next = j < 0 || j === +p.Obstacle ? i : j,
            r = next === 15 ? +p.Reward : -1;
          q[i][a] = qUpdate(q[i][a], r, Math.max(...q[next]), +p.Alpha, +p.Gamma);
          total += r;
          i = next;
          steps++;
        }
        series.push(total);
        return {
          series: [...series],
          size: 4,
          grid: range(16).map((i) => (i === 15 ? "G" : i === +p.Obstacle ? "■" : "↑→↓←"[best(i)])),
          summary: (i === 15 ? "Reached goal" : "Step limit") + " · " + steps + " moves · Reward " + total,
        };
      });
    },
  },
  optimization: {
    note: "Minimize x² + c·y², where c is 1 for a bowl and 6 for a valley. The path plots x and y. The line tracks loss. Adam uses bias correction and ε = 10⁻⁸.",
    fields: {
      Method: ["Gradient", "Momentum", "Adam"],
      Surface: ["Bowl", "Valley"],
      X: [4, -8, 8, 0.5],
      Y: [-3, -8, 8, 0.5],
      Rate: [0.1, 0.01, 1, 0.01],
      Beta: [0.9, 0, 0.99, 0.01],
      Beta2: [0.999, 0, 0.999, 0.001],
      Steps: [30, 1, 100, 1],
    },
    run: (p) => {
      const m = [0, 0],
        v = [0, 0],
        c = p.Surface === "Bowl" ? 1 : 6,
        b = +p.Beta,
        d = +p.Beta2,
        series: number[] = [],
        points: number[][] = [],
        frames: Frame[] = [];
      let pos = [+p.X, +p.Y];
      for (let t = 1; t <= +p.Steps + 1; t++) {
        const [x, y] = pos,
          loss = x * x + c * y * y;
        series.push(loss);
        points.push(pos);
        frames.push({
          points: [...points],
          series: [...series],
          summary:
            (loss > 1e7 ? "Diverged · " : "") + "x " + fmt(x) + " · y " + fmt(y) + " · Loss " + fmt(loss),
        });
        if (loss > 1e7) break;
        pos = [2 * x, 2 * c * y].map((g, i) => {
          m[i] = b * m[i] + (p.Method === "Adam" ? 1 - b : 1) * g;
          v[i] = d * v[i] + (1 - d) * g * g;
          return (
            pos[i] -
            Number(p.Rate) *
              (p.Method === "Gradient"
                ? g
                : p.Method === "Momentum"
                  ? m[i]
                  : m[i] / (1 - b ** t) / (Math.sqrt(v[i] / (1 - d ** t)) + 1e-8))
          );
        });
      }
      return frames;
    },
  },
  attention: {
    note: "Rows are queries and columns are keys in token order. Each head uses synthetic vectors. Softmax normalizes scaled dot products within each row. Causal masking hides later tokens.",
    fields: {
      Tokens: "we learn by doing",
      Head: ["Identity", "Swapped keys"],
      Mask: ["Causal", "None"],
      Scale: [1, 0.1, 4, 0.1],
    },
    run: (p) => {
      const labels = p.Tokens.trim().split(/\s+/);
      check(
        labels.length >= 2 && labels.length <= 8 && labels.every((t) => t.length <= 12),
        "Use 2–8 short words.",
      );
      const vectors = labels.map((w, i) => [Math.cos(i), Math.sin(w.length)]);
      const values = vectors.flatMap((q, i) => {
        const row = vectors.map((k, j) =>
          p.Mask === "Causal" && j > i
            ? 0
            : Math.exp((dot(q, p.Head === "Identity" ? k : [k[1], k[0]]) * Number(p.Scale)) / Math.SQRT2),
        );
        return row.map((x) => x / sum(row));
      });
      return [
        {
          summary: "Token order · " + labels.join(" → "),
          size: labels.length,
          grid: values.map((x) => x.toFixed(2)),
          values,
        },
      ];
    },
  },
  clustering: {
    note: "Enter x y pairs separated by semicolons. Each step assigns points to the nearest centre and updates the means. Rings mark centres. Empty clusters retain their previous centre.",
    fields: { Points: "1 2; 2 1; 2 3; 8 6; 9 8; 8 9", K: [2, 1, 6, 1], Seed: seed },
    run: (p) => {
      const data = rows(p.Points, 2),
        k = +p.K,
        rand = random(+p.Seed),
        pool = [...data];
      check(k <= pool.length, "K cannot exceed the number of points.");
      let centres = range(k).map(() => pool.splice(Math.floor(rand() * pool.length), 1)[0]);
      const frames: Frame[] = [];
      for (let t = 0; t < 30; t++) {
        const groups = data.map((pt) => {
          const ds = centres.map((c) => distance(c, pt));
          return ds.indexOf(Math.min(...ds));
        });
        const loss = sum(data.map((pt, i) => distance(pt, centres[groups[i]]) ** 2));
        frames.push({
          points: [...data.map((pt, i) => [...pt, groups[i]]), ...centres],
          summary:
            "Inertia " +
            fmt(loss) +
            " · Groups " +
            groups.join(", ") +
            " · Centres " +
            centres.map((c) => c.map(fmt).join(", ")).join(" / "),
        });
        const next = centres.map((c, i) => {
          const members = data.filter((_, j) => groups[j] === i);
          return members.length ? [0, 1].map((j) => sum(members.map((m) => m[j])) / members.length) : c;
        });
        if (next.every((c, i) => distance(c, centres[i]) < 1e-8)) break;
        centres = next;
      }
      return frames;
    },
  },
  signals: {
    note: "64 samples with optional trailing moving average. The line shows amplitude over time. Bars show one-sided Fourier magnitudes in Hz using a direct DFT. Keep frequency below half the sampling rate.",
    fields: {
      "Frequency (Hz)": [8, 1, 60, 1],
      "Sampling (Hz)": [64, 32, 128, 16],
      Amplitude: [1, 0.1, 3, 0.1],
      Noise: [0, 0, 2, 0.1],
      Window: [1, 1, 8, 1],
      Seed: seed,
    },
    run: (p) => {
      const f = +p["Frequency (Hz)"],
        rate = +p["Sampling (Hz)"],
        rand = random(+p.Seed);
      check(f < rate / 2, "Increase sampling above twice the frequency.");
      const raw = range(64).map(
        (i) => +p.Amplitude * Math.sin((2 * Math.PI * f * i) / rate) + Number(p.Noise) * (rand() * 2 - 1),
      );
      const series = raw.map((_, i) => {
        const chunk = raw.slice(Math.max(0, i + 1 - Number(p.Window)), i + 1);
        return sum(chunk) / chunk.length;
      });
      const values = range(33).map(
        (k) =>
          (Math.hypot(
            ...[Math.cos, Math.sin].map((fn) =>
              sum(series.map((s, i) => s * fn((2 * Math.PI * i * k) / 64))),
            ),
          ) *
            (k === 0 || k === 32 ? 1 : 2)) /
          64,
      );
      const labels = values.map((_, i) => (i * rate) / 64 + " Hz");
      return [
        {
          series,
          values,
          labels,
          summary: "Peak bin " + labels[values.indexOf(Math.max(...values))] + " · " + 64 / rate + " s",
        },
      ];
    },
  },
  embeddings: {
    note: "Handmade three-dimensional vectors illustrate similarity only. The projection drops the third coordinate. Rankings use all three dimensions and inverse distance uses 1 / (1 + d).",
    fields: { Term: ["sun", "star", "moon", "river", "sea"], Metric: metrics },
    run: (p) => {
      const vectors: Record<string, number[]> = {
        sun: [1, 1, 1],
        star: [0.8, 1, 0.9],
        moon: [0.6, 0.8, 0.2],
        river: [-0.6, 0.3, 0.5],
        sea: [-0.9, 0.2, 0.6],
      };
      const list = Object.entries(vectors)
        .filter(([w]) => w !== p.Term)
        .map(([w, v]) => ({ w, s: similarity(vectors[p.Term], v, p.Metric) }))
        .sort((a, b) => b.s - a.s);
      return [
        {
          points: Object.values(vectors).map((v, i) => [v[0], v[1], i]),
          values: list.map((x) => x.s),
          labels: list.map((x) => x.w),
          summary: "Nearest · " + list[0].w + " / Point order · " + Object.keys(vectors).join(", "),
        },
      ];
    },
  },
  "knowledge-tracing": {
    note: "Single-skill Bayesian teaching example, separate from the thesis models. Enter 1 for correct or 0 for incorrect. Apply Bayes’ rule, then allow a learning transition without forgetting.",
    fields: {
      Skill: ["Algebra", "Geometry"],
      Answers: "10110111",
      Prior: [0.2, 0, 1, 0.05],
      Guess: [0.2, 0.05, 0.95, 0.05],
      Slip: [0.1, 0.05, 0.95, 0.05],
      Learn: [0.15, 0, 1, 0.05],
    },
    run: (p) => {
      check(/^[01]{1,40}$/.test(p.Answers), "Enter 1–40 binary answers.");
      let prob = +p.Prior;
      const series = [prob];
      return [...p.Answers].map((ch) => {
        const known = prob * (ch === "1" ? 1 - Number(p.Slip) : +p.Slip),
          unknown = (1 - prob) * (ch === "1" ? +p.Guess : 1 - Number(p.Guess));
        const post = known / (known + unknown);
        prob = post + (1 - post) * Number(p.Learn);
        series.push(prob);
        return {
          series: [...series],
          summary:
            p.Skill +
            " · " +
            (ch === "1" ? "Correct" : "Incorrect") +
            " · Mastery " +
            (prob * 100).toFixed(2) +
            "%",
        };
      });
    },
  },
  recommendation: {
    note: "Rows are users, columns are items A–E. Rate 1–5 or use zero for missing. Similarity uses co-rated items. Scores are similarity-weighted means of other ratings.",
    fields: {
      Ratings: "5 3 0 0 0; 4 3 5 2 0; 1 5 1 4 5; 5 2 4 1 3",
      User: [1, 1, 6, 1],
      Metric: metrics,
      Top: [2, 1, 5, 1],
    },
    run: (p) => {
      const matrix = rows(p.Ratings, 5),
        user = matrix[+p.User - 1];
      check(
        !!user && matrix.every((r) => r.every((x) => Number.isInteger(x) && x >= 0 && x <= 5)),
        "Choose an existing user and use integers from 0 to 5.",
      );
      const sims = matrix.map((r) => {
        const common = range(5).filter((i) => user[i] && r[i]);
        return common.length
          ? similarity(
              common.map((i) => user[i]),
              common.map((i) => r[i]),
              p.Metric,
            )
          : 0;
      });
      const list = range(5)
        .filter((i) => !user[i])
        .map((i) => ({
          name: "ABCDE"[i],
          score: sum(matrix.map((r, j) => r[i] * sims[j])) / sum(sims.filter((_, j) => matrix[j][i])),
        }))
        .filter((x) => Number.isFinite(x.score))
        .sort((a, b) => b.score - a.score)
        .slice(0, +p.Top);
      return [
        {
          summary: list.length
            ? "Recommended · " + list.map((x) => x.name).join(", ")
            : "Insufficient overlapping ratings or no unseen items.",
          values: list.map((x) => x.score),
          labels: list.map((x) => x.name),
        },
      ];
    },
  },
  scheduling: {
    note: "Enter arrival and burst times in ticks, one pair per process. FCFS and shortest-job-first are non-preemptive. Round robin cycles by quantum. The strip shows the CPU each tick, with a dash for idle.",
    fields: { Processes: "0 5; 1 3; 2 2", Method: ["FCFS", "SJF", "Round robin"], Quantum: [2, 1, 8, 1] },
    run: (p) => {
      const jobs = rows(p.Processes, 2).map(([at, len], id) => ({
        at,
        len,
        id,
        left: len,
        start: -1,
        finish: 0,
      }));
      check(
        jobs.length <= 8 &&
          jobs.every(
            (j) => [j.at, j.len].every((x) => Number.isInteger(x) && x >= 0 && x <= 12) && j.len > 0,
          ),
        "Use up to 8 jobs. Arrival 0–12, burst 1–12, whole ticks.",
      );
      let time = 0;
      const grid: string[] = [],
        queue: typeof jobs = [],
        frames: Frame[] = [];
      const admit = () => queue.push(...jobs.filter((j) => j.at === time));
      admit();
      while (jobs.some((j) => j.left)) {
        if (p.Method === "SJF") queue.sort((a, b) => a.len - b.len || a.at - b.at || a.id - b.id);
        const j = queue.shift();
        if (!j) {
          grid.push("–");
          time++;
          admit();
          continue;
        }
        if (j.start < 0) j.start = time;
        const count = p.Method === "Round robin" ? Math.min(+p.Quantum, j.left) : j.left;
        for (let i = 0; i < count; i++) {
          grid.push("P" + (j.id + 1));
          j.left--;
          time++;
          admit();
        }
        if (j.left) queue.push(j);
        else j.finish = time;
        frames.push({
          grid: [...grid],
          size: 8,
          summary:
            "Tick " +
            time +
            " · Wait / turnaround / response in ticks · " +
            jobs
              .map(
                (job) =>
                  "P" +
                  (job.id + 1) +
                  " " +
                  (job.finish
                    ? [job.finish - job.at - job.len, job.finish - job.at, job.start - job.at].join("/")
                    : "pending"),
              )
              .join(" · "),
        });
      }
      return frames;
    },
  },
  sorting: {
    note: "Bars show array values. Bubble sort exchanges adjacent inversions. Selection sort scans for each minimum. Each frame counts one comparison.",
    fields: {
      Method: ["Bubble", "Selection"],
      Order: ["Random", "Ordered", "Reversed"],
      Length: [10, 3, 18, 1],
      Seed: seed,
    },
    run: (p) => {
      const rand = random(+p.Seed),
        a = range(+p.Length).map((i) =>
          p.Order === "Random"
            ? 1 + Math.floor(rand() * 50)
            : p.Order === "Ordered"
              ? i + 1
              : Number(p.Length) - i,
        );
      let swaps = 0;
      const frames: Frame[] = [];
      function record() {
        frames.push({ values: [...a], summary: frames.length + " comparisons · " + swaps + " swaps" });
      }
      function swap(i: number, j: number) {
        [a[i], a[j]] = [a[j], a[i]];
        swaps++;
      }
      record();
      for (let i = 0; i < a.length - 1; i++) {
        let min = i;
        if (p.Method === "Bubble") {
          for (let j = 0; j < a.length - i - 1; j++) {
            if (a[j] > a[j + 1]) swap(j, j + 1);
            record();
          }
        } else
          for (let j = i + 1; j < a.length; j++) {
            if (a[j] < a[min]) min = j;
            if (j === a.length - 1 && i !== min) swap(i, min);
            record();
          }
      }
      return frames;
    },
  },
  graphs: {
    note: "Undirected graph with nodes numbered from zero. Enter source, destination and positive weight per edge. Dijkstra uses weights. BFS counts hops. Each frame settles a node from source zero.",
    fields: { Nodes: [5, 2, 8, 1], Edges: "0 1 3; 0 2 1; 2 1 1; 1 3 2; 3 4 2", Method: ["Dijkstra", "BFS"] },
    run: (p) => {
      const edges = rows(p.Edges, 3),
        n = +p.Nodes;
      check(
        edges.every(([i, j, w]) => [i, j].every((x) => Number.isInteger(x) && x >= 0 && x < n) && w > 0),
        "Use existing nodes and positive weights.",
      );
      const dist = range(n).map(() => Infinity),
        seen: number[] = [],
        frames: Frame[] = [],
        parent: number[] = [];
      dist[0] = 0;
      for (let t = 0; t < n; t++) {
        const u = range(n)
          .filter((i) => !seen.includes(i))
          .sort((i, j) => dist[i] - dist[j])[0];
        if (!Number.isFinite(dist[u])) {
          frames.push({
            ...frames[frames.length - 1],
            summary: "Disconnected graph · " + frames[frames.length - 1].summary,
          });
          break;
        }
        seen.push(u);
        for (const [a, b, w] of edges) {
          if (a !== u && b !== u) continue;
          const v = a === u ? b : a,
            cost = dist[u] + (p.Method === "BFS" ? 1 : w);
          if (cost < dist[v]) {
            dist[v] = cost;
            parent[v] = u;
          }
        }
        frames.push({
          values: dist.map((x) => (Number.isFinite(x) ? x : 0)),
          labels: dist.map((x, i) => "Node " + i + (x === Infinity ? " (unreached)" : "")),
          summary:
            "Settled " +
            seen.join(", ") +
            " · Tree " +
            seen
              .slice(1)
              .map((v) => parent[v] + " → " + v)
              .join(", ") +
            " · Distances " +
            dist.map((x) => (x === Infinity ? "∞" : x)).join(", "),
        });
      }
      return frames;
    },
  },
  portfolio: {
    note: "Synthetic annual returns of 4% and 10%, volatilities of 8% and 18%. The curve samples long-only allocations in 1% increments. Maximize return minus risk aversion times variance. Educational illustration only.",
    fields: { Aversion: [4, 0, 20, 0.5], Correlation: [0.1, -1, 1, 0.1] },
    run: (p) => {
      const points = range(101).map((i) => {
        const a = i / 100,
          b = 1 - a;
        return [
          Math.sqrt(
            Math.max(0, (a * 0.08) ** 2 + (b * 0.18) ** 2 + 2 * a * b * 0.08 * 0.18 * Number(p.Correlation)),
          ),
          a * 0.04 + b * 0.1,
        ];
      });
      const scores = points.map(([risk, r]) => r - Number(p.Aversion) * risk * risk),
        i = scores.indexOf(Math.max(...scores)),
        [risk, r] = points[i];
      return [
        {
          values: [i, 100 - i],
          labels: ["A (%)", "B (%)"],
          points: points.map((pt, j) => (j === i ? pt : [...pt, 0])),
          summary:
            "Risk (horizontal) " +
            fmt(risk * 100) +
            "% · Return (vertical) " +
            fmt(r * 100) +
            "% · A " +
            i +
            "% / B " +
            (100 - i) +
            "%",
        },
      ];
    },
  },
  vision: {
    note: "The source is an 8×8 synthetic RGB tile. Luminance uses RGB weights 0.299, 0.587 and 0.114. Blur averages nearby pixels. Edges use central differences with clamped borders.",
    fields: {
      Filter: ["Grayscale", "Blur", "Edges", "Threshold"],
      Threshold: [128, 0, 255, 1],
      Radius: [1, 1, 3, 1],
    },
    run: (p) => {
      const source = range(64).map((i) =>
        Math.round(0.299 * (i % 8) * 32 + 0.587 * (i % 8 >= 4 ? 240 : 20) + 0.114 * Math.floor(i / 8) * 32),
      );
      const values = source.map((v, i) => {
        const at = (x: number, y: number) =>
          source[Math.max(0, Math.min(7, Math.floor(i / 8) + y)) * 8 + Math.max(0, Math.min(7, (i % 8) + x))];
        if (p.Filter === "Threshold") return v >= +p.Threshold ? 255 : 0;
        if (p.Filter === "Edges")
          return Math.min(255, Math.round(Math.hypot(at(1, 0) - at(-1, 0), at(0, 1) - at(0, -1))));
        if (p.Filter === "Blur") {
          const r = +p.Radius,
            offsets = range(2 * r + 1).map((j) => j - r);
          return Math.round(sum(offsets.flatMap((x) => offsets.map((y) => at(x, y)))) / offsets.length ** 2);
        }
        return v;
      });
      return [
        {
          size: 8,
          grid: values.map(String),
          values,
          summary: p.Filter + " · Mean intensity " + fmt(sum(values) / 64) + " / 255",
        },
      ];
    },
  },
};
export function initial(slug: string): Params {
  return Object.fromEntries(
    Object.entries(demos[slug].fields).map(([key, f]) => [key, typeof f === "string" ? f : String(f[0])]),
  );
}
export function simulate(slug: string, p: Params) {
  const demo = demos[slug];
  for (const [k, f] of Object.entries(demo.fields)) {
    const input = p[k];
    check(typeof input === "string" && input.length <= 400, "Input too long.");
    if (typeof f === "string") continue;
    if (typeof f[0] === "number") {
      const [_, min, max, step] = f as number[];
      check(
        input.trim() !== "" &&
          +input >= min &&
          +input <= max &&
          Math.abs((+input - min) / step - Math.round((+input - min) / step)) < 1e-6,
        k + " must be " + min + " to " + max + " in steps of " + step + ".",
      );
    } else check((f as readonly string[]).includes(input), "Invalid selection.");
  }
  return demo.run(p);
}
