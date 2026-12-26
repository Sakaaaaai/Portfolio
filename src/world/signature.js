// "Sakai" as one pen stroke. It comes in from outside the frame and runs out the other side.
// The S is drawn from its foot up and then back down, so that no line crosses its bowls.
const stroke = [
  [-7, -0.6], [-4, -0.35], [-1.7, 0], [-1.1, 0.12], [-0.6, 0.05], [-0.06, -0.08], [0.43, 0.06], [0.64, 0.5], [0.38, 0.95], [-0.1, 1.27], [-0.24, 1.66], [0.08, 1.97], [0.54, 1.93], [0.8, 1.66],
  [0.68, 1.55], [0.48, 1.82], [0.08, 1.88], [-0.12, 1.62], [0.02, 1.31], [0.44, 0.98], [0.68, 0.6], [0.74, 0.25], [0.95, 0.05],
  [1.3, 0.25], [1.85, 0.85], [2.0, 1.08], [1.62, 1.12], [1.2, 0.72], [1.2, 0.15], [1.55, 0], [1.95, 0.42], [2.14, 1.08], [2.08, 0.45], [2.28, 0], [2.65, 0.2],
  [3.1, 1.15], [3.4, 2.15], [3.2, 2.5], [2.98, 2.1], [2.93, 1.05], [2.9, 0], [3, 0.5], [3.3, 0.98], [3.62, 0.98], [3.62, 0.68], [3.3, 0.5], [3.45, 0.3], [3.75, 0], [4.2, 0.2],
  [4.75, 0.85], [4.9, 1.08], [4.52, 1.12], [4.1, 0.72], [4.1, 0.15], [4.45, 0], [4.85, 0.42], [5.04, 1.08], [4.98, 0.45], [5.18, 0], [5.55, 0.2],
  [5.92, 1.08], [5.86, 0.45], [6.06, 0], [6.6, 0.08], [7.6, 0.5], [9.5, 0.95], [13, 1.2],
];
const dot = [6.02, 1.62];
const middle = [3.0, 1.0];

const curve = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);

// Evenly spaced points along the stroke, centred on the word: [x, y, x, y, ...].
// The long tails get fewer points than the letters.
export function signature(count) {
  const fine = [];
  for (let i = 0; i < stroke.length - 1; i += 1) {
    const at = j => stroke[Math.max(0, Math.min(stroke.length - 1, j))];
    for (let k = 0; k < 40; k += 1) fine.push([0, 1].map(n => curve(at(i - 1)[n], at(i)[n], at(i + 1)[n], at(i + 2)[n], k / 40)));
  }
  fine.push(stroke[stroke.length - 1]);
  const length = [0];
  for (let i = 1; i < fine.length; i += 1) {
    const [x, y] = fine[i];
    const step = Math.hypot(x - fine[i - 1][0], y - fine[i - 1][1]);
    length.push(length[i - 1] + step * (x < -1 || x > 6.8 ? 0.25 : 1));
  }
  const points = new Float32Array(count * 2);
  for (let i = 0, j = 1; i < count; i += 1) {
    const want = (length[length.length - 1] * i) / (count - 1);
    while (j < length.length - 1 && length[j] < want) j += 1;
    const t = Math.min(1, (want - length[j - 1]) / (length[j] - length[j - 1] || 1));
    points[i * 2] = fine[j - 1][0] + (fine[j][0] - fine[j - 1][0]) * t - middle[0];
    points[i * 2 + 1] = fine[j - 1][1] + (fine[j][1] - fine[j - 1][1]) * t - middle[1];
  }
  return points;
}
export const dotAt = [dot[0] - middle[0], dot[1] - middle[1]];
