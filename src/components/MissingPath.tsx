"use client";
import { useState } from "react";
export function MissingPath() {
  const [cell, set] = useState(0);
  const options = [
    ["Up", -4],
    ["Left", -1],
    ["Right", 1],
    ["Down", 4],
  ] as const;
  const blocked = [1, 5, 7, 12, 14];
  return (
    <details className="living-card maze">
      <summary>Find a path home</summary>
      <div className="cells" aria-hidden="true" style={{ gridTemplateColumns: "repeat(4,1fr)" }}>
        {Array.from({ length: 16 }, (_, i) => (
          <span key={i} data-cell={i === cell ? "S" : blocked.includes(i) ? "■" : ""}>
            {i === cell ? "●" : i === 15 ? "⌂" : blocked.includes(i) ? "■" : ""}
          </span>
        ))}
      </div>
      <p role="status">
        {cell === 15
          ? "You made it home!"
          : "Row " + (Math.floor(cell / 4) + 1) + ", column " + ((cell % 4) + 1) + ". Reach row 4, column 4."}
      </p>
      <div className="living-actions">
        {options.map(([name, delta]) => {
          const next = cell + delta;
          return (
            <button
              key={name}
              disabled={
                cell === 15 ||
                next < 0 ||
                next > 15 ||
                blocked.includes(next) ||
                Math.abs((next % 4) - (cell % 4)) > 1
              }
              onClick={() => set(next)}
            >
              {name}
            </button>
          );
        })}
        <button onClick={() => set(0)}>Reset</button>
      </div>
    </details>
  );
}
