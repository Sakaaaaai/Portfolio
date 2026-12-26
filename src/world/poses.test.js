import { finale, poseAt, streams, written } from './poses';
import { veil } from './veil';

test('the threads hold at each stop and ease between them', () => {
  const stops = [{ at: 0, pose: written }, { at: 1000, pose: streams }, { at: 1000, pose: streams }, { at: 3000, pose: finale }];
  expect(poseAt(stops, -50)).toEqual(written);
  expect(poseAt(stops, 500).form).toBeCloseTo(0.5);
  expect(poseAt(stops, 1000)).toEqual(streams);
  expect(poseAt(stops, 9999)).toEqual(finale);
});

test('the threads are faint behind text and full away from it', () => {
  const data = new Uint8Array(100);
  veil(data, 10, 10, [[0, 0, 200, 100, 0.1], [0, 5000, 1000, 5100, 0]], 1000, 1000);
  expect(data[90]).toBe(25); // top left of the screen: the last row
  expect(data[93]).toBeGreaterThan(25);
  expect(data[0]).toBe(255);
  expect(data[99]).toBe(255);
});
