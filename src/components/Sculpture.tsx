"use client";
import { useEffect, useRef } from "react";
import { useLiving } from "./Living";
const layers = [
  [
    [20, 48, 13],
    [33, 106, 16],
  ],
  [
    [70, 20, 15],
    [82, 68, 19],
    [95, 126, 12],
  ],
  [
    [130, 43, 12],
    [147, 95, 18],
  ],
  [[184, 62, 13]],
];
// Resting coordinates are the static SVG. Rotate the model in depth on interaction.
const nodes = layers.flat();
const depths = [-14, 12, 3, 28, -22, -15, 18, 4];
function project(svg: SVGSVGElement, yaw: number, pitch: number) {
  const positions = nodes.map(([x, y, r], i) => {
    const dx = x - 102,
      dy = y - 72,
      z = depths[i];
    const u = dx * Math.cos(yaw) + z * Math.sin(yaw);
    const w = z * Math.cos(yaw) - dx * Math.sin(yaw);
    const v = dy * Math.cos(pitch) - w * Math.sin(pitch);
    const scale = 420 / (420 + z - w * Math.cos(pitch) - dy * Math.sin(pitch));
    return [102 + u * scale, 72 + v * scale, r * scale];
  });
  svg.querySelectorAll("circle").forEach((node, i) => {
    const [x, y, r] = positions[i];
    node.setAttribute("cx", String(x));
    node.setAttribute("cy", String(y));
    node.setAttribute("r", String(r));
  });
  svg.querySelectorAll<SVGLineElement>("line").forEach((line) => {
    const [a, b] = positions[Number(line.dataset.from)],
      [x, y] = positions[Number(line.dataset.to)];
    const offset = line.hasAttribute("opacity") ? 1 : 0;
    line.setAttribute("x1", String(a));
    line.setAttribute("y1", String(b - offset));
    line.setAttribute("x2", String(x));
    line.setAttribute("y2", String(y - offset));
  });
}
export function Sculpture() {
  const { motion } = useLiving();
  const model = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const svg = model.current!;
    if (motion !== "Full") return;
    let frame = 0;
    function rotate(e: PointerEvent) {
      if (e.pointerType !== "mouse") return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = svg.getBoundingClientRect();
        project(
          svg,
          ((e.clientX - r.left) / r.width - 0.5) * 0.65,
          ((e.clientY - r.top) / r.height - 0.5) * 0.55,
        );
      });
    }
    function reset() {
      cancelAnimationFrame(frame);
      project(svg, 0, 0);
    }
    svg.addEventListener("pointermove", rotate);
    svg.addEventListener("pointerleave", reset);
    return () => {
      reset();
      svg.removeEventListener("pointermove", rotate);
      svg.removeEventListener("pointerleave", reset);
    };
  }, [motion]);
  return (
    <button
      className="sculpture"
      aria-label="Pulse the decorative neural network"
      disabled={motion !== "Full"}
      onClick={(e) => {
        const button = e.currentTarget;
        if (button.classList.contains("pulse")) return;
        button.classList.add("pulse");
      }}
      onAnimationEnd={(e) => {
        if (e.animationName === "signal" && e.target === model.current?.lastElementChild?.lastElementChild)
          e.currentTarget.classList.remove("pulse");
      }}
    >
      <svg ref={model} viewBox="0 0 205 145" aria-hidden="true">
        <defs>
          {["var(--accent)", "#ffae72", "var(--surface2)"].map((color, i) => (
            <radialGradient key={color} id={"node" + i} cx="30%" cy="20%" r="85%">
              <stop stopColor="white" />
              <stop offset=".42" stopColor={color} />
              <stop offset=".88" stopColor={`color-mix(in srgb,${color},#1b204e 36%)`} />
              <stop offset="1" stopColor={color} />
            </radialGradient>
          ))}
        </defs>
        {layers.slice(1).map((layer, i) => (
          <g key={i}>
            {layer.map((to) =>
              layers[i].map((from) => {
                const [x, y] = to,
                  [a, b] = from;
                const endpoints = { "data-from": nodes.indexOf(from), "data-to": nodes.indexOf(to) };
                return (
                  <g key={x + "-" + a}>
                    <line {...endpoints} x1={a} y1={b} x2={x} y2={y} stroke="var(--accent)" strokeWidth="6" />
                    <line
                      {...endpoints}
                      x1={a}
                      y1={b - 1}
                      x2={x}
                      y2={y - 1}
                      stroke="white"
                      opacity=".6"
                      strokeWidth="2"
                    />
                  </g>
                );
              }),
            )}
          </g>
        ))}
        {layers.map((layer, i) => (
          <g key={i}>
            {layer.map(([x, y, r], j) => (
              <circle
                key={x}
                cx={x}
                cy={y}
                r={r}
                style={{ animationDelay: i * 110 + "ms" }}
                fill={`url(#node${(i + j) % 3})`}
              />
            ))}
          </g>
        ))}
      </svg>
    </button>
  );
}
