import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeTiltTransform,
  shouldSkipIntro,
  splitWordsForReveal,
} from './motionEffects';

test('computeTiltTransform clamps inputs and produces balanced 3D tilt and glare coordinates', () => {
  const center = computeTiltTransform(0, 0, 5);
  assert.deepEqual(center, { rotateX: 0, rotateY: 0, glareX: 50, glareY: 50 });

  const corner = computeTiltTransform(2.5, -2.5, 5);
  assert.deepEqual(corner, { rotateX: 5, rotateY: 5, glareX: 100, glareY: 0 });
});

test('splitWordsForReveal cleanly tokenizes editorial headlines', () => {
  assert.deepEqual(
    splitWordsForReveal("  LET'S BUILD   SOMETHING IMPOSSIBLE.  "),
    ["LET'S", 'BUILD', 'SOMETHING', 'IMPOSSIBLE.']
  );
  assert.deepEqual(splitWordsForReveal('   '), []);
});

test('shouldSkipIntro respects prefers-reduced-motion and autostart query parameter', () => {
  assert.equal(shouldSkipIntro('', false), false);
  assert.equal(shouldSkipIntro('?autostart=1', false), true);
  assert.equal(shouldSkipIntro('', true), true);
});
