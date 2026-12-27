const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));
export const original = [
  [0.8, -0.6, 0.3, 0.5],
  [-0.5, 0.9, 0.45, -0.4],
  [0.6, -0.7, 0.85],
  [0.5, 0.4, -0.65],
  [0.3, -0.25, 0.6],
  [-0.4, 0.7, 0.45],
  [0.45, -0.8, 0.6],
  [0.9, 0.4, -0.3],
  [0.65, -0.6, 0.55],
];
export function compute(input: [number, number], weights: number[][]) {
  const first = [0, 1, 2, 3].map((j) => sigmoid(input[0] * weights[0][j] + input[1] * weights[1][j]));
  const second = [0, 1, 2].map((j) =>
    sigmoid(first.reduce((sum, v, i) => sum + v * weights[2 + i][j], 0) - 0.7),
  );
  const output = sigmoid(second.reduce((sum, v, i) => sum + v * weights[6 + i][0], 0) - 0.65);
  return { first, second, output };
}

// Backpropagate half squared error through the existing three sigmoid layers.
export function train(input: [number, number], weights: number[][], target: number, rate: number) {
  const { first, second, output } = compute(input, weights);
  const delta = (output - target) * output * (1 - output);
  const hidden = second.map((v, i) => v * (1 - v) * weights[6 + i][0] * delta);
  const upstream = first.map(
    (v, i) => v * (1 - v) * hidden.reduce((a, h, j) => a + h * weights[2 + i][j], 0),
  );
  return weights.map((row, i) =>
    row.map((w, j) => {
      if (i < 2) return w - rate * input[i] * upstream[j];
      if (i < 6) return w - rate * first[i - 2] * hidden[j];
      return j === 0 ? w - rate * second[i - 6] * delta : w;
    }),
  );
}
