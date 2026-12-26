// How the threads sit on screen at each point of the page. Between two stops the pose is eased.
export const written = { untie: 0, distance: 8.4, x: -0.01, y: 0.075, tilt: -0.12, turn: -0.24, roll: 0.05, thread: 13, shade: 1, dark: 1, squash: 1, wash: 0 };
export const loosening = { untie: 0.12, distance: 3.6, x: 0.24, y: 0.02, tilt: -0.3, turn: 0.75, roll: 0.25, thread: 7, shade: 0.8, dark: 0, squash: 1, wash: 0.42 };
export const opening = { untie: 0.6, distance: 5.6, x: 0, y: -0.05, tilt: -0.1, turn: 0.25, roll: 0.05, thread: 8, shade: 0.5, dark: 0, squash: 1, wash: 0.36 };
export const streams = { untie: 1, distance: 6.2, x: 0, y: 0.035, tilt: 0, turn: 0, roll: 0, thread: 12, shade: 0.2, dark: 0, squash: 1, wash: 0.2 };
export const finale = { untie: 0, distance: 10, x: 0, y: -0.18, tilt: -0.1, turn: -0.24, roll: 0.05, thread: 13, shade: 1, dark: 1, squash: 1, wash: 0 };

const ease = t => t * t * (3 - 2 * t);

// stops: [{ at: scroll position in px, pose }], in order.
export function poseAt(stops, y) {
  if (y <= stops[0].at) return { ...stops[0].pose };
  const next = stops.findIndex(stop => stop.at > y);
  if (next === -1) return { ...stops[stops.length - 1].pose };
  const from = stops[next - 1];
  const to = stops[next];
  const t = ease((y - from.at) / (to.at - from.at));
  return Object.fromEntries(Object.keys(from.pose).map(key => [key, from.pose[key] + (to.pose[key] - from.pose[key]) * t]));
}
