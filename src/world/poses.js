// How the threads sit on screen at each point of the page. Between two stops the pose is eased.
// bare: 1 where no text lies on the threads, so that they need not fade around it.
// form: which shape they make (strands.js); between two whole numbers one turns into the other.
export const written = { form: 0, distance: 8.4, x: -0.01, y: 0.075, tilt: -0.12, turn: -0.24, roll: 0.05, thread: 13, shade: 1, dark: 1, squash: 1, wash: 0, bare: 0 };
export const loosening = { ...written, form: 0.12, distance: 3.6, x: 0.24, y: 0.02, tilt: -0.3, turn: 0.75, roll: 0.25, thread: 7, shade: 0.8, dark: 0, wash: 0.42 };
export const opening = { ...loosening, form: 0.6, distance: 5.6, x: 0, y: -0.05, tilt: -0.1, turn: 0.25, roll: 0.05, thread: 8, shade: 0.5, wash: 0.36 };
export const streams = { ...opening, form: 1, distance: 6.2, y: 0.035, tilt: 0, turn: 0, roll: 0, thread: 12, shade: 0.2, wash: 0.2 };
export const finale = { ...written, form: 8, distance: 10, x: 0, y: -0.18, tilt: -0.1, bare: 1 };

// One shape for each panel, by its id.
const shape = { ...written, x: 0.2, y: 0.14, roll: 0, thread: 10, shade: 0.8 };
export const shapes = {
  work: { ...shape, form: 2, distance: 7.6, tilt: 0.16, turn: -0.6 },
  research: { ...shape, form: 3, distance: 7.4, x: 0, y: 0.1, tilt: 0.3, turn: -0.25, dark: 0, wash: 0.1 },
  education: { ...shape, form: 4, distance: 7.8, tilt: 0.34, turn: 0, roll: -0.22 },
  journey: { ...shape, form: 5, distance: 7.8, tilt: -0.5, turn: 0.35, dark: 0, wash: 0.1 },
  skills: { ...shape, form: 6, distance: 6.6, tilt: -0.85, turn: 0.15, roll: 0.35 },
  about: { ...shape, form: 7, distance: 7.6, x: -0.12, y: 0.2, tilt: 0.2, turn: 0, dark: 0, wash: 0.1 },
};

const ease = t => t * t * (3 - 2 * t);

export const poseKeys = Object.keys(written);

// stops: [{ at: scroll position in px, pose }], in order.
export function poseAt(stops, y, out = {}) {
  if (y <= stops[0].at) return Object.assign(out, stops[0].pose);
  const next = stops.findIndex(stop => stop.at > y);
  if (next === -1) return Object.assign(out, stops[stops.length - 1].pose);
  const from = stops[next - 1];
  const to = stops[next];
  const t = ease((y - from.at) / (to.at - from.at));
  for (let i = 0; i < poseKeys.length; i += 1) {
    const key = poseKeys[i];
    out[key] = from.pose[key] + (to.pose[key] - from.pose[key]) * t;
  }
  return out;
}
