import { finale, poseAt, streams, written } from './poses';

test('the threads hold at each stop and ease between them', () => {
  const stops = [{ at: 0, pose: written }, { at: 1000, pose: streams }, { at: 1000, pose: streams }, { at: 3000, pose: finale }];
  expect(poseAt(stops, -50)).toEqual(written);
  expect(poseAt(stops, 500).untie).toBeCloseTo(0.5);
  expect(poseAt(stops, 1000)).toEqual(streams);
  expect(poseAt(stops, 9999)).toEqual(finale);
});
