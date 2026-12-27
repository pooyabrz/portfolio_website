"use client";
import { useEffect, useMemo, useState } from "react";
import { demos, initial, simulate, type Frame } from "@/lib/experiments";
function Plot({ points, line = false }: { points: number[][]; line?: boolean }) {
  const xs = points.map((p) => p[0]),
    ys = points.map((p) => p[1]),
    minX = Math.min(...xs),
    minY = Math.min(...ys);
  const coords = points.map(([x, y]) => [
    12 + (456 * (x - minX)) / (Math.max(...xs) - minX || 1),
    180 - (165 * (y - minY)) / (Math.max(...ys) - minY || 1),
  ]);
  return (
    <svg viewBox="0 0 480 195" aria-hidden="true" className="plot">
      {line && (
        <polyline
          fill="none"
          stroke="var(--accent)"
          strokeWidth="3"
          points={coords.map((c) => c.join(",")).join(" ")}
        />
      )}
      {coords.map(([x, y], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={line ? 2 : points[i].length === 2 ? 9 : 5}
          stroke="var(--ink)"
          strokeWidth={line ? 0 : 1.5}
          fill={
            line
              ? "var(--accent)"
              : points[i].length === 2
                ? "none"
                : `hsl(${points[i][2] * 70 + 205},75%,63%)`
          }
        />
      ))}
    </svg>
  );
}
function Display({ frame: f, slug, toggle }: { frame: Frame; slug: string; toggle: (i: number) => void }) {
  const { values, grid, labels, series, points } = f;
  return (
    <>
      {grid && (
        <div className="cells" style={{ gridTemplateColumns: "repeat(" + f.size + ",1fr)" }}>
          {grid.map((v, i) => {
            if (slug === "pathfinding")
              return (
                <button
                  key={i}
                  aria-label={"Cell " + i + ", " + (v === "■" ? "wall" : v)}
                  disabled={["S", "G"].includes(v)}
                  data-cell={v}
                  onClick={() => toggle(i)}
                >
                  {v}
                </button>
              );
            const shade = values ? values[i] / (slug === "vision" ? 255 : 1) : null;
            return (
              <span
                key={i}
                data-cell={v}
                style={
                  shade !== null
                    ? {
                        background:
                          slug === "vision"
                            ? "hsl(0 0% " + 100 * shade + "%)"
                            : "hsl(230 55% " + (98 - 75 * shade) + "%)",
                        color: shade > 0.55 ? "white" : "#111",
                      }
                    : undefined
                }
              >
                {v}
              </span>
            );
          })}
        </div>
      )}
      {points && <Plot points={points} line={slug === "optimization"} />}
      {series && <Plot points={series.map((n, i) => [i, n])} line />}
      {values && !grid && values.length > 0 && (
        <div className="bars" aria-hidden="true">
          {values.map((v, i) => (
            <span
              key={i}
              title={(labels?.[i] ?? i) + " · " + v.toFixed(3)}
              style={{
                height: (Math.abs(v) * 95) / Math.max(0.00001, ...values.map(Math.abs)) + "%",
                background: v < 0 ? "var(--muted)" : "var(--accent)",
              }}
            />
          ))}
        </div>
      )}
      <p>
        <strong>{f.summary}</strong>
      </p>
      {values && !grid && values.length <= 10 && (
        <p>{values.map((n, i) => (labels ? labels[i] + " · " : "") + Number(n.toFixed(3))).join("　")}</p>
      )}
      {(points || series || values) && (
        <details>
          <summary>Numerical results</summary>
          {values?.map((v, i) => (
            <span key={i}>
              {labels?.[i] ?? i} = {Number(v.toFixed(5))}　
            </span>
          ))}
          {points && (
            <p>
              Coordinates · {points.map(([x, y]) => "(" + x.toFixed(3) + ", " + y.toFixed(3) + ")").join(" ")}
            </p>
          )}
          {series && <p>Series · {series.map((v) => Number(v.toFixed(5))).join(", ")}</p>}
        </details>
      )}
    </>
  );
}
export function Experiment({ slug }: { slug: string }) {
  const [params, set] = useState(() => initial(slug)),
    [step, seek] = useState(0),
    [playing, play] = useState(false),
    [delay, speed] = useState(350);
  const result = useMemo(() => {
    try {
      return simulate(slug, params);
    } catch (e) {
      return e instanceof Error ? e.message : "Check your inputs.";
    }
  }, [params, slug]);
  const total = typeof result === "string" ? 0 : result.length,
    end = step >= total - 1;
  useEffect(() => {
    if (!playing || end) return;
    const timer = setTimeout(() => {
      seek(step + 1);
      if (step + 2 >= total) play(false);
    }, delay);
    return () => clearTimeout(timer);
  }, [step, playing, delay, end, total]);
  function update(next: typeof params) {
    set(next);
    seek(0);
    play(false);
  }
  return (
    <section className="living-card experiment">
      <div>
        <h2>Parameters</h2>
        <div className="living-inputs">
          {Object.entries(demos[slug].fields).map(([k, f]) => {
            const props = {
              value: params[k],
              onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
                update({ ...params, [k]: e.target.value }),
            };
            return (
              <label key={k}>
                {k}
                {typeof f === "string" ? (
                  f.length > 16 ? (
                    <textarea {...props} maxLength={400} />
                  ) : (
                    <input {...props} maxLength={400} />
                  )
                ) : typeof f[0] === "number" ? (
                  <input {...props} type="number" min={f[1]} max={f[2]} step={f[3]} />
                ) : (
                  <select {...props}>
                    {f.map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </select>
                )}
              </label>
            );
          })}
        </div>
        <p>{demos[slug].note}</p>
      </div>
      <div>
        <div className="living-actions">
          {total > 1 && (
            <>
              <button
                onClick={() => {
                  if (end) seek(0);
                  play(!playing);
                }}
              >
                {playing ? "Pause" : end ? "Replay" : "Play"}
              </button>
              <button
                disabled={end}
                onClick={() => {
                  play(false);
                  seek(step + 1);
                }}
              >
                Step
              </button>
              <button
                disabled={end}
                onClick={() => {
                  play(false);
                  seek(total - 1);
                }}
              >
                Finish
              </button>
              <select aria-label="Playback speed" value={delay} onChange={(e) => speed(+e.target.value)}>
                <option value="700">0.5×</option>
                <option value="350">1×</option>
                <option value="100">3.5×</option>
              </select>
            </>
          )}
          <button
            onClick={() => {
              update(initial(slug));
              speed(350);
            }}
          >
            Reset
          </button>
        </div>
        {typeof result === "string" ? (
          <p role="alert">{result}</p>
        ) : (
          <>
            <small>
              FRAME {step + 1} / {total}
            </small>
            <Display
              frame={result[step]}
              slug={slug}
              toggle={(i) => {
                const walls = new Set(params.Walls.split(/\s+/).filter(Boolean).map(Number));
                if (walls.has(i)) walls.delete(i);
                else walls.add(i);
                update({ ...params, Walls: [...walls].join(" ") });
              }}
            />
          </>
        )}
      </div>
    </section>
  );
}
