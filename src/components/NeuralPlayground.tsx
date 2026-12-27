"use client";
import { useMemo, useState } from "react";
import { RotateCcw, Shuffle, Activity } from "lucide-react";

import { original, compute, train } from "@/lib/network";
const positions = [
  [
    { x: 60, y: 112 },
    { x: 60, y: 262 },
  ],
  [
    { x: 275, y: 67 },
    { x: 275, y: 167 },
    { x: 275, y: 267 },
    { x: 275, y: 367 },
  ],
  [
    { x: 490, y: 120 },
    { x: 490, y: 225 },
    { x: 490, y: 330 },
  ],
  [{ x: 705, y: 225 }],
];
export function NeuralPlayground() {
  const [inputs, setInputs] = useState<[number, number]>([0.75, -0.25]);
  const [weights, setWeights] = useState<number[][]>(original);
  const [generation, setGeneration] = useState(0);
  const [target, goal] = useState(1),
    [rate, tune] = useState(0.5),
    [loss, history] = useState<number[]>([]);
  const computed = useMemo(() => compute(inputs, weights), [inputs, weights]);
  const layers = [[...inputs.map((n) => (n + 1) / 2)], computed.first, computed.second, [computed.output]];
  let weightsLayer = [[weights[0], weights[1]], weights.slice(2, 6), weights.slice(6, 9)];
  const edges: {
    from: { x: number; y: number };
    to: { x: number; y: number };
    value: number;
    key: string;
  }[] = [];
  for (let l = 0; l < 3; l++)
    for (let i = 0; i < positions[l].length; i++)
      for (let j = 0; j < positions[l + 1].length; j++) {
        // Edge weights are stored per neuron in the source layer.
        edges.push({
          from: positions[l][i],
          to: positions[l + 1][j],
          value: weightsLayer[l][i][j],
          key: `${l}-${i}-${j}`,
        });
      }
  function randomize() {
    history([]);
    const next = original.map((row) => row.map(() => Math.random() * 2 - 1));
    setWeights(next);
    setGeneration((n) => n + 1);
  }
  function reset() {
    history([]);
    goal(1);
    tune(0.5);
    setInputs([0.75, -0.25]);
    setWeights(original);
    setGeneration(0);
  }
  return (
    <div className="lab-experiment">
      <div
        className="lab-canvas"
        role="img"
        aria-label={`Toy network: two inputs, four neurons in first hidden layer, three neurons in second hidden layer, one output. Current output is ${computed.output.toFixed(3)}.`}
      >
        <div className="lab-canvas-top">
          <span className="mono">EXPERIMENT 001</span>
          <span className="live-status">
            <Activity size={13} /> LIVE CALCULATION
          </span>
        </div>
        <svg viewBox="0 0 765 430" focusable="false" aria-hidden="true">
          {edges.map((e) => (
            <line
              key={e.key}
              x1={e.from.x}
              y1={e.from.y}
              x2={e.to.x}
              y2={e.to.y}
              stroke={e.value >= 0 ? "#87dca3" : "#f7a5a2"}
              strokeWidth={1.4 + Math.abs(e.value) * 3.5}
              opacity={0.16 + Math.abs(e.value) * 0.65}
            />
          ))}
          {positions.map((layer, i) =>
            layer.map((p, j) => (
              <g key={`${i}-${j}`}>
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={i === 3 ? 37 : 28}
                  fill="var(--lab-surface)"
                  stroke="var(--lab-stroke)"
                  strokeWidth="2"
                />
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={Math.max(4, (i === 3 ? 32 : 23) * Math.abs(layers[i][j]))}
                  fill="var(--accent)"
                  opacity={0.25 + 0.65 * Math.abs(layers[i][j])}
                />
                <text
                  x={p.x}
                  y={p.y + 5}
                  fontSize="15"
                  textAnchor="middle"
                  fontWeight="700"
                  fill="var(--lab-ink)"
                >
                  {layers[i][j].toFixed(2)}
                </text>
              </g>
            )),
          )}
          <g fontFamily="monospace" fontSize="13" fontWeight="700" fill="var(--lab-muted)">
            <text x="60" y="417" textAnchor="middle">
              INPUT
            </text>
            <text x="275" y="417" textAnchor="middle">
              HIDDEN 1
            </text>
            <text x="490" y="417" textAnchor="middle">
              HIDDEN 2
            </text>
            <text x="705" y="417" textAnchor="middle">
              OUTPUT
            </text>
          </g>
        </svg>
        <p className="lab-diagram-note">
          GREEN CONNECTION = POSITIVE WEIGHT <span>·</span> PINK CONNECTION = NEGATIVE WEIGHT
        </p>
      </div>
      <div className="lab-control-panel">
        <div className="lab-control-heading">
          <p className="eyebrow">THE CONTROL ROOM</p>
          <h3>
            Make the network think<span>.</span>
          </h3>
          <p>
            Move the two inputs and watch values propagate through a tiny, fixed-weight neural network. The
            circles show node activations. This is an educational forward-pass visualizer —{" "}
            <strong>not a trained model.</strong>
          </p>
        </div>
        {inputs.map((val, i) => (
          <label key={i} className="lab-slider">
            <span>
              <strong>INPUT 0{i + 1}</strong>
              <output>{val.toFixed(2)}</output>
            </span>
            <input
              type="range"
              min="-1"
              max="1"
              step="0.05"
              value={val}
              onChange={(e) => {
                history([]);
                setInputs(i === 0 ? [+e.target.value, inputs[1]] : [inputs[0], +e.target.value]);
              }}
            />
          </label>
        ))}
        <div className="lab-output">
          <span>NETWORK OUTPUT</span>
          <strong aria-live="polite">{computed.output.toFixed(3)}</strong>
          <small>sigmoid activation · example only</small>
        </div>
        <div className="lab-buttons">
          <button type="button" onClick={randomize}>
            <Shuffle size={17} /> Randomize weights
          </button>
          <button type="button" onClick={reset}>
            <RotateCcw size={17} /> Reset
          </button>
        </div>
        <p className="lab-generation">
          WEIGHT CONFIGURATION /{" "}
          {loss.length ? "TRAINING" : generation === 0 ? "DEFAULT" : `RANDOMIZED #${generation}`}
        </p>
        <details className="train">
          <summary>Train on this example</summary>
          <p>
            One step adjusts the weights for the current inputs. Loss is half the squared error on this
            example alone.
          </p>
          <div className="living-inputs">
            <label>
              Target {target}
              <input
                type="range"
                min="0"
                max="1"
                step=".05"
                value={target}
                onChange={(e) => {
                  history([]);
                  goal(+e.target.value);
                }}
              />
            </label>
            <label>
              Learning rate {rate}
              <input
                type="range"
                min=".05"
                max="1"
                step=".05"
                value={rate}
                onChange={(e) => tune(+e.target.value)}
              />
            </label>
          </div>
          <p>Loss {((computed.output - target) ** 2 / 2).toFixed(6)}</p>
          <div className="living-actions">
            <button
              onClick={() => {
                const next = train(inputs, weights, target, rate);
                setWeights(next);
                history([...loss.slice(-29), (compute(inputs, next).output - target) ** 2 / 2]);
              }}
            >
              Backpropagate one step
            </button>
          </div>
          {loss.length > 0 && (
            <div className="bars" aria-label="Recent loss">
              {loss.map((x, i) => (
                <span
                  key={i}
                  title={String(x)}
                  style={{
                    background: "var(--accent)",
                    height: (100 * x) / Math.max(0.000001, ...loss) + "%",
                  }}
                />
              ))}
            </div>
          )}
        </details>
      </div>
    </div>
  );
}
